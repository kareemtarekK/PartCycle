import { Router } from 'express';
import { query, withTransaction } from '../db.js';
import { requireAuth, requireAdmin } from '../auth.js';
import { asyncHandler, HttpError, toCents } from '../utils.js';

const router = Router();

router.use(requireAuth, requireAdmin);

const SUBMISSION_STATUSES = ['pending', 'inspection', 'offer_made', 'listed', 'rejected', 'paid'];
const ORDER_STATUSES = ['paid', 'shipped', 'delivered', 'completed', 'cancelled'];
const LISTING_STATUSES = ['active', 'sold_out', 'archived'];
const CATEGORIES = ['phone', 'computer', 'other'];
const GRADES = ['A', 'B', 'C', 'for_parts'];

router.get(
  '/stats',
  asyncHandler(async (req, res) => {
    const { rows } = await query(`
      SELECT
        (SELECT COUNT(*)::int FROM users) AS users,
        (SELECT COUNT(*)::int FROM listings WHERE status = 'active') AS active_listings,
        (SELECT COUNT(*)::int FROM submissions
          WHERE status IN ('pending', 'inspection', 'offer_made')) AS open_submissions,
        (SELECT COUNT(*)::int FROM orders WHERE status <> 'cancelled') AS orders,
        (SELECT COALESCE(SUM(o.buyer_fee_cents + COALESCE(p.seller_fee_cents, 0)), 0)::int
          FROM orders o LEFT JOIN payouts p ON p.order_id = o.id
          WHERE o.status <> 'cancelled') AS revenue_cents,
        (SELECT COALESCE(SUM(amount_cents), 0)::int FROM payouts
          WHERE status IN ('pending', 'eligible')) AS pending_payouts_cents
    `);
    res.json({ stats: rows[0] });
  })
);

/* ----------------------------- Submissions ----------------------------- */

router.get(
  '/submissions',
  asyncHandler(async (req, res) => {
    const { rows } = await query(
      `SELECT s.*, u.name AS seller_name, u.email AS seller_email
       FROM submissions s
       JOIN users u ON u.id = s.seller_id
       ORDER BY s.created_at DESC`
    );
    res.json({ submissions: rows });
  })
);

router.patch(
  '/submissions/:id',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const { rows } = await query('SELECT * FROM submissions WHERE id = $1', [id]);
    const current = rows[0];
    if (!current) throw new HttpError(404, 'Submission not found.');

    const status = req.body.status ?? current.status;
    if (!SUBMISSION_STATUSES.includes(status)) {
      throw new HttpError(400, 'Invalid submission status.');
    }

    let offerCents = current.offer_cents;
    if (req.body.offer_cents !== undefined) {
      offerCents = req.body.offer_cents === null ? null : toCents(req.body.offer_cents / 100);
      if (req.body.offer_cents !== null && offerCents === null) {
        throw new HttpError(400, 'Offer must be a positive number.');
      }
    }

    const notes = req.body.admin_notes !== undefined ? req.body.admin_notes : current.admin_notes;

    const updated = await query(
      `UPDATE submissions
       SET status = $1, offer_cents = $2, admin_notes = $3, updated_at = now()
       WHERE id = $4 RETURNING *`,
      [status, offerCents, notes, id]
    );
    res.json({ submission: updated.rows[0] });
  })
);

/* ------------------------------ Listings ------------------------------- */

router.get(
  '/listings',
  asyncHandler(async (req, res) => {
    const { rows } = await query(
      `SELECT l.*, u.name AS seller_name
       FROM listings l
       LEFT JOIN users u ON u.id = l.seller_id
       ORDER BY l.created_at DESC`
    );
    res.json({ listings: rows });
  })
);

router.post(
  '/listings',
  asyncHandler(async (req, res) => {
    const {
      submission_id,
      seller_id,
      title,
      category,
      part_type,
      compatible_model,
      grade,
      condition_notes,
      price_cents,
      stock,
      image_url,
    } = req.body || {};

    if (!title || !String(title).trim()) throw new HttpError(400, 'Title is required.');
    if (!CATEGORIES.includes(category)) throw new HttpError(400, 'Invalid category.');
    if (!part_type || !String(part_type).trim()) throw new HttpError(400, 'Part type is required.');
    if (!GRADES.includes(grade)) throw new HttpError(400, 'Invalid grade.');

    const price = Number(price_cents);
    if (!Number.isInteger(price) || price <= 0) {
      throw new HttpError(400, 'Price must be a positive amount.');
    }
    const qty = Number.isInteger(Number(stock)) ? Number(stock) : 1;
    if (qty < 0) throw new HttpError(400, 'Stock cannot be negative.');

    let linkedSubmission = null;
    if (submission_id) {
      const found = await query('SELECT * FROM submissions WHERE id = $1', [submission_id]);
      linkedSubmission = found.rows[0];
      if (!linkedSubmission) throw new HttpError(404, 'Submission not found.');
    }

    const finalSellerId = seller_id || linkedSubmission?.seller_id || null;

    const inserted = await query(
      `INSERT INTO listings
        (submission_id, seller_id, title, category, part_type, compatible_model,
         grade, condition_notes, price_cents, stock, image_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING *`,
      [
        submission_id || null,
        finalSellerId,
        String(title).trim(),
        category,
        String(part_type).trim(),
        compatible_model ? String(compatible_model).trim() : null,
        grade,
        condition_notes ? String(condition_notes).trim() : null,
        price,
        qty,
        image_url ? String(image_url).trim() : null,
      ]
    );

    if (linkedSubmission) {
      await query(
        `UPDATE submissions SET status = 'listed', updated_at = now() WHERE id = $1`,
        [linkedSubmission.id]
      );
    }

    res.status(201).json({ listing: inserted.rows[0] });
  })
);

router.patch(
  '/listings/:id',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const { rows } = await query('SELECT * FROM listings WHERE id = $1', [id]);
    const current = rows[0];
    if (!current) throw new HttpError(404, 'Listing not found.');

    const status = req.body.status ?? current.status;
    if (!LISTING_STATUSES.includes(status)) throw new HttpError(400, 'Invalid listing status.');

    let price = current.price_cents;
    if (req.body.price_cents !== undefined) {
      price = Number(req.body.price_cents);
      if (!Number.isInteger(price) || price <= 0) {
        throw new HttpError(400, 'Price must be a positive amount.');
      }
    }

    let stock = current.stock;
    if (req.body.stock !== undefined) {
      stock = Number(req.body.stock);
      if (!Number.isInteger(stock) || stock < 0) {
        throw new HttpError(400, 'Stock must be zero or more.');
      }
    }

    const updated = await query(
      `UPDATE listings SET status = $1, price_cents = $2, stock = $3
       WHERE id = $4 RETURNING *`,
      [status, price, stock, id]
    );
    res.json({ listing: updated.rows[0] });
  })
);

/* ------------------------------- Orders -------------------------------- */

router.get(
  '/orders',
  asyncHandler(async (req, res) => {
    const { rows } = await query(
      `SELECT o.*, u.name AS buyer_name, u.email AS buyer_email
       FROM orders o
       JOIN users u ON u.id = o.buyer_id
       ORDER BY o.created_at DESC`
    );
    res.json({ orders: rows });
  })
);

router.patch(
  '/orders/:id',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const status = req.body.status;
    if (!ORDER_STATUSES.includes(status)) throw new HttpError(400, 'Invalid order status.');

    const updated = await withTransaction(async (client) => {
      const { rows } = await client.query('SELECT * FROM orders WHERE id = $1 FOR UPDATE', [id]);
      const order = rows[0];
      if (!order) throw new HttpError(404, 'Order not found.');

      if (order.status === 'cancelled' && status !== 'cancelled') {
        throw new HttpError(400, 'A cancelled order cannot be reopened.');
      }

      const sets = ['status = $1'];
      const params = [status];

      if (status === 'shipped' && !order.shipped_at) {
        sets.push('shipped_at = now()');
      }
      if (status === 'delivered' && !order.delivered_at) {
        sets.push('delivered_at = now()');
      }
      if (status === 'completed' && !order.completed_at) {
        sets.push('completed_at = now()');
      }

      const res1 = await client.query(
        `UPDATE orders SET ${sets.join(', ')} WHERE id = $2 RETURNING *`,
        [status, id]
      );

      if (status === 'delivered' || status === 'completed') {
        await client.query(
          `UPDATE payouts SET status = 'eligible'
           WHERE order_id = $1 AND status = 'pending'`,
          [id]
        );
      }

      if (status === 'cancelled' && order.status !== 'cancelled') {
        await client.query(
          `UPDATE listings
           SET stock = stock + $1,
               status = CASE WHEN status = 'sold_out' THEN 'active' ELSE status END
           WHERE id = $2`,
          [order.quantity, order.listing_id]
        );
        await client.query(
          `UPDATE payouts SET status = 'cancelled'
           WHERE order_id = $1 AND status IN ('pending', 'eligible')`,
          [id]
        );
      }

      return res1.rows[0];
    });

    res.json({ order: updated });
  })
);

/* ------------------------------- Payouts ------------------------------- */

router.get(
  '/payouts',
  asyncHandler(async (req, res) => {
    const { rows } = await query(
      `SELECT p.*, u.name AS seller_name, u.email AS seller_email,
              o.listing_title, o.status AS order_status
       FROM payouts p
       LEFT JOIN users u ON u.id = p.seller_id
       JOIN orders o ON o.id = p.order_id
       ORDER BY p.created_at DESC`
    );
    res.json({ payouts: rows });
  })
);

router.post(
  '/payouts/:id/release',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const { rows } = await query('SELECT * FROM payouts WHERE id = $1', [id]);
    const payout = rows[0];
    if (!payout) throw new HttpError(404, 'Payout not found.');
    if (!['pending', 'eligible'].includes(payout.status)) {
      throw new HttpError(400, 'This payout cannot be released.');
    }

    const updated = await query(
      `UPDATE payouts SET status = 'paid', paid_at = now()
       WHERE id = $1 RETURNING *`,
      [id]
    );
    res.json({ payout: updated.rows[0] });
  })
);

export default router;
