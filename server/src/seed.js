import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { pool, withTransaction } from './db.js';

const here = path.dirname(fileURLToPath(import.meta.url));

// All prices are in Egyptian pounds, stored as piasters (price_cents = EGP × 100).
const LISTINGS = [
  {
    title: 'شاشة iPhone 13 OLED أصلية',
    category: 'phone',
    part_type: 'screen',
    compatible_model: 'iPhone 13 / 13 Pro',
    grade: 'A',
    condition_notes: 'مفكوكة من جهاز يعمل. بلا خدوش، وبيانات True Tone سليمة.',
    price_cents: 650000,
    stock: 4,
    seller: true,
  },
  {
    title: 'بطارية iPhone 12 (أصلية OEM)',
    category: 'phone',
    part_type: 'battery',
    compatible_model: 'iPhone 12 / 12 Pro',
    grade: 'B',
    condition_notes: 'صحة البطارية 88%. مفحوصة وتشحن بشكل طبيعي.',
    price_cents: 190000,
    stock: 8,
    seller: true,
  },
  {
    title: 'وحدة كاميرا Galaxy S21',
    category: 'phone',
    part_type: 'camera',
    compatible_model: 'Galaxy S21 5G',
    grade: 'A',
    condition_notes: 'كاميرا أمامية وخلفية كاملة، مفحوصة مع التركيز التلقائي.',
    price_cents: 180000,
    stock: 3,
    seller: true,
  },
  {
    title: 'لوحة أم iPhone 11 — 128GB',
    category: 'phone',
    part_type: 'motherboard',
    compatible_model: 'iPhone 11',
    grade: 'B',
    condition_notes: 'مفحوصة ببطارية جديدة. لم يُختبر Face ID.',
    price_cents: 950000,
    stock: 2,
    seller: true,
  },
  {
    title: 'لوحة مفاتيح MacBook Pro 13"',
    category: 'computer',
    part_type: 'keyboard',
    compatible_model: 'MacBook Pro 2019–2020',
    grade: 'A',
    condition_notes: 'تخطيط أمريكي (US)، جميع الأزرار مفحوصة.',
    price_cents: 350000,
    stock: 3,
    seller: true,
  },
  {
    title: 'قرص SSD NVMe سعة 512GB لـ Dell XPS 13',
    category: 'computer',
    part_type: 'ssd',
    compatible_model: 'XPS 13 9300–9310',
    grade: 'A',
    condition_notes: 'مُسحت بياناته ومفحوص، متبقٍ 97% من عمره الافتراضي.',
    price_cents: 220000,
    stock: 6,
    seller: true,
  },
  {
    title: 'ذاكرة RAM سعة 16GB لـ ThinkPad T480',
    category: 'computer',
    part_type: 'ram',
    compatible_model: 'ThinkPad T480 / T490',
    grade: 'A',
    condition_notes: 'اجتازت اختبار MemTest، قطعتان 8GB DDR4-2400.',
    price_cents: 150000,
    stock: 5,
    seller: true,
  },
  {
    title: 'لوحة لمس MacBook Air M1',
    category: 'computer',
    part_type: 'other',
    compatible_model: 'MacBook Air M1 2020',
    grade: 'A',
    condition_notes: 'تعمل تقنية Force Touch، بلا انبعاجات.',
    price_cents: 280000,
    stock: 2,
    seller: false,
  },
  {
    title: 'كرت شاشة NVIDIA GTX 1660 Super 6GB',
    category: 'computer',
    part_type: 'gpu',
    compatible_model: 'Desktop PCIe',
    grade: 'B',
    condition_notes: 'استُبدلت المراوح. اختبار إجهاد 30 دقيقة بنتيجة مستقرة.',
    price_cents: 750000,
    stock: 1,
    seller: true,
  },
  {
    title: 'معالج Intel Core i7-9700',
    category: 'computer',
    part_type: 'cpu',
    compatible_model: 'LGA1151',
    grade: 'A',
    condition_notes: 'مفحوص بالمقارنة القياسية، بلا دبابيس منحنية.',
    price_cents: 450000,
    stock: 2,
    seller: true,
  },
  {
    title: 'شاشة Galaxy S20 كاملة',
    category: 'phone',
    part_type: 'screen',
    compatible_model: 'Galaxy S20',
    grade: 'C',
    condition_notes: 'تعمل بالكامل لكن توجد بقعة احتراق صغيرة قرب الزاوية.',
    price_cents: 320000,
    stock: 3,
    seller: true,
  },
  {
    title: 'بطارية MacBook Pro 15"',
    category: 'computer',
    part_type: 'battery',
    compatible_model: 'MacBook Pro 2015',
    grade: 'B',
    condition_notes: 'عدد دورات أقل من 300، وتحتفظ بـ 86% من سعتها.',
    price_cents: 240000,
    stock: 4,
    seller: true,
  },
];

async function main() {
  const schema = await fs.readFile(path.join(here, 'schema.sql'), 'utf8');
  await pool.query(schema);

  const existing = await pool.query('SELECT COUNT(*)::int AS count FROM users');
  if (existing.rows[0].count > 0) {
    console.log('Seed skipped: data already exists (run on an empty database).');
    await pool.end();
    return;
  }

  const adminHash = await bcrypt.hash('Admin123!', 10);
  const sellerHash = await bcrypt.hash('Seller123!', 10);
  const buyerHash = await bcrypt.hash('Buyer123!', 10);

  await withTransaction(async (client) => {
    const admin = (
      await client.query(
        `INSERT INTO users (name, email, password_hash, role)
         VALUES ('أمينة عبدالله', 'admin@partcycle.test', $1, 'admin')
         RETURNING id`,
        [adminHash]
      )
    ).rows[0];

    const seller = (
      await client.query(
        `INSERT INTO users (name, email, password_hash)
         VALUES ('كريم حسن', 'seller@partcycle.test', $1)
         RETURNING id`,
        [sellerHash]
      )
    ).rows[0];

    await client.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ('لينا خالد', 'buyer@partcycle.test', $1)`,
      [buyerHash]
    );

    // Demo submissions from the seller (asking prices in piasters — EGP × 100)
    await client.query(
      `INSERT INTO submissions
        (seller_id, device_type, brand, model, condition, description, asking_price_cents, status)
       VALUES
        ($1, 'phone', 'Apple', 'iPhone X', 'broken',
         'الشاشة مكسورة واللمس ما زال يعمل، لكن البطارية تفرغ بسرعة.', 250000, 'pending'),
        ($1, 'computer', 'Dell', 'Latitude 7490', 'minor_faults',
         'يعمل بشكل جيد، لكن مفتاحين في لوحة المفاتيح لا يستجيبان.', 650000, 'inspection'),
        ($1, 'phone', 'Samsung', 'Galaxy S9', 'for_parts',
         'تضرر بفعل الماء ولا يعمل عند التشغيل.', 80000, 'offer_made')`,
      [seller.id]
    );

    await client.query(
      `UPDATE submissions
       SET offer_cents = 45000, admin_notes = 'مناسب لنواة الشاشة والكاميرا.'
       WHERE status = 'offer_made'`
    );

    for (const item of LISTINGS) {
      await client.query(
        `INSERT INTO listings
          (seller_id, title, category, part_type, compatible_model, grade,
           condition_notes, price_cents, stock)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          item.seller ? seller.id : null,
          item.title,
          item.category,
          item.part_type,
          item.compatible_model,
          item.grade,
          item.condition_notes,
          item.price_cents,
          item.stock,
        ]
      );
    }
  });

  console.log('Seed complete.');
  console.log('Admin:  admin@partcycle.test  / Admin123!');
  console.log('Seller: seller@partcycle.test / Seller123!');
  console.log('Buyer:  buyer@partcycle.test  / Buyer123!');
  await pool.end();
}

main().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
