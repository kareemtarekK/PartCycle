import { Router } from 'express';
import { config } from '../config.js';
import { query, withTransaction } from '../db.js';
import { requireAuth } from '../auth.js';
import { asyncHandler, HttpError } from '../utils.js';

const router = Router();

// Demo checkout: no real money moves here yet.
// In production this is where Stripe Connect / a marketplace payment
// provider would capture the buyer payment and later release the payout.
router.post(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const listingId = Number(req.body?.listing_id);
    const quantity = Math.max(1, Math.floor(Number(req.body?.quantity) || 1));

    if (!Number.isInteger(listingId)) throw new HttpError(400, 'Invalid listing.');

    const result = await withTransaction(async (client) => {
      const { rows } = await client.query('SELECT * FROM listings WHERE id = $1 FOR UPDATE', [
        listingId,
      ]);
      const listing = rows[0];
      if (!listing) throw new HttpError(404, 'Listing not found.');
      if (listing.status !== 'active' || listing.stock < 1) {
        throw new HttpError(409, 'This part is out of stock.');
      }
      if (quantity > listing.stock) {
        throw new HttpError(409, `Only ${listing.stock} left in stock.`);
      }

      const itemTotal = listing.price_cents * quantity;
      const buyerFee = Math.round(itemTotal * config.buyerFeeRate);
      const shipping = config.shippingCents;
      const total = itemTotal + buyerFee + shipping;

      const sellerFee = Math.round(itemTotal * config.sellerFeeRate);
      const payoutAmount = itemTotal - sellerFee;

      await client.query(
        `UPDATE listings
         SET stock = stock - $1,
             status = CASE WHEN stock - $1 <= 0 THEN 'sold_out' ELSE status END
         WHERE id = $2`,
        [quantity, listing.id]
      );

      const paymentRef = 'demo_' + Math.random().toString(36).slice(2, 12);
      const orderRes = await client.query(
        `INSERT INTO orders
          (buyer_id, listing_id, seller_id, listing_title, quantity,
           item_total_cents, buyer_fee_cents, shipping_cents, total_cents, payment_ref)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
         RETURNING *`,
        [
          req.user.id,
          listing.id,
          listing.seller_id,
          listing.title,
          quantity,
          itemTotal,
          buyerFee,
          shipping,
          total,
          paymentRef,
        ]
      );
      const order = orderRes.rows[0];

      if (listing.seller_id) {
        await client.query(
          `INSERT INTO payouts (seller_id, order_id, amount_cents, seller_fee_cents)
           VALUES ($1, $2, $3, $4)`,
          [listing.seller_id, order.id, payoutAmount, sellerFee]
        );
      }

      return { order, sellerFee, payoutAmount };
    });

    res.status(201).json({
      order: result.order,
      fees: {
        buyer_fee_cents: result.order.buyer_fee_cents,
        seller_fee_cents: result.sellerFee,
        seller_payout_cents: result.payoutAmount,
      },
    });
  })
);

router.get(
  '/mine',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { rows } = await query(
      `SELECT o.*, l.part_type, l.image_url, l.category
       FROM orders o
       JOIN listings l ON l.id = o.listing_id
       WHERE o.buyer_id = $1
       ORDER BY o.created_at DESC`,
      [req.user.id]
    );
    res.json({ orders: rows });
  })
);

router.post(
  '/:id/confirm',
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) throw new HttpError(400, 'Invalid order.');

    const result = await withTransaction(async (client) => {
      const { rows } = await client.query(
        'SELECT * FROM orders WHERE id = $1 AND buyer_id = $2 FOR UPDATE',
        [id, req.user.id]
      );
      const order = rows[0];
      if (!order) throw new HttpError(404, 'Order not found.');
      if (!['paid', 'shipped'].includes(order.status)) {
        throw new HttpError(400, 'This order cannot be confirmed right now.');
      }

      const updated = await client.query(
        `UPDATE orders SET status = 'delivered', delivered_at = now()
         WHERE id = $1 RETURNING *`,
        [id]
      );
      await client.query(
        `UPDATE payouts SET status = 'eligible'
         WHERE order_id = $1 AND status = 'pending'`,
        [id]
      );
      return updated.rows[0];
    });

    res.json({ order: result });
  })
);

export default router;
