import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import LiquidGlass from 'liquid-glass-react';

/**
 * In-flow wrapper around Liquid Glass React.
 * The library centers itself with a -50% translate, so the host height
 * follows the single in-glass copy of the panel.
 */
export function GlassSurface({
  children,
  className = '',
  cornerRadius = 16,
  padding = '0px',
  displacementScale = 28,
  blurAmount = 0.1,
  saturation = 125,
  aberrationIntensity = 0.8,
  elasticity = 0.06,
  style,
}) {
  const hostRef = useRef(null);
  const contentRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [height, setHeight] = useState(null);

  useEffect(() => {
    setReady(true);
  }, []);

  useLayoutEffect(() => {
    if (!ready || !contentRef.current) return undefined;
    const node = contentRef.current;
    const update = () => {
      const next = Math.ceil(node.getBoundingClientRect().height);
      setHeight((prev) => (prev === next ? prev : next));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, [ready]);

  if (!ready) {
    return (
      <div className={className} style={style}>
        {children}
      </div>
    );
  }

  return (
    <div
      ref={hostRef}
      className={`chord-glass-host relative ${className}`}
      style={{ ...style, height: height ?? undefined }}
    >
      <LiquidGlass
        className="chord-liquid-glass"
        cornerRadius={cornerRadius}
        padding={padding}
        displacementScale={displacementScale}
        blurAmount={blurAmount}
        saturation={saturation}
        aberrationIntensity={aberrationIntensity}
        elasticity={elasticity}
        mouseContainer={hostRef}
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          width: '100%',
          height: height ? `${height}px` : 'auto',
        }}
      >
        <div ref={contentRef} className="w-full">
          {children}
        </div>
      </LiquidGlass>
    </div>
  );
}
