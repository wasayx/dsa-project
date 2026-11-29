import { cn } from '../../utils/constants.js';

export function Card({ className = '', children, ...props }) {
  return <div className={cn('rounded-xl border border-slate-200 bg-white shadow-[var(--shadow-card)]', className)} {...props}>{children}</div>;
}
export function CardHeader({ className = '', children, ...props }) {
  return <div className={cn('px-5 py-4 border-b border-slate-100', className)} {...props}>{children}</div>;
}
export function CardTitle({ className = '', children, ...props }) {
  return <h3 className={cn('text-base font-semibold text-slate-900', className)} {...props}>{children}</h3>;
}
export function CardContent({ className = '', children, ...props }) {
  return <div className={cn('p-5', className)} {...props}>{children}</div>;
}
