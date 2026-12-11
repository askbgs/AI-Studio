import { prisma } from "@/lib/prisma";

export class InsufficientCreditsError extends Error {
  constructor(required: number, available: number) {
    super(`Insufficient credits. Required: ${required}, available: ${available}.`);
    this.name = "InsufficientCreditsError";
  }
}

export async function ensureUserWallet(userId: string) {
  let wallet = await prisma.creditWallet.findUnique({ where: { userId } });
  if (!wallet) {
    wallet = await prisma.creditWallet.create({
      data: {
        userId,
        balance: 100,
        lifetimeEarned: 100,
      },
    });
    await prisma.creditTransaction.create({
      data: {
        walletId: wallet.id,
        userId,
        amount: 100,
        balanceAfter: 100,
        type: "INITIAL_GRANT",
        description: "Welcome bonus credits",
      },
    });
  }
  return wallet;
}

export async function getUserCreditBalance(userId: string): Promise<{
  balance: number;
  reserved: number;
  lifetimeEarned: number;
  lifetimeSpent: number;
}> {
  const wallet = await ensureUserWallet(userId);
  return {
    balance: wallet.balance,
    reserved: wallet.reserved,
    lifetimeEarned: wallet.lifetimeEarned,
    lifetimeSpent: wallet.lifetimeSpent,
  };
}

/**
 * Atomically reserves credits before dispatching a job to an AI provider.
 * Throws InsufficientCreditsError if the user's available balance is too low.
 */
export async function reserveCredits(
  userId: string,
  amount: number,
  description: string,
  referenceId?: string
): Promise<{ walletId: string; balanceAfter: number }> {
  if (amount <= 0) {
    const wallet = await ensureUserWallet(userId);
    return { walletId: wallet.id, balanceAfter: wallet.balance };
  }

  return prisma.$transaction(async (tx) => {
    let wallet = await tx.creditWallet.findUnique({ where: { userId } });
    if (!wallet) {
      wallet = await tx.creditWallet.create({
        data: { userId, balance: 100, lifetimeEarned: 100 },
      });
    }

    const updated = await tx.creditWallet.updateMany({
      where: {
        id: wallet.id,
        balance: { gte: amount },
      },
      data: {
        balance: { decrement: amount },
        reserved: { increment: amount },
      },
    });

    if (updated.count === 0) {
      throw new InsufficientCreditsError(amount, wallet.balance);
    }

    const refreshed = await tx.creditWallet.findUniqueOrThrow({
      where: { id: wallet.id },
    });

    await tx.creditTransaction.create({
      data: {
        walletId: wallet.id,
        userId,
        amount: -amount,
        balanceAfter: refreshed.balance,
        type: "RESERVATION",
        description,
        referenceId,
      },
    });

    return { walletId: wallet.id, balanceAfter: refreshed.balance };
  });
}

/**
 * Settles a reservation once the AI provider accepts & completes the job.
 */
export async function settleReservedCredits(
  userId: string,
  reservedAmount: number,
  actualCharge: number,
  description: string,
  referenceId?: string
): Promise<void> {
  if (reservedAmount <= 0 && actualCharge <= 0) return;

  await prisma.$transaction(async (tx) => {
    const wallet = await tx.creditWallet.findUniqueOrThrow({ where: { userId } });
    const releaseFromReserved = Math.min(wallet.reserved, reservedAmount);
    const refundDiff = Math.max(0, releaseFromReserved - actualCharge);

    const updated = await tx.creditWallet.update({
      where: { id: wallet.id },
      data: {
        reserved: { decrement: releaseFromReserved },
        balance: { increment: refundDiff },
        lifetimeSpent: { increment: actualCharge },
      },
    });

    await tx.creditTransaction.create({
      data: {
        walletId: wallet.id,
        userId,
        amount: -actualCharge,
        balanceAfter: updated.balance,
        type: "CHARGE",
        description,
        referenceId,
      },
    });
  });
}

/**
 * Refunds reserved credits when a provider rejects the request or fails.
 */
export async function refundReservedCredits(
  userId: string,
  reservedAmount: number,
  description: string,
  referenceId?: string
): Promise<void> {
  if (reservedAmount <= 0) return;

  await prisma.$transaction(async (tx) => {
    const wallet = await tx.creditWallet.findUniqueOrThrow({ where: { userId } });
    const release = Math.min(wallet.reserved, reservedAmount);

    const updated = await tx.creditWallet.update({
      where: { id: wallet.id },
      data: {
        reserved: { decrement: release },
        balance: { increment: release },
      },
    });

    await tx.creditTransaction.create({
      data: {
        walletId: wallet.id,
        userId,
        amount: release,
        balanceAfter: updated.balance,
        type: "REFUND",
        description,
        referenceId,
      },
    });
  });
}

export async function adminAdjustCredits(
  adminId: string,
  targetUserId: string,
  delta: number,
  reason: string
): Promise<number> {
  return prisma.$transaction(async (tx) => {
    let wallet = await tx.creditWallet.findUnique({ where: { userId: targetUserId } });
    if (!wallet) {
      wallet = await tx.creditWallet.create({
        data: { userId: targetUserId, balance: 0, lifetimeEarned: 0 },
      });
    }

    const newBalance = Math.max(0, wallet.balance + delta);
    const actualDelta = newBalance - wallet.balance;

    const updated = await tx.creditWallet.update({
      where: { id: wallet.id },
      data: {
        balance: newBalance,
        lifetimeEarned: actualDelta > 0 ? { increment: actualDelta } : undefined,
      },
    });

    await tx.creditTransaction.create({
      data: {
        walletId: wallet.id,
        userId: targetUserId,
        amount: actualDelta,
        balanceAfter: updated.balance,
        type: "ADMIN_ADJUSTMENT",
        description: reason,
        referenceId: adminId,
      },
    });

    await tx.auditLog.create({
      data: {
        actorId: adminId,
        action: "ADMIN_CREDIT_ADJUSTMENT",
        target: targetUserId,
        details: { delta: actualDelta, reason, balanceAfter: updated.balance },
      },
    });

    return updated.balance;
  });
}
