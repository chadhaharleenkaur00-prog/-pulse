import db from "../database/db";

// START CALL
export function startCall(callerId: number, listenerId: number) {
  const start = db.transaction(() => {
    // Check listener
    const listener = db.prepare(`
      SELECT id, name, role
      FROM users
      WHERE id = ? AND role = 'listener'
    `).get(listenerId) as {
      id: number;
      name: string;
      role: string;
    } | undefined;

    if (!listener) {
      throw new Error("Listener not found");
    }

    // Check for an existing active call
    const existingCall = db.prepare(`
      SELECT id
      FROM calls
      WHERE caller_id = ? AND status = 'active'
    `).get(callerId);

    if (existingCall) {
      throw new Error("You already have an active call");
    }

    // Get caller wallet
    const wallet = db.prepare(`
      SELECT id, balance_paise
      FROM wallets
      WHERE user_id = ?
    `).get(callerId) as {
      id: number;
      balance_paise: number;
    } | undefined;

    if (!wallet || wallet.balance_paise < 100) {
      throw new Error("Insufficient wallet balance");
    }

    // Debit first minute
    db.prepare(`
      UPDATE wallets
      SET balance_paise = balance_paise - 100
      WHERE user_id = ?
    `).run(callerId);

    // Record transaction
    db.prepare(`
      INSERT INTO wallet_transactions (
        wallet_id,
        amount_paise,
        transaction_type,
        description
      )
      VALUES (?, ?, ?, ?)
    `).run(wallet.id, 100, "debit", "First minute call charge");

    // Create call
    const result = db.prepare(`
      INSERT INTO calls (
        caller_id,
        listener_id,
        status,
        started_at,
        billed_minutes
      )
      VALUES (?, ?, ?, ?, ?)
    `).run(
      callerId,
      listenerId,
      "active",
      new Date().toISOString(),
      1
    );

    return {
      callId: Number(result.lastInsertRowid),
      listenerName: listener.name,
      status: "active",
      balancePaise: wallet.balance_paise - 100,
      balanceRupees: (wallet.balance_paise - 100) / 100,
    };
  });

  return start();
}

// CALL HEARTBEAT
export function heartbeatCall(callId: number, callerId: number) {
  const heartbeat = db.transaction(() => {
    const call = db.prepare(`
      SELECT *
      FROM calls
      WHERE id = ? AND caller_id = ?
    `).get(callId, callerId) as {
      id: number;
      started_at: string;
      status: string;
      billed_minutes: number;
    } | undefined;

    if (!call) {
      throw new Error("Call not found");
    }

    if (call.status !== "active") {
      throw new Error("Call has already ended");
    }

    // Calculate elapsed time using server time
    const elapsedSeconds = Math.max(
      0,
      Math.floor(
        (Date.now() - new Date(call.started_at).getTime()) / 1000
      )
    );

    // Calculate required billed minutes
    const requiredMinutes = Math.max(
      1,
      Math.ceil(elapsedSeconds / 60)
    );

    const additionalMinutes = requiredMinutes - call.billed_minutes;

    const wallet = db.prepare(`
      SELECT id, balance_paise
      FROM wallets
      WHERE user_id = ?
    `).get(callerId) as {
      id: number;
      balance_paise: number;
    };

    // Check whether the caller can afford additional minutes
    if (additionalMinutes > 0) {
      const additionalCharge = additionalMinutes * 100;

      if (wallet.balance_paise < additionalCharge) {
        db.prepare(`
          UPDATE calls
          SET status = 'ended',
              ended_at = ?,
              duration_seconds = ?
          WHERE id = ?
        `).run(
          new Date().toISOString(),
          elapsedSeconds,
          callId
        );

        return {
          callId,
          status: "ended",
          reason: "Insufficient wallet balance",
          elapsedSeconds,
          balancePaise: wallet.balance_paise,
          balanceRupees: wallet.balance_paise / 100,
        };
      }

      // Debit additional minutes
      db.prepare(`
        UPDATE wallets
        SET balance_paise = balance_paise - ?
        WHERE user_id = ?
      `).run(additionalCharge, callerId);

      // Record debit transaction
      db.prepare(`
        INSERT INTO wallet_transactions (
          wallet_id,
          amount_paise,
          transaction_type,
          description
        )
        VALUES (?, ?, ?, ?)
      `).run(
        wallet.id,
        additionalCharge,
        "debit",
        "Call minute charge"
      );
    }

    // Update call details
    db.prepare(`
      UPDATE calls
      SET billed_minutes = ?,
          duration_seconds = ?
      WHERE id = ?
    `).run(requiredMinutes, elapsedSeconds, callId);

    const updatedWallet = db.prepare(`
      SELECT balance_paise
      FROM wallets
      WHERE user_id = ?
    `).get(callerId) as {
      balance_paise: number;
    };

    return {
      callId,
      status: "active",
      elapsedSeconds,
      billedMinutes: requiredMinutes,
      balancePaise: updatedWallet.balance_paise,
      balanceRupees: updatedWallet.balance_paise / 100,
    };
  });

  return heartbeat();
}

// END CALL
export function endCall(callId: number, callerId: number) {
  const end = db.transaction(() => {
    const call = db.prepare(`
      SELECT *
      FROM calls
      WHERE id = ? AND caller_id = ?
    `).get(callId, callerId) as {
      id: number;
      started_at: string;
      status: string;
    } | undefined;

    if (!call) {
      throw new Error("Call not found");
    }

    if (call.status !== "active") {
      throw new Error("Call has already ended");
    }

    const elapsedSeconds = Math.max(
      0,
      Math.floor(
        (Date.now() - new Date(call.started_at).getTime()) / 1000
      )
    );

    db.prepare(`
      UPDATE calls
      SET status = 'ended',
          ended_at = ?,
          duration_seconds = ?
      WHERE id = ?
    `).run(
      new Date().toISOString(),
      elapsedSeconds,
      callId
    );

    const wallet = db.prepare(`
      SELECT balance_paise
      FROM wallets
      WHERE user_id = ?
    `).get(callerId) as {
      balance_paise: number;
    };

    return {
      callId,
      status: "ended",
      elapsedSeconds,
      balancePaise: wallet.balance_paise,
      balanceRupees: wallet.balance_paise / 100,
    };
  });

  return end();
}

// GET CALL HISTORY
export function getCallHistory(callerId: number) {
  const calls = db.prepare(`
    SELECT
      calls.id,
      calls.status,
      calls.started_at,
      calls.ended_at,
      calls.duration_seconds,
      calls.billed_minutes,
      users.name AS listener_name
    FROM calls
    INNER JOIN users
      ON calls.listener_id = users.id
    WHERE calls.caller_id = ?
    ORDER BY calls.started_at DESC, calls.id DESC
  `).all(callerId) as {
    id: number;
    status: string;
    started_at: string;
    ended_at: string | null;
    duration_seconds: number | null;
    billed_minutes: number;
    listener_name: string;
  }[];

  return calls.map((call) => ({
    callId: call.id,
    listenerName: call.listener_name,
    status: call.status,
    startedAt: call.started_at,
    endedAt: call.ended_at,
    durationSeconds: call.duration_seconds ?? 0,
    billedMinutes: call.billed_minutes,
    amountRupees: call.billed_minutes,
  }));
}