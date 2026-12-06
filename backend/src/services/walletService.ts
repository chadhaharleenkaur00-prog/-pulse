import db from "../database/db";

// Get wallet balance
export function getWalletBalance(userId: number) {
  const wallet = db
    .prepare(`
      SELECT balance_paise
      FROM wallets
      WHERE user_id = ?
    `)
    .get(userId) as { balance_paise: number } | undefined;

  if (!wallet) {
    throw new Error("Wallet not found");
  }

  return {
    balancePaise: wallet.balance_paise,
    balanceRupees: wallet.balance_paise / 100,
  };
}

// Top up wallet
export function topUpWallet(userId: number, amountRupees: number) {
  if (!Number.isFinite(amountRupees) || amountRupees <= 0) {
    throw new Error("Invalid top-up amount");
  }

  const amountPaise = Math.round(amountRupees * 100);

  const topUp = db.transaction(() => {
    const wallet = db
      .prepare(`
        SELECT id
        FROM wallets
        WHERE user_id = ?
      `)
      .get(userId) as { id: number } | undefined;

    if (!wallet) {
      throw new Error("Wallet not found");
    }

    db.prepare(`
      UPDATE wallets
      SET balance_paise = balance_paise + ?
      WHERE user_id = ?
    `).run(amountPaise, userId);

    db.prepare(`
      INSERT INTO wallet_transactions (
        wallet_id,
        amount_paise,
        transaction_type,
        description
      )
      VALUES (?, ?, ?, ?)
    `).run(wallet.id, amountPaise, "credit", "Mock wallet top-up");

    return getWalletBalance(userId);
  });

  return topUp();
}

// Get wallet transaction history
export function getWalletTransactions(userId: number) {
  const transactions = db
    .prepare(`
      SELECT
        id,
        amount_paise,
        transaction_type,
        description,
        created_at
      FROM wallet_transactions
      WHERE wallet_id = (
        SELECT id
        FROM wallets
        WHERE user_id = ?
      )
      ORDER BY created_at DESC, id DESC
    `)
    .all(userId) as {
      id: number;
      amount_paise: number;
      transaction_type: string;
      description: string;
      created_at: string;
    }[];

  return transactions.map((transaction) => ({
    id: transaction.id,
    amountRupees: transaction.amount_paise / 100,
    type: transaction.transaction_type,
    description: transaction.description,
    createdAt: transaction.created_at,
  }));
}