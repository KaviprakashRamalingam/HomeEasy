import { Request, Response } from 'express';
import { prisma } from '../index';
import { AuthRequest } from '../middleware/auth';

export const createOrder = async (req: AuthRequest, res: Response) => {
    try {
        const { service, url, total, notes } = req.body;
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user?.householdId) {
            return res.status(400).json({ error: 'You must be in a household to create orders' });
        }

        const order = await prisma.order.create({
            data: {
                householdId: user.householdId,
                service,
                url,
                total: total ? parseFloat(total) : undefined,
                notes,
                createdBy: userId,
            },
        });

        res.status(201).json(order);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const getOrders = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user?.householdId) {
            return res.status(400).json({ error: 'You must be in a household to view orders' });
        }

        const orders = await prisma.order.findMany({
            where: { householdId: user.householdId },
            orderBy: { createdAt: 'desc' },
        });

        res.json(orders);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const updateOrder = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const { status, total, notes } = req.body;
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        // Verify order belongs to user's household
        const user = await prisma.user.findUnique({ where: { id: userId } });
        const order = await prisma.order.findUnique({ where: { id } });

        if (!order || order.householdId !== user?.householdId) {
            return res.status(404).json({ error: 'Order not found' });
        }

        const updatedOrder = await prisma.order.update({
            where: { id },
            data: {
                status,
                total: total ? parseFloat(total) : undefined,
                notes,
            },
        });

        res.json(updatedOrder);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
