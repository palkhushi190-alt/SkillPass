const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function initDatabase() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true
  });

  const databaseName = process.env.DB_NAME || 'skillpass_db';
  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${databaseName.replace(/[^a-zA-Z0-9_]/g, '')}\``);
  await connection.query(`USE \`${databaseName.replace(/[^a-zA-Z0-9_]/g, '')}\``);

  const schemaSql = fs.readFileSync(
    path.join(__dirname, 'schema.sql'),
    'utf8'
  );

  await connection.query(schemaSql);
  console.log('Database and tables initialized successfully.');
  await connection.end();
}

initDatabase().catch((error) => {
  console.error('Database initialization failed:', error.message);
  process.exit(1);
});
