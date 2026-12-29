import { Button } from '@animate-ui/react/primitives/buttons/button';

/** Animate UI press/hover motion on the existing practice action buttons. */
export function ActionButton({
  className = '',
  hoverScale = 1.02,
  tapScale = 0.96,
  type = 'button',
  ...props
}) {
  return (
    <Button
      type={type}
      hoverScale={hoverScale}
      tapScale={tapScale}
      className={className}
      {...props}
    />
  );
}
