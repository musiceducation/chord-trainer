import { useEffect, useState } from 'react';
import NumberFlow from '@number-flow/react';

export function RollingNumber({
  value,
  suffix,
  className = '',
  ...props
}) {
  const numeric = Number(value);
  const safe = Number.isFinite(numeric) ? numeric : 0;
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  if (!ready) {
    return (
      <span className={className}>
        {safe}{suffix || ''}
      </span>
    );
  }

  return (
    <NumberFlow
      value={safe}
      suffix={suffix}
      className={className}
      {...props}
    />
  );
}
