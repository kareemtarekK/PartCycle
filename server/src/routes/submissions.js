import { Router } from 'express';
import { query } from '../db.js';
import { requireAuth } from '../auth.js';
import { asyncHandler, HttpError, toCents } from '../utils.js';

const router = Router();

const DEVICE_TYPES = ['phone', 'computer', 'other'];
const CONDITIONS = ['working', 'minor_faults', 'broken', 'for_parts'];

router.post(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { device_type, brand, model, condition, description, image_url, asking_price } =
      req.body || {};

    if (!DEVICE_TYPES.includes(device_type)) {
      throw new HttpError(400, 'Please choose a device type.');
    }
    if (!brand || !String(brand).trim()) {
      throw new HttpError(400, 'Please enter the brand.');
    }
    if (!model || !String(model).trim()) {
      throw new HttpError(400, 'Please enter the model.');
    }
    if (!CONDITIONS.includes(condition)) {
      throw new HttpError(400, 'Please choose the device condition.');
    }

    const askingCents = asking_price === undefined || asking_price === '' ? null : toCents(asking_price);
    if (asking_price !== undefined && asking_price !== '' && askingCents === null) {
      throw new HttpError(400, 'Asking price must be a positive number.');
    }

    const { rows } = await query(
      `INSERT INTO submissions
        (seller_id, device_type, brand, model, condition, description, image_url, asking_price_cents)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        req.user.id,
        device_type,
        String(brand).trim(),
        String(model).trim(),
        condition,
        description ? String(description).trim() : null,
        image_url ? String(image_url).trim() : null,
        askingCents,
      ]
    );

    res.status(201).json({ submission: rows[0] });
  })
);

router.get(
  '/mine',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { rows } = await query(
      `SELECT s.*,
              l.id AS listing_id,
              l.status AS listing_status,
              l.title AS listing_title
       FROM submissions s
       LEFT JOIN listings l ON l.submission_id = s.id
       WHERE s.seller_id = $1
       ORDER BY s.created_at DESC`,
      [req.user.id]
    );
    res.json({ submissions: rows });
  })
);

export default router;
