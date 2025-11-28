import { Request, Response } from 'express';
import { prisma } from '../index';
import { AuthRequest } from '../middleware/auth';

// TODO: Replace with real encryption (e.g., AES-256)
const encrypt = (text: string) => `encrypted_${text}`;
const decrypt = (text: string) => text.replace('encrypted_', '');

export const createPassword = async (req: AuthRequest, res: Response) => {
    try {
        const { serviceName, username, password, notes } = req.body;
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user?.householdId) {
            return res.status(400).json({ error: 'You must be in a household to store passwords' });
        }

        const passwordEntry = await prisma.passwordEntry.create({
            data: {
                householdId: user.householdId,
                serviceName,
                username,
                encryptedPassword: encrypt(password),
                notes,
            },
        });

        res.status(201).json(passwordEntry);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const getPasswords = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user?.householdId) {
            return res.status(400).json({ error: 'You must be in a household to view passwords' });
        }

        const passwords = await prisma.passwordEntry.findMany({
            where: { householdId: user.householdId },
            orderBy: { updatedAt: 'desc' },
        });

        // Don't return decrypted passwords in list view
        const safePasswords = passwords.map(p => ({
            ...p,
            encryptedPassword: '***',
        }));

        res.json(safePasswords);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const getPasswordDecrypted = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const user = await prisma.user.findUnique({ where: { id: userId } });
        const passwordEntry = await prisma.passwordEntry.findUnique({ where: { id } });

        if (!passwordEntry || passwordEntry.householdId !== user?.householdId) {
            return res.status(404).json({ error: 'Password not found' });
        }

        res.json({ ...passwordEntry, decryptedPassword: decrypt(passwordEntry.encryptedPassword) });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
