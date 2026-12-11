type CommunityPaymentOwnerAccess = {
  is_payment_owner?: boolean;
  payment_owner?: { id?: string | number } | null;
};

/** Mirrors gradpad-web `isCommunityPaymentOwner`. */
export function isCommunityPaymentOwner(
  community: CommunityPaymentOwnerAccess | Record<string, unknown> | null | undefined,
  userId?: string | number | null,
): boolean {
  if (!community || userId == null) return false;
  const detail = community as CommunityPaymentOwnerAccess;
  if (detail.is_payment_owner === true) return true;
  if (detail.payment_owner?.id != null) {
    return String(detail.payment_owner.id) === String(userId);
  }
  return false;
}