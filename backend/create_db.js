const mysql = require('mysql2/promise');

async function createDb() {
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      port: 3306
    });
    
    await connection.query('CREATE DATABASE IF NOT EXISTS bozorchi_db;');
    console.log('Database bozorchi_db created or already exists.');
    
    await connection.end();
  } catch (err) {
    console.error('Error creating database:', err);
    process.exit(1);
  }
}

createDb();
