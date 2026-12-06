export const colors = {
  background: '#F6F7F9',
  card: '#FFFFFF',
  text: '#111827',
  muted: '#6B7280',
  border: '#E5E7EB',
  empty: '#EEF0F3',
  accent: '#16A34A',
  danger: '#DC2626',
};

export const statusColors = {
  none: '#EF4444', // red: nothing done
  partial: '#FACC15', // yellow: some done
  complete: '#16A34A', // green: everything done
};

/** Red if nothing was done, yellow if some, green if everything. */
export function progressColor(fraction: number): string {
  if (fraction >= 1) return statusColors.complete;
  if (fraction > 0) return statusColors.partial;
  return statusColors.none;
}

/** Text color that stays readable on top of progressColor. */
export function progressTextColor(fraction: number): string {
  return fraction > 0 && fraction < 1 ? '#111827' : '#FFFFFF';
}
