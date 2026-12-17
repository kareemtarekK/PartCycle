import { Router } from 'express';
import { query } from '../db.js';
import { asyncHandler, HttpError } from '../utils.js';

const router = Router();

const SORTS = {
  newest: 'created_at DESC',
  price_asc: 'price_cents ASC',
  price_desc: 'price_cents DESC',
};

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { q, category, grade, part_type, sort } = req.query;
    const where = ["status = 'active'", 'stock > 0'];
    const params = [];
    const add = (value) => {
      params.push(value);
      return `$${params.length}`;
    };

    if (q) {
      const p = add(`%${String(q).trim()}%`);
      where.push(`(title ILIKE ${p} OR compatible_model ILIKE ${p} OR part_type ILIKE ${p})`);
    }
    if (category) where.push(`category = ${add(category)}`);
    if (grade) where.push(`grade = ${add(grade)}`);
    if (part_type) where.push(`part_type = ${add(part_type)}`);

    const order = SORTS[sort] || SORTS.newest;
    const { rows } = await query(
      `SELECT * FROM listings WHERE ${where.join(' AND ')} ORDER BY ${order}`,
      params
    );
    res.json({ listings: rows });
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) throw new HttpError(400, 'Invalid listing id.');

    const { rows } = await query(
      `SELECT l.*, u.name AS seller_name
       FROM listings l
       LEFT JOIN users u ON u.id = l.seller_id
       WHERE l.id = $1`,
      [id]
    );
    if (!rows[0]) throw new HttpError(404, 'Listing not found.');
    res.json({ listing: rows[0] });
  })
);

export default router;
