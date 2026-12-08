// Dark theme.
export const colors = {
  background: '#0B0F14',
  card: '#151A21',
  text: '#F3F4F6',
  muted: '#9CA3AF',
  border: '#262D36',
  empty: '#232A33', // days before tracking started, and today before anything is checked
  faint: '#4B5563', // future days on the calendar
  accent: '#16A34A',
  accentSoft: '#0F2A1A', // background of a checked goal
  danger: '#F87171',
  onAccent: '#FFFFFF', // text on accent-colored buttons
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
