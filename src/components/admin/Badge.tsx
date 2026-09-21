const COLOR_CLASSES: Record<string, string> = {
  slate: 'bg-slate-100 text-slate-700',
  amber: 'bg-amber-100 text-amber-800',
  blue: 'bg-blue-100 text-blue-800',
  green: 'bg-green-100 text-green-800',
  red: 'bg-red-100 text-red-800',
  cyan: 'bg-taelco-cian/20 text-taelco-cian-dark',
}

export default function Badge({ color, children }: { color: string; children: React.ReactNode }) {
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${COLOR_CLASSES[color] ?? COLOR_CLASSES.slate}`}>
      {children}
    </span>
  )
}
