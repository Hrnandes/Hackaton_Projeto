export function statusTone(status?: string) {
  if (!status) return 'neutral';
  if (['ACTIVE', 'DELIVERED', 'PAID', 'FINISHED', 'OPEN', 'VALIDATED'].includes(status))
    return 'green';
  if (['SENT', 'APPROVED', 'SEPARATING', 'WAITING_AGENT', 'PENDING'].includes(status))
    return 'amber';
  if (['CANCELLED', 'INACTIVE', 'OVERDUE', 'LOST', 'INVALID'].includes(status)) return 'red';
  return 'blue';
}
