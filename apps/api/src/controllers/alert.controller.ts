import { Request, Response } from 'express';
import { prisma } from '../index';
import { AuthRequest } from '../middleware/auth';

export const createAlert = async (req: AuthRequest, res: Response) => {
    try {
        const { title, message, category } = req.body;
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user?.householdId) {
            return res.status(400).json({ error: 'You must be in a household to create alerts' });
        }

        const alert = await prisma.alert.create({
            data: {
                householdId: user.householdId,
                title,
                message,
                category,
                createdBy: userId,
            },
        });

        // Stub for sending notifications
        console.log(`Sending ${category} alert to household ${user.householdId}: ${title}`);

        res.status(201).json(alert);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const getAlerts = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user?.householdId) {
            return res.status(400).json({ error: 'You must be in a household to view alerts' });
        }

        const alerts = await prisma.alert.findMany({
            where: { householdId: user.householdId },
            orderBy: { createdAt: 'desc' },
            include: { createdUser: { select: { name: true } } },
        });

        res.json(alerts);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
