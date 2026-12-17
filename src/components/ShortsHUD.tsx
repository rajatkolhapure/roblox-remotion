import React from 'react';
import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';

export type CaptionStyle = 'classic_pop' | 'bold_yellow' | 'crimson_punch' | 'minimal_clean';

export interface CaptionCue {
  text: string;
  startFrame: number;
  endFrame: number;
  highlight?: boolean;
}

const getCaptionTypography = (
  style: CaptionStyle,
  highlight: boolean | undefined,
): React.CSSProperties => {
  switch (style) {
    case 'bold_yellow':
      return {
        fontFamily: '"Inter", "Segoe UI", "Arial Black", sans-serif',
        fontSize: highlight ? 90 : 80,
        fontWeight: 900,
        lineHeight: 1.05,
        textAlign: 'center',
        textTransform: 'uppercase',
        letterSpacing: '-0.02em',
        color: highlight ? '#FF5E3A' : '#FFE135',
        WebkitTextStroke: '16px #000000',
        paintOrder: 'stroke fill',
        textShadow: '0 10px 26px rgba(0, 0, 0, 0.9)',
        userSelect: 'none',
      };
    case 'crimson_punch':
      return {
        fontFamily: '"Inter", "Segoe UI", "Arial Black", sans-serif',
        fontSize: highlight ? 88 : 76,
        fontWeight: 900,
        lineHeight: 1.06,
        textAlign: 'center',
        letterSpacing: '-0.01em',
        color: highlight ? '#FEF08A' : '#FFFFFF',
        WebkitTextStroke: '15px #991B1B',
        paintOrder: 'stroke fill',
        textShadow: '0 8px 22px rgba(0, 0, 0, 0.85)',
        userSelect: 'none',
      };
    case 'minimal_clean':
      return {
        fontFamily: '"Inter", "Segoe UI", sans-serif',
        fontSize: highlight ? 80 : 70,
        fontWeight: 800,
        lineHeight: 1.12,
        textAlign: 'center',
        letterSpacing: '0.01em',
        color: highlight ? '#FDE047' : '#F8FAFC',
        WebkitTextStroke: '9px rgba(15, 23, 42, 0.92)',
        paintOrder: 'stroke fill',
        textShadow: '0 4px 16px rgba(0, 0, 0, 0.75)',
        userSelect: 'none',
      };
    case 'classic_pop':
    default:
      return {
        fontFamily: '"Inter", "Segoe UI", "Arial Black", sans-serif',
        fontSize: highlight ? 88 : 76,
        fontWeight: 900,
        lineHeight: 1.08,
        textAlign: 'center',
        letterSpacing: '-0.01em',
        color: highlight ? '#FFE135' : '#FFFFFF',
        WebkitTextStroke: '15px #000000',
        paintOrder: 'stroke fill',
        textShadow: '0 8px 24px rgba(0, 0, 0, 0.85)',
        userSelect: 'none',
      };
  }
};

export const ShortsHUD: React.FC<{
  captions: CaptionCue[];
  captionStyle?: CaptionStyle;
}> = ({captions, captionStyle = 'classic_pop'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const active = captions.find((c) => frame >= c.startFrame && frame <= c.endFrame);
  if (!active) {
    return null;
  }

  const localFrame = Math.max(0, frame - active.startFrame);
  const pop = spring({
    frame: localFrame,
    fps,
    config:
      captionStyle === 'minimal_clean'
        ? {damping: 18, stiffness: 220, mass: 0.5}
        : {damping: 14, stiffness: 280, mass: 0.45},
    from: captionStyle === 'minimal_clean' ? 0.94 : 0.86,
    to: 1.0,
  });

  const textStyle = getCaptionTypography(captionStyle, active.highlight);

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          top: '68%',
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '0 48px',
          transform: `scale(${pop})`,
        }}
      >
        <span style={textStyle}>{active.text}</span>
      </div>
    </AbsoluteFill>
  );
};
