import express from 'express';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate, requireAdmin);

router.get('/stats', (req, res) => {
    res.json({
        success: true,
        message: 'Admin stats retrieved',
        data: {
            usersCount: 10,
            tripsCount: 42
        }
    });
});

export default router;
