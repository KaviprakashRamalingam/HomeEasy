import { Request, Response } from 'express';
import { prisma } from '../index';
import { AuthRequest } from '../middleware/auth';

export const createBill = async (req: AuthRequest, res: Response) => {
    try {
        const { title, type, amount, dueDate, provider, isRecurring, autopay } = req.body;
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user?.householdId) {
            return res.status(400).json({ error: 'You must be in a household to create bills' });
        }

        const bill = await prisma.bill.create({
            data: {
                householdId: user.householdId,
                title,
                type,
                amount: parseFloat(amount),
                dueDate: dueDate ? new Date(dueDate) : null,
                provider,
                isRecurring: isRecurring || false,
                autopay: autopay || false,
                uploadedBy: userId,
            },
        });

        res.status(201).json(bill);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const getBills = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user?.householdId) {
            return res.status(400).json({ error: 'You must be in a household to view bills' });
        }

        const bills = await prisma.bill.findMany({
            where: { householdId: user.householdId },
            orderBy: { createdAt: 'desc' },
            include: { uploadedUser: { select: { name: true } } },
        });

        res.json(bills);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const updateBill = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const { status, amount, dueDate } = req.body;
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const user = await prisma.user.findUnique({ where: { id: userId } });
        const bill = await prisma.bill.findUnique({ where: { id } });

        if (!bill || bill.householdId !== user?.householdId) {
            return res.status(404).json({ error: 'Bill not found' });
        }

        const updatedBill = await prisma.bill.update({
            where: { id },
            data: {
                status,
                amount: amount ? parseFloat(amount) : undefined,
                dueDate: dueDate ? new Date(dueDate) : undefined,
            },
        });

        res.json(updatedBill);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
