import { Request, Response } from 'express';
import { prisma } from '../index';

export const createHousehold = async (req: Request, res: Response) => {
    try {
        const { name, address } = req.body;
        // @ts-ignore
        console.log('createHousehold req.user:', req.user);
        const userId = req.user.userId;

        if (!name) {
            return res.status(400).json({ error: 'Household name is required' });
        }

        const household = await prisma.household.create({
            data: {
                name,
                address,
                members: {
                    create: {
                        userId,
                        role: 'ADMIN'
                    }
                }
            }
        });

        res.status(201).json(household);
    } catch (error) {
        console.error('createHousehold error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const getUserHouseholds = async (req: Request, res: Response) => {
    try {
        // @ts-ignore
        const userId = req.user.userId;

        const memberships = await prisma.householdMember.findMany({
            where: { userId },
            include: {
                household: true
            }
        });

        const households = memberships.map(m => ({
            ...m.household,
            role: m.role,
            joinedAt: m.joinedAt
        }));

        res.json(households);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const joinHousehold = async (req: Request, res: Response) => {
    try {
        const { householdId } = req.body;
        // @ts-ignore
        const userId = req.user.userId;

        if (!householdId) {
            return res.status(400).json({ error: 'Household ID is required' });
        }

        const existingMember = await prisma.householdMember.findUnique({
            where: {
                userId_householdId: {
                    userId,
                    householdId
                }
            }
        });

        if (existingMember) {
            return res.status(400).json({ error: 'Already a member of this household' });
        }

        const membership = await prisma.householdMember.create({
            data: {
                userId,
                householdId,
                role: 'MEMBER'
            },
            include: {
                household: true
            }
        });

        res.status(201).json({
            ...membership.household,
            role: membership.role,
            joinedAt: membership.joinedAt
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const addMember = async (req: Request, res: Response) => {
    try {
        const { email, role = 'MEMBER' } = req.body;
        const { id: householdId } = req.params;
        // @ts-ignore
        const requesterId = req.user.userId;

        // Check if requester is ADMIN
        const requesterMembership = await prisma.householdMember.findUnique({
            where: {
                userId_householdId: {
                    userId: requesterId,
                    householdId
                }
            }
        });

        if (!requesterMembership || requesterMembership.role !== 'ADMIN') {
            return res.status(403).json({ error: 'Only admins can add members' });
        }

        // Find user by email
        const userToAdd = await prisma.user.findUnique({
            where: { email }
        });

        if (!userToAdd) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Check if already member
        const existingMember = await prisma.householdMember.findUnique({
            where: {
                userId_householdId: {
                    userId: userToAdd.id,
                    householdId
                }
            }
        });

        if (existingMember) {
            return res.status(400).json({ error: 'User is already a member' });
        }

        const newMember = await prisma.householdMember.create({
            data: {
                userId: userToAdd.id,
                householdId,
                role
            },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            }
        });

        res.status(201).json(newMember);
    } catch (error) {
        console.error('addMember error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const updateMemberRole = async (req: Request, res: Response) => {
    try {
        const { role } = req.body;
        const { id: householdId, userId: targetUserId } = req.params;
        // @ts-ignore
        const requesterId = req.user.userId;

        if (!['ADMIN', 'MEMBER'].includes(role)) {
            return res.status(400).json({ error: 'Invalid role' });
        }

        // Check if requester is ADMIN
        const requesterMembership = await prisma.householdMember.findUnique({
            where: {
                userId_householdId: {
                    userId: requesterId,
                    householdId
                }
            }
        });

        if (!requesterMembership || requesterMembership.role !== 'ADMIN') {
            return res.status(403).json({ error: 'Only admins can update roles' });
        }

        const updatedMember = await prisma.householdMember.update({
            where: {
                userId_householdId: {
                    userId: targetUserId,
                    householdId
                }
            },
            data: { role },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            }
        });

        res.json(updatedMember);
    } catch (error) {
        console.error('updateMemberRole error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const getHouseholdMembers = async (req: Request, res: Response) => {
    try {
        const { id: householdId } = req.params;
        // @ts-ignore
        const userId = req.user.userId;

        // Check if requester is member
        const membership = await prisma.householdMember.findUnique({
            where: {
                userId_householdId: {
                    userId,
                    householdId
                }
            }
        });

        if (!membership) {
            return res.status(403).json({ error: 'Access denied' });
        }

        const members = await prisma.householdMember.findMany({
            where: { householdId },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            }
        });

        res.json(members);
    } catch (error) {
        console.error('getHouseholdMembers error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
