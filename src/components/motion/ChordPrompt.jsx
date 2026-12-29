import BlurText from '../react-bits/BlurText.jsx';

/** React Bits Blur Text on the short chord-name prompt. */
export function ChordPrompt({ text, className = '', style, ...props }) {
  return (
    <div className={className} style={style} {...props}>
      <BlurText
        key={text}
        text={text}
        delay={24}
        stepDuration={0.16}
        blur={8}
        trigger="load"
        animateBy="letters"
        direction="top"
        className="chord-blur-text display-font font-black leading-none tracking-tight"
      />
    </div>
  );
}
