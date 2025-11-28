import { Request, Response } from 'express';
import { prisma } from '../index';
import { AuthRequest } from '../middleware/auth';

export const createEvent = async (req: AuthRequest, res: Response) => {
    try {
        const { title, description, startDate, endDate, location } = req.body;
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user?.householdId) {
            return res.status(400).json({ error: 'You must be in a household to create events' });
        }

        const event = await prisma.event.create({
            data: {
                householdId: user.householdId,
                title,
                description,
                startDate: new Date(startDate),
                endDate: endDate ? new Date(endDate) : null,
                location,
                createdBy: userId,
            },
        });

        res.status(201).json(event);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const getEvents = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user?.householdId) {
            return res.status(400).json({ error: 'You must be in a household to view events' });
        }

        const events = await prisma.event.findMany({
            where: { householdId: user.householdId },
            orderBy: { startDate: 'asc' },
        });

        res.json(events);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const sendInvites = async (req: AuthRequest, res: Response) => {
    // Stub function for sending invites
    try {
        const { eventId, emails } = req.body;
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        // In a real app, we would send emails here
        console.log(`Sending invites for event ${eventId} to:`, emails);

        res.json({ message: 'Invites sent successfully (stub)' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
