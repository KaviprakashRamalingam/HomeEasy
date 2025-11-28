import { Router } from 'express';
import { createAlbum, getAlbums, uploadPhoto, getPhotos } from '../controllers/gallery.controller';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.post('/albums', authenticateToken, createAlbum);
router.get('/albums', authenticateToken, getAlbums);
router.post('/photos', authenticateToken, uploadPhoto);
router.get('/albums/:albumId/photos', authenticateToken, getPhotos);

export default router;
