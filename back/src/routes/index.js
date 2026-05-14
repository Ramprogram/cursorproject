import { Router } from 'express';
import { checkDatabaseConnection } from '../config/db.js';
import userRoutes from './userRoutes.js';
import contractRoutes from './contractRoutes.js';
import dashboardRoutes from './dashboardRoutes.js';

const router = Router();

router.get('/health', async (_req, res, next) => {
  try {
    const database = await checkDatabaseConnection();
    res.json({
      success: true,
      message: 'سرور و دیتابیس فعال هستند',
      data: {
        database
      }
    });
  } catch (error) {
    next(error);
  }
});

router.use('/users', userRoutes);
router.use('/contracts', contractRoutes);
router.use('/dashboard', dashboardRoutes);

export default router;
