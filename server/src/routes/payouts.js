import { Router } from 'express';
import { query } from '../db.js';
import { requireAuth } from '../auth.js';
import { asyncHandler } from '../utils.js';

const router = Router();

router.get(
  '/mine',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { rows } = await query(
      `SELECT p.*, o.listing_title, o.status AS order_status
       FROM payouts p
       JOIN orders o ON o.id = p.order_id
       WHERE p.seller_id = $1
       ORDER BY p.created_at DESC`,
      [req.user.id]
    );
    res.json({ payouts: rows });
  })
);

export default router;
