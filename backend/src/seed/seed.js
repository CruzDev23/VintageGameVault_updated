const path = require('path');
const fs = require('fs');
const csv = require('csv-parser');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcrypt');
const Product = require('../api/models/product');
const User = require('../api/models/user');

dotenv.config();

const CSV_PATH = path.join(__dirname, '..', 'data', 'Game_Data_Excel_Real.csv');

const platformMap = {
  'Mega Drive': 'Genesis',
  'Game Boy': 'GameBoy'
};

const getAdminConfig = () => ({
  username: process.env.ADMIN_USERNAME,
  email: process.env.ADMIN_EMAIL ? process.env.ADMIN_EMAIL.toLowerCase().trim() : '',
  password: process.env.ADMIN_PASSWORD
});

const parseCsv = (filePath) => new Promise((resolve, reject) => {
  const rows = [];

  fs.createReadStream(filePath)
    .pipe(csv())
    .on('data', (row) => rows.push(row))
    .on('end', () => resolve(rows))
    .on('error', (error) => reject(error));
});

const getSeedProducts = async () => {
  const rows = await parseCsv(CSV_PATH);
  const products = buildProductsFromRows(rows);

  if (!products.length) {
    console.log('No valid rows to seed');
    return [];
  }

  return products;
};

const replaceProducts = async (products) => {
  await Product.deleteMany({});
  await Product.insertMany(products);
  console.log(`Seed complete. Inserted: ${products.length}`);
};

const insertProducts = async (products) => {
  await Product.insertMany(products);
  console.log(`Seed complete. Inserted: ${products.length}`);
};

const buildProductsFromRows = (rows) => {
  const products = [];

  for (const row of rows) {
    const title = String(row.Title || '').trim();
    const rawPlatform = String(row.Console || '').trim();
    const platform = platformMap[rawPlatform] || rawPlatform;
    const year = Number(row.Year);
    const price = Number(row.Price);
    const stock = Number(row.Stock);
    const genre = String(row.Genre || '').trim();

    if (!title || !platform || !Number.isFinite(year) || !Number.isFinite(price) || !Number.isFinite(stock)) {
      continue;
    }

    products.push({
      title,
      platform,
      year,
      price,
      stock,
      genre
    });
  }

  return products;
};

const ensureAdminUser = async () => {
  const adminConfig = getAdminConfig();

  if (!adminConfig.username || !adminConfig.email || !adminConfig.password) {
    console.log('Admin seed skipped: missing ADMIN_USERNAME, ADMIN_EMAIL or ADMIN_PASSWORD');
    return;
  }

  const existingAdmin = await User.findOne({
    $or: [
      { email: adminConfig.email },
      { username: adminConfig.username }
    ]
  });

  if (existingAdmin) {
    await User.findByIdAndUpdate(existingAdmin._id, {
      role: 'admin',
      isActive: true
    });
    console.log(`Admin seed skipped: ${adminConfig.email} already exists`);
    return;
  }

  const hashedPassword = await bcrypt.hash(adminConfig.password, 10);

  await User.create({
    username: adminConfig.username,
    email: adminConfig.email,
    password: hashedPassword,
    role: 'admin',
    isActive: true
  });

  console.log(`Admin user created: ${adminConfig.email}`);
};

const runSeed = async () => {
  try {
    if (!process.env.DB_URL) {
      throw new Error('Missing DB_URL in environment variables');
    }

    await mongoose.connect(process.env.DB_URL);
    console.log('Database connected successfully');

    await ensureAdminUser();

    const products = await getSeedProducts();
    if (!products.length) {
      return;
    }

    await replaceProducts(products);
  } catch (error) {
    console.error('Seed failed:', error.message);
  } finally {
    await mongoose.connection.close();
  }
};

const seedIfEmpty = async () => {
  await ensureAdminUser();

  const count = await Product.countDocuments();
  if (count > 0) {
    console.log(`Seed skipped: ${count} products already in DB`);
    return;
  }

  const products = await getSeedProducts();
  if (!products.length) {
    return;
  }

  await insertProducts(products);
};

module.exports = { seedIfEmpty, ensureAdminUser, buildProductsFromRows };

if (require.main === module) runSeed();
