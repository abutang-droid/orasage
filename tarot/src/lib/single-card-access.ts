import { verifyPaidTarotOrder } from '@/lib/three-card-access';
import { consumeTempleFreeReport } from '@/lib/single-card-quota';

export type SingleCardPaidTier = 'report' | 'bundle' | 'temple_free';

export async function isSingleCardOrderUsed(orderNo: string): Promise<boolean> {
  const { prisma } = await import('@/lib/prisma');
  const row = await prisma.meritLog.findUnique({
    where: { idempotencyKey: `single_card:paid:${orderNo}` },
  });
  return !!row;
}

export async function markSingleCardOrderUsed(orderNo: string, userId: string, tier: SingleCardPaidTier) {
  const { prisma } = await import('@/lib/prisma');
  const idempotencyKey = tier === 'temple_free'
    ? `single_card:temple_free:${orderNo}`
    : `single_card:paid:${orderNo}`;
  const dup = await prisma.meritLog.findUnique({ where: { idempotencyKey } });
  if (dup) return;
  await prisma.meritLog.create({
    data: {
      userId,
      path: 'offer',
      amount: 0,
      reason: `single_card_${tier}`,
      idempotencyKey,
    },
  });
}

export type SingleCardReportAccess = { ok: true; tier: SingleCardPaidTier; orderNo: string };

export async function resolveSingleCardReportAccess(
  userId: string,
  orderNo?: string | null,
  opts?: { useTempleFree?: boolean },
): Promise<SingleCardReportAccess> {
  void userId;
  void opts;
  return { ok: true, tier: 'report', orderNo: orderNo?.trim() || 'free' };
}
