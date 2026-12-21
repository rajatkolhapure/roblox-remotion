import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import {
  createCounterBadgeCanvas,
  resolveCounterText,
  type CounterFormat,
} from './ArmCounter';

export interface FloatingHeadNumberProps {
  value?: string | number;
  label?: string;
  position: [number, number, number];
  color?: string;
  backgroundColor?: string;
  scale?: number;
  startValue?: number;
  endValue?: number;
  startFrame?: number;
  endFrame?: number;
  format?: CounterFormat;
}

/**
 * Sleek 3D floating counter badge rendered above a character's head
 * with a dark translucent rounded background, glowing colored border,
 * optional uppercase label (e.g. "STEPS", "TIME", "WATCHING"), and
 * optional frame-synced countdown/count-up animation.
 */
export const FloatingHeadNumber: React.FC<FloatingHeadNumberProps> = ({
  value,
  label,
  position,
  color = '#facc15',
  backgroundColor = '#090b10',
  scale = 1,
  startValue,
  endValue,
  startFrame,
  endFrame,
  format = 'raw',
}) => {
  const frame = useCurrentFrame();
  const text = resolveCounterText(
    {value, startValue, endValue, startFrame, endFrame, format},
    frame,
  );

  const texture = useMemo(() => {
    return createCounterBadgeCanvas(text, {
      color,
      label,
      backgroundColor,
      variant: 'pill',
    }).texture;
  }, [text, color, label, backgroundColor]);

  if (!text) return null;

  return (
    <sprite
      position={position}
      scale={[1.82 * scale, 0.68 * scale, 1]}
    >
      <spriteMaterial
        map={texture}
        transparent
        depthWrite={false}
        toneMapped={false}
      />
    </sprite>
  );
};
