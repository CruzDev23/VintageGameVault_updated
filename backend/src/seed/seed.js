const path = require('path');
const fs = require('fs');
const csv = require('csv-parser');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('../api/models/product');

dotenv.config();

const CSV_PATH = path.join(__dirname, '..', 'data', 'Game_Data_Excel_Real.csv');

const platformMap = {
  'Mega Drive': 'Genesis',
  'Game Boy': 'GameBoy'
};

const parseCsv = (filePath) => new Promise((resolve, reject) => {
  const rows = [];

  fs.createReadStream(filePath)
    .pipe(csv())
    .on('data', (row) => rows.push(row))
    .on('end', () => resolve(rows))
    .on('error', (error) => reject(error));
});

const runSeed = async () => {
  try {
    if (!process.env.DB_URL) {
      throw new Error('Missing DB_URL in environment variables');
    }

    await mongoose.connect(process.env.DB_URL);
    console.log('Database connected successfully');

    const rows = await parseCsv(CSV_PATH);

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

    if (!products.length) {
      console.log('No valid rows to seed');
      return;
    }

    await Product.deleteMany({});
    await Product.insertMany(products);

    console.log(`Seed complete. Inserted: ${products.length}`);
  } catch (error) {
    console.error('Seed failed:', error.message);
  } finally {
    await mongoose.connection.close();
  }
};

const seedIfEmpty = async () => {
  const count = await Product.countDocuments();
  if (count > 0) {
    console.log(`Seed skipped: ${count} products already in DB`);
    return;
  }
  const rows = await parseCsv(CSV_PATH);
  const products = [];
  for (const row of rows) {
    const title = String(row.Title || '').trim();
    const rawPlatform = String(row.Console || '').trim();
    const platform = platformMap[rawPlatform] || rawPlatform;
    const year = Number(row.Year);
    const price = Number(row.Price);
    const stock = Number(row.Stock);
    const genre = String(row.Genre || '').trim();
    if (!title || !platform || !Number.isFinite(year) || !Number.isFinite(price) || !Number.isFinite(stock)) continue;
    products.push({ title, platform, year, price, stock, genre });
  }
  if (!products.length) { console.log('No valid rows to seed'); return; }
  await Product.deleteMany({});
  await Product.insertMany(products);
  console.log(`Seed complete. Inserted: ${products.length}`);
};

module.exports = { seedIfEmpty };

if (require.main === module) runSeed();
