import { Request, Response } from 'express';
import { prisma } from '../index';

interface CreateExpenseRequest {
    description: string;
    amount: number;
    currency?: string;
    date?: string;
    category: string;
    splitType: 'EQUAL' | 'EXACT' | 'PERCENTAGE';
    payers: { userId: string; amount: number }[];
    participants: { userId: string; amount?: number; percentage?: number }[];
    householdId: string;
    type?: 'EXPENSE' | 'SETTLEMENT';
}

export const createExpense = async (req: Request, res: Response) => {
    try {
        const { description, amount, currency = 'USD', date, category, splitType, payers, participants, householdId, type = 'EXPENSE' } = req.body as CreateExpenseRequest;
        // @ts-ignore
        const createdBy = req.user.userId;

        // Validation
        if (!description || !amount || !category || !householdId || !payers || !participants) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        // Validate total amount matches payers
        const totalPaid = payers.reduce((sum, p) => sum + p.amount, 0);
        if (Math.abs(totalPaid - amount) > 0.01) {
            return res.status(400).json({ error: 'Total paid amount does not match expense amount' });
        }

        // Calculate shares
        const shares = [];
        let totalOwed = 0;

        if (splitType === 'EQUAL') {
            const splitAmount = amount / participants.length;
            for (const p of participants) {
                shares.push({
                    userId: p.userId,
                    owedAmount: splitAmount,
                    percentage: null
                });
                totalOwed += splitAmount;
            }
        } else if (splitType === 'EXACT') {
            for (const p of participants) {
                if (p.amount === undefined) return res.status(400).json({ error: 'Missing amount for exact split' });
                shares.push({
                    userId: p.userId,
                    owedAmount: p.amount,
                    percentage: null
                });
                totalOwed += p.amount;
            }
        } else if (splitType === 'PERCENTAGE') {
            let totalPercentage = 0;
            for (const p of participants) {
                if (p.percentage === undefined) return res.status(400).json({ error: 'Missing percentage for percentage split' });
                const owed = (amount * p.percentage) / 100;
                shares.push({
                    userId: p.userId,
                    owedAmount: owed,
                    percentage: p.percentage
                });
                totalPercentage += p.percentage;
            }
            if (Math.abs(totalPercentage - 100) > 0.01) {
                return res.status(400).json({ error: 'Percentages must sum to 100' });
            }
            totalOwed = amount; // Assumed correct by percentage math
        }

        if (Math.abs(totalOwed - amount) > 0.01) {
            return res.status(400).json({ error: 'Total owed amount does not match expense amount' });
        }

        // Merge Payers and Shares
        // A user might be a payer AND a participant.
        // We need one ExpenseShare entry per user involved.
        const userShares = new Map<string, { paid: number, owed: number, percentage?: number | null }>();

        // Add payers
        for (const p of payers) {
            if (!userShares.has(p.userId)) {
                userShares.set(p.userId, { paid: 0, owed: 0 });
            }
            const current = userShares.get(p.userId)!;
            current.paid += p.amount;
        }

        // Add participants (owed)
        for (const s of shares) {
            if (!userShares.has(s.userId)) {
                userShares.set(s.userId, { paid: 0, owed: 0 });
            }
            const current = userShares.get(s.userId)!;
            current.owed += s.owedAmount;
            current.percentage = s.percentage;
        }

        // Create Expense and Shares
        const expense = await prisma.expense.create({
            data: {
                description,
                amount,
                currency,
                date: date ? new Date(date) : new Date(),
                category,
                splitType,
                type,
                householdId,
                shares: {
                    create: Array.from(userShares.entries()).map(([userId, data]) => ({
                        userId,
                        paidAmount: data.paid,
                        owedAmount: data.owed,
                        percentage: data.percentage ? data.percentage : null,
                        isPaid: Math.abs(data.paid - data.owed) < 0.01 && data.paid > 0 // Simple logic, can be refined
                    }))
                }
            },
            include: {
                shares: {
                    include: {
                        user: {
                            select: { id: true, name: true, email: true }
                        }
                    }
                }
            }
        });

        res.status(201).json(expense);

    } catch (error) {
        console.error('createExpense error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const getExpenses = async (req: Request, res: Response) => {
    try {
        const { householdId } = req.query;
        if (!householdId) return res.status(400).json({ error: 'Household ID required' });

        const expenses = await prisma.expense.findMany({
            where: { householdId: String(householdId) },
            include: {
                shares: {
                    include: {
                        user: { select: { id: true, name: true } }
                    }
                },
                comments: {
                    include: {
                        user: { select: { id: true, name: true } }
                    },
                    orderBy: { createdAt: 'asc' }
                }
            },
            orderBy: { date: 'desc' }
        });

        res.json(expenses);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const getBalances = async (req: Request, res: Response) => {
    try {
        const { householdId } = req.params;

        // Fetch all expenses for the household
        const expenses = await prisma.expense.findMany({
            where: { householdId },
            include: { shares: true }
        });

        // Calculate net balances
        const balances: Record<string, number> = {}; // userId -> net balance (+ means owed, - means owes)

        expenses.forEach(expense => {
            expense.shares.forEach(share => {
                const net = share.paidAmount - share.owedAmount;
                balances[share.userId] = (balances[share.userId] || 0) + net;
            });
        });

        // Calculate pairwise debts (simplified)
        // This is a naive implementation. A proper one would use a debt simplification algorithm.
        // For now, we just return the net balances.

        // To show "A owes B", we need to match positive and negative balances.
        // Let's return the raw net balances for the frontend to display "You owe X" or "You are owed Y".

        res.json(balances);

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const getGlobalBalances = async (req: Request, res: Response) => {
    try {
        // @ts-ignore
        const currentUserId = req.user.userId;

        // Fetch all expenses where the user is involved (payer or participant)
        const expenses = await prisma.expense.findMany({
            where: {
                shares: {
                    some: { userId: currentUserId }
                }
            },
            include: {
                shares: {
                    include: {
                        user: { select: { id: true, name: true, email: true } }
                    }
                },
                household: { select: { id: true, name: true } }
            }
        });

        // Calculate balances
        // Structure: { [friendId]: { user: FriendInfo, total: number, breakdown: { [householdId]: { name: string, amount: number } } } }
        const balances: Record<string, { user: any, total: number, breakdown: Record<string, { name: string, amount: number }> }> = {};

        expenses.forEach(expense => {
            const myShare = expense.shares.find(s => s.userId === currentUserId);
            if (!myShare) return;

            expense.shares.forEach(share => {
                if (share.userId === currentUserId) return;

                const otherNet = share.paidAmount - share.owedAmount;
                const myNet = myShare.paidAmount - myShare.owedAmount;

                let amount = 0;

                // Simplified pairwise logic matching the one in getBalances but aggregated
                // If I paid, they owe me. If they paid, I owe them.
                // We use the same logic: Net Balance approach per expense.

                if (myShare.paidAmount > 0 && share.owedAmount > 0 && share.paidAmount === 0) {
                    amount = share.owedAmount;
                }
                else if (share.paidAmount > 0 && myShare.owedAmount > 0 && myShare.paidAmount === 0) {
                    amount = -myShare.owedAmount;
                }
                else {
                    // Fallback for complex splits: proportional distribution
                    const totalPaid = expense.shares.reduce((sum, s) => sum + s.paidAmount, 0);
                    if (totalPaid > 0) {
                        if (myNet > 0 && otherNet < 0) {
                            const myDebtToThem = myShare.owedAmount * (share.paidAmount / totalPaid);
                            const theirDebtToMe = share.owedAmount * (myShare.paidAmount / totalPaid);
                            amount = theirDebtToMe - myDebtToThem;
                        } else if (myNet < 0 && otherNet > 0) {
                            const myDebtToThem = myShare.owedAmount * (share.paidAmount / totalPaid);
                            const theirDebtToMe = share.owedAmount * (myShare.paidAmount / totalPaid);
                            amount = theirDebtToMe - myDebtToThem;
                        }
                    }
                }

                if (amount !== 0) {
                    if (!balances[share.userId]) {
                        balances[share.userId] = {
                            user: share.user,
                            total: 0,
                            breakdown: {}
                        };
                    }

                    balances[share.userId].total += amount;

                    const hhId = expense.householdId;
                    if (!balances[share.userId].breakdown[hhId]) {
                        balances[share.userId].breakdown[hhId] = {
                            name: expense.household.name,
                            amount: 0
                        };
                    }
                    balances[share.userId].breakdown[hhId].amount += amount;
                }
            });
        });

        res.json(balances);

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const addComment = async (req: Request, res: Response) => {
    try {
        const { expenseId } = req.params;
        const { text } = req.body;
        // @ts-ignore
        const userId = req.user.userId;

        if (!text) {
            return res.status(400).json({ error: 'Comment text is required' });
        }

        const comment = await prisma.comment.create({
            data: {
                text,
                expenseId,
                userId
            },
            include: {
                user: { select: { id: true, name: true } }
            }
        });

        res.status(201).json(comment);
    } catch (error) {
        console.error('addComment error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const deleteExpense = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        await prisma.expense.delete({
            where: { id }
        });
        res.status(204).send();
    } catch (error) {
        console.error('deleteExpense error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const updateExpense = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { description, amount, currency = 'USD', date, category, splitType, payers, participants, householdId, type = 'EXPENSE' } = req.body as CreateExpenseRequest;

        // Validation (similar to create)
        if (!description || !amount || !category || !householdId || !payers || !participants) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        // Validate total amount matches payers
        const totalPaid = payers.reduce((sum, p) => sum + p.amount, 0);
        if (Math.abs(totalPaid - amount) > 0.01) {
            return res.status(400).json({ error: 'Total paid amount does not match expense amount' });
        }

        // Calculate shares (Reuse logic - ideally extract this)
        const shares = [];
        let totalOwed = 0;

        if (splitType === 'EQUAL') {
            const splitAmount = amount / participants.length;
            for (const p of participants) {
                shares.push({ userId: p.userId, owedAmount: splitAmount, percentage: null });
                totalOwed += splitAmount;
            }
        } else if (splitType === 'EXACT') {
            for (const p of participants) {
                if (p.amount === undefined) return res.status(400).json({ error: 'Missing amount for exact split' });
                shares.push({ userId: p.userId, owedAmount: p.amount, percentage: null });
                totalOwed += p.amount;
            }
        } else if (splitType === 'PERCENTAGE') {
            let totalPercentage = 0;
            for (const p of participants) {
                if (p.percentage === undefined) return res.status(400).json({ error: 'Missing percentage for percentage split' });
                const owed = (amount * p.percentage) / 100;
                shares.push({ userId: p.userId, owedAmount: owed, percentage: p.percentage });
                totalPercentage += p.percentage;
            }
            if (Math.abs(totalPercentage - 100) > 0.01) {
                return res.status(400).json({ error: 'Percentages must sum to 100' });
            }
            totalOwed = amount;
        }

        if (Math.abs(totalOwed - amount) > 0.01) {
            return res.status(400).json({ error: 'Total owed amount does not match expense amount' });
        }

        // Merge Payers and Shares
        const userShares = new Map<string, { paid: number, owed: number, percentage?: number | null }>();

        for (const p of payers) {
            if (!userShares.has(p.userId)) userShares.set(p.userId, { paid: 0, owed: 0 });
            const current = userShares.get(p.userId)!;
            current.paid += p.amount;
        }

        for (const s of shares) {
            if (!userShares.has(s.userId)) userShares.set(s.userId, { paid: 0, owed: 0 });
            const current = userShares.get(s.userId)!;
            current.owed += s.owedAmount;
            current.percentage = s.percentage;
        }

        // Transaction: Delete old shares and update expense + create new shares
        const updatedExpense = await prisma.$transaction(async (tx) => {
            // Delete existing shares
            await tx.expenseShare.deleteMany({ where: { expenseId: id } });

            // Update expense
            return tx.expense.update({
                where: { id },
                data: {
                    description,
                    amount,
                    currency,
                    date: date ? new Date(date) : new Date(),
                    category,
                    splitType,
                    type,
                    shares: {
                        create: Array.from(userShares.entries()).map(([userId, data]) => ({
                            userId,
                            paidAmount: data.paid,
                            owedAmount: data.owed,
                            percentage: data.percentage ? data.percentage : null,
                            isPaid: Math.abs(data.paid - data.owed) < 0.01 && data.paid > 0
                        }))
                    }
                },
                include: {
                    shares: {
                        include: {
                            user: { select: { id: true, name: true, email: true } }
                        }
                    }
                }
            });
        });

        res.json(updatedExpense);

    } catch (error) {
        console.error('updateExpense error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
