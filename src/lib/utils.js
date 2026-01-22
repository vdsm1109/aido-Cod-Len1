import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
	return twMerge(clsx(inputs));
}

export const LOT_COLORS = [
  'bg-emerald-500',  // Green
  'bg-blue-600',     // Strong Blue
  'bg-amber-500',    // Amber
  'bg-rose-500',     // Pink/Red
  'bg-violet-600',   // Purple
  'bg-cyan-500',     // Cyan
  'bg-indigo-500',   // Indigo
  'bg-lime-500',     // Lime
  'bg-orange-600',   // Orange
  'bg-fuchsia-500',  // Fuchsia
  'bg-teal-500',     // Teal
  'bg-red-600'       // Red
];

export const getLotColor = (lotName) => {
  if (!lotName) return 'bg-slate-300';
  let hash = 0;
  for (let i = 0; i < lotName.length; i++) {
    hash = lotName.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % LOT_COLORS.length;
  return LOT_COLORS[index];
};