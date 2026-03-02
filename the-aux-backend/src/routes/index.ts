import { Router } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import musicRoutes from './music.routes';
import ratingRoutes from './rating.routes';
import reviewRoutes from './review.routes';
import feedRoutes from './feed.routes';
import socialRoutes from './social.routes';
import listRoutes from './list.routes';
import warRoutes from './war.routes';
import circleRoutes from './circle.routes';
import shoutRoutes from './shout.routes';
import notificationRoutes from './notification.routes';
import discoveryRoutes from './discovery.routes';
import partyRoutes from './party.routes';
import searchRoutes from './search.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/music', musicRoutes);
router.use('/ratings', ratingRoutes);
router.use('/reviews', reviewRoutes);
router.use('/feed', feedRoutes);
router.use('/social', socialRoutes);
router.use('/lists', listRoutes);
router.use('/wars', warRoutes);
router.use('/circles', circleRoutes);
router.use('/shouts', shoutRoutes);
router.use('/notifications', notificationRoutes);
router.use('/discover', discoveryRoutes);
router.use('/party', partyRoutes);
router.use('/search', searchRoutes);

// Health check
router.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

export default router;
