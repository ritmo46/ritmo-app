import React from 'react';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
export function RouteSketch({ pts, w = 300, h = 90, color, bg }: { pts: number[][]; w?: number; h?: number; color: string; bg: string }) {
  const sx = w / 120, sy = h / 90;
  const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0] * sx + ' ' + p[1] * sy).join(' ');
  return (
    <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
      <Rect width={w} height={h} fill={bg} rx="14" />
      <G opacity=".25">{[0.25, 0.5, 0.75].map((f) => <Path key={f} d={`M0 ${h * f}H${w}`} stroke="#888" strokeWidth="1" />)}</G>
      <Path d={d} stroke={color} strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Circle cx={pts[0][0] * sx} cy={pts[0][1] * sy} r="5" fill="#fff" stroke={color} strokeWidth="2" />
      <Circle cx={pts[pts.length - 1][0] * sx} cy={pts[pts.length - 1][1] * sy} r="5" fill={color} />
    </Svg>
  );
}
