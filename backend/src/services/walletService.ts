import db from "../database/db";

export function getWalletBalance(userId: number) {
  const wallet = db.prepare(`
    SELECT balance_paise
    FROM wallets
    WHERE user_id = ?
  `).get(userId) as { balance_paise: number } | undefined;

  if (!wallet) {
    throw new Error("Wallet not found");
  }

  return {
    balancePaise: wallet.balance_paise,
    balanceRupees: wallet.balance_paise / 100,
  };
}
export function topUpWallet(userId: number, amountRupees: number) {
  if (!Number.isFinite(amountRupees) || amountRupees <= 0) {
    throw new Error("Invalid top-up amount");
  }

  const amountPaise = Math.round(amountRupees * 100);

  const topUp = db.transaction(() => {
    const wallet = db.prepare(`
      SELECT id, balance_paise
      FROM wallets
      WHERE user_id = ?
    `).get(userId) as {
      id: number;
      balance_paise: number;
    } | undefined;

    if (!wallet) {
      throw new Error("Wallet not found");
    }

    db.prepare(`
      UPDATE wallets
      SET balance_paise = balance_paise + ?
      WHERE user_id = ?
    `).run(amountPaise, userId);

    db.prepare(`
      INSERT INTO wallet_transactions
      (wallet_id, amount_paise, transaction_type, description)
      VALUES (?, ?, ?, ?)
    `).run(wallet.id, amountPaise, "credit", "Mock wallet top-up");

    return getWalletBalance(userId);
  });

  return topUp();
}