import { Request, Response } from 'express';
import { prisma } from '../index';
import { AuthRequest } from '../middleware/auth';

export const createAlbum = async (req: AuthRequest, res: Response) => {
    try {
        const { name, description } = req.body;
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user?.householdId) {
            return res.status(400).json({ error: 'You must be in a household to create albums' });
        }

        const album = await prisma.album.create({
            data: {
                householdId: user.householdId,
                name,
                description,
            },
        });

        res.status(201).json(album);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const getAlbums = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user?.householdId) {
            return res.status(400).json({ error: 'You must be in a household to view albums' });
        }

        const albums = await prisma.album.findMany({
            where: { householdId: user.householdId },
            include: { photos: { take: 1, orderBy: { uploadedAt: 'desc' } } }, // Preview image
        });

        res.json(albums);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const uploadPhoto = async (req: AuthRequest, res: Response) => {
    try {
        const { albumId, fileUrl, caption } = req.body;
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        // Verify album belongs to household
        const user = await prisma.user.findUnique({ where: { id: userId } });
        const album = await prisma.album.findUnique({ where: { id: albumId } });

        if (!album || album.householdId !== user?.householdId) {
            return res.status(404).json({ error: 'Album not found' });
        }

        const photo = await prisma.photo.create({
            data: {
                albumId,
                fileUrl,
                caption,
                uploadedBy: userId,
            },
        });

        res.status(201).json(photo);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const getPhotos = async (req: AuthRequest, res: Response) => {
    try {
        const { albumId } = req.params;
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const user = await prisma.user.findUnique({ where: { id: userId } });
        const album = await prisma.album.findUnique({ where: { id: albumId } });

        if (!album || album.householdId !== user?.householdId) {
            return res.status(404).json({ error: 'Album not found' });
        }

        const photos = await prisma.photo.findMany({
            where: { albumId },
            orderBy: { uploadedAt: 'desc' },
        });

        res.json(photos);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
