import { Request, Response } from 'express';
import { prisma } from '../index';
import { AuthRequest } from '../middleware/auth';

export const createExpense = async (req: AuthRequest, res: Response) => {
    try {
        const { description, amount, shares } = req.body; // shares: { memberId: string, amount: number }[]
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user?.householdId) {
            return res.status(400).json({ error: 'You must be in a household to create expenses' });
        }

        const expense = await prisma.expense.create({
            data: {
                householdId: user.householdId,
                description,
                amount: parseFloat(amount),
                payerId: userId,
                shares: {
                    create: shares.map((share: any) => ({
                        memberId: share.memberId,
                        amount: parseFloat(share.amount),
                    })),
                },
            },
            include: { shares: true },
        });

        res.status(201).json(expense);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const getExpenses = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user?.householdId) {
            return res.status(400).json({ error: 'You must be in a household to view expenses' });
        }

        const expenses = await prisma.expense.findMany({
            where: { householdId: user.householdId },
            orderBy: { createdAt: 'desc' },
            include: {
                payer: { select: { name: true } },
                shares: { include: { member: { select: { name: true } } } },
            },
        });

        res.json(expenses);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const getBalances = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user?.householdId) {
            return res.status(400).json({ error: 'You must be in a household to view balances' });
        }

        const expenses = await prisma.expense.findMany({
            where: { householdId: user.householdId },
            include: { shares: true },
        });

        const balances: Record<string, number> = {};

        // Initialize balances for all members (fetch members first)
        const household = await prisma.household.findUnique({
            where: { id: user.householdId },
            include: { members: true },
        });

        household?.members.forEach((member) => {
            balances[member.id] = 0;
        });

        expenses.forEach((expense) => {
            const paidBy = expense.payerId;
            const amount = expense.amount;

            // Payer gets +amount (they are owed this much initially)
            if (balances[paidBy] !== undefined) {
                balances[paidBy] += amount;
            }

            // Subtract shares from members (they owe this much)
            expense.shares.forEach((share) => {
                if (balances[share.memberId] !== undefined) {
                    balances[share.memberId] -= share.amount;
                }
            });
        });

        // Format for frontend: { memberId, memberName, balance }
        const result = household?.members.map((member) => ({
            memberId: member.id,
            memberName: member.name,
            balance: balances[member.id] || 0, // Positive = owed to them, Negative = they owe
        }));

        res.json(result);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
