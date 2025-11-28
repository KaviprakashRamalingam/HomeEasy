import { Request, Response } from 'express';
import { prisma } from '../index';
import { AuthRequest } from '../middleware/auth';

export const createHousehold = async (req: AuthRequest, res: Response) => {
    try {
        const { name, address } = req.body;
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        if (!name) {
            return res.status(400).json({ error: 'Household name is required' });
        }

        const household = await prisma.household.create({
            data: {
                name,
                address,
                members: {
                    connect: { id: userId },
                },
            },
        });

        // Update user's householdId
        await prisma.user.update({
            where: { id: userId },
            data: { householdId: household.id },
        });

        res.status(201).json(household);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const getHousehold = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const user = await prisma.user.findUnique({
            where: { id: userId },
            include: { household: { include: { members: true } } },
        });

        if (!user?.household) {
            return res.status(404).json({ error: 'User does not belong to a household' });
        }

        res.json(user.household);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const addMember = async (req: AuthRequest, res: Response) => {
    try {
        const { email } = req.body;
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user?.householdId) {
            return res.status(400).json({ error: 'You must be in a household to add members' });
        }

        const memberToAdd = await prisma.user.findUnique({ where: { email } });
        if (!memberToAdd) {
            return res.status(404).json({ error: 'User not found' });
        }

        await prisma.user.update({
            where: { id: memberToAdd.id },
            data: { householdId: user.householdId },
        });

        res.json({ message: 'Member added successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
