import { Request, Response } from 'express';
import { prisma } from '../index';
import { AuthRequest } from '../middleware/auth';

export const createSubscription = async (req: AuthRequest, res: Response) => {
    try {
        const { serviceName, category, cost, billingPeriod, nextBillingDate, notes } = req.body;
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user?.householdId) {
            return res.status(400).json({ error: 'You must be in a household to create subscriptions' });
        }

        const subscription = await prisma.subscription.create({
            data: {
                householdId: user.householdId,
                serviceName,
                category,
                cost: parseFloat(cost),
                billingPeriod,
                nextBillingDate: nextBillingDate ? new Date(nextBillingDate) : null,
                notes,
            },
        });

        res.status(201).json(subscription);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const getSubscriptions = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user?.householdId) {
            return res.status(400).json({ error: 'You must be in a household to view subscriptions' });
        }

        const subscriptions = await prisma.subscription.findMany({
            where: { householdId: user.householdId },
            orderBy: { nextBillingDate: 'asc' },
        });

        res.json(subscriptions);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const scanEmails = async (req: AuthRequest, res: Response) => {
    // Stub function for email scanning
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        // Mock data found from "email scan"
        const mockSubscriptions = [
            {
                serviceName: 'Netflix',
                category: 'Entertainment',
                cost: 15.99,
                billingPeriod: 'monthly',
                nextBillingDate: new Date(new Date().setDate(new Date().getDate() + 5)),
                source: 'emailScan',
            },
            {
                serviceName: 'Spotify',
                category: 'Music',
                cost: 9.99,
                billingPeriod: 'monthly',
                nextBillingDate: new Date(new Date().setDate(new Date().getDate() + 12)),
                source: 'emailScan',
            },
        ];

        res.json({ message: 'Scan complete', found: mockSubscriptions });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
