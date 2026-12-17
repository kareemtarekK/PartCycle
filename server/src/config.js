import 'dotenv/config';

export const config = {
  port: Number(process.env.PORT || 4000),
  databaseUrl:
    process.env.DATABASE_URL ||
    'postgres://postgres:Kareem55555@localhost:5432/PartCycle',
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-before-production',

  // Business rules (v1) — all amounts in Egyptian pounds, stored as piasters (minor units)
  buyerFeeRate: 0.05, // 5% service fee paid by the buyer at checkout
  sellerFeeRate: 0.1, // 10% commission deducted from the seller payout
  shippingCents: 7500, // flat EGP 75 shipping per order
  payoutHoldDays: 7, // payout becomes releasable after delivery + hold
};
