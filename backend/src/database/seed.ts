import db from "./db";
import { createTables } from "./schema";

// Make sure all tables exist before inserting data
createTables();

const tables = db.prepare(`
  SELECT name FROM sqlite_master
  WHERE type = 'table'
`).all();

console.log("Tables created:", tables);
function seedDatabase() {
  const seed = db.transaction(() => {

    // 1. Create caller account
    db.prepare(`
      INSERT OR IGNORE INTO users (phone_number, name, role)
      VALUES (?, ?, ?)
    `).run("+910000000001", "Test Caller", "caller");

    // 2. Create listener account
    db.prepare(`
      INSERT OR IGNORE INTO users (phone_number, name, role)
      VALUES (?, ?, ?)
    `).run("+910000000002", "Asha", "listener");

    // 3. Retrieve user IDs
    const caller = db.prepare(`
      SELECT id FROM users WHERE phone_number = ?
    `).get("+910000000001") as { id: number };

    const listener = db.prepare(`
      SELECT id FROM users WHERE phone_number = ?
    `).get("+910000000002") as { id: number };
    console.log("Listener ID:", listener.id);

    // 4. Create wallets for both users
    const insertWallet = db.prepare(`
      INSERT OR IGNORE INTO wallets (user_id, balance_paise)
      VALUES (?, ?)
    `);

    const users = db.prepare(`
    SELECT * FROM users
    `).all();

    const wallets = db.prepare(`
    SELECT * FROM wallets
    `).all();
    
  });

  seed();
  console.log("Database seeded successfully!");
}

seedDatabase();