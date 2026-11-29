import { cn } from '../../utils/constants.js';

const tones = {
  blue: 'bg-blue-50 text-blue-700 border-blue-200',
  green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  red: 'bg-red-50 text-red-700 border-red-200',
  amber: 'bg-amber-50 text-amber-700 border-amber-200',
  slate: 'bg-slate-100 text-slate-700 border-slate-200',
  purple: 'bg-violet-50 text-violet-700 border-violet-200',
};

export default function Badge({ tone = 'slate', className = '', children }) {
  return <span className={cn('inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium', tones[tone] || tones.slate, className)}>{children}</span>;
}

export function statusTone(status) {
  const s = String(status || '').toLowerCase();
  if (['delivered', 'completed', 'paid', 'active', 'in stock'].includes(s)) return 'green';
  if (['pending', 'processing', 'low stock', 'partial'].includes(s)) return 'amber';
  if (['cancelled', 'returned', 'out of stock', 'inactive', 'unpaid', 'overdue'].includes(s)) return 'red';
  if (['shipped'].includes(s)) return 'blue';
  return 'slate';
}
