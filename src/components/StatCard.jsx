import { RollingNumber } from './motion/RollingNumber.jsx';

export function StatCard({ icon, label, value, suffix }) {
  const numeric = typeof value === 'number' ? value : Number(String(value).replace('%', ''));
  const resolvedSuffix = suffix ?? (typeof value === 'string' && value.endsWith('%') ? '%' : undefined);
  return (
    <div className="p-3 rounded-2xl panel-soft">
      <div className="flex items-center gap-1.5 mb-1.5">
        {icon}
        <span className="ui-kicker">{label}</span>
      </div>
      <div className="display-font text-3xl font-black tabular-nums text-slate-100">
        {Number.isFinite(numeric) ? (
          <RollingNumber value={numeric} suffix={resolvedSuffix} />
        ) : value}
      </div>
    </div>
  );
}
