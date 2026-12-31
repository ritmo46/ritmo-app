import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';

const P: Record<string, string> = {
  home: 'M4 11.5 12 4l8 7.5V20a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z',
  chart: 'M5 20V10M12 20V4M19 20v-7',
  back: 'M15 6l-6 6 6 6',
  bell: 'M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4',
  heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
  run: 'M8 21l3-6 3 2v4M11 15l-1-5 4-2 2 4h3M10 10l-3 2',
  bike: 'M12 17l-3-6h6l3 6M9 11l-1-3h3',
  user: 'M4 20c0-4 4-6 8-6s8 2 8 6',
  routes: 'M8 18h6a3.5 3.5 0 0 0 0-7h-4a3.5 3.5 0 0 1 0-7h6',
  music: 'M9 18V6l10-2v12',
  chevron: 'M9 6l6 6-6 6',
  gear: 'M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  mic: 'M5 11a7 7 0 0 0 14 0M12 18v3',
  flag: 'M6 21V4M6 5h12l-3 4 3 4H6',
  send: 'M3 11.500L21 3l-8.500 18-2.500-7.500z',
  camera: 'M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z',
  sun: 'M12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300l1.800 1.800M16.900 16.900l1.800 1.800M5.300 18.700l1.800-1.800M16.900 7.100l1.800-1.800',
};
export type IconName = keyof typeof P | 'record';
export function Icon({ name, size = 24, color = '#fff', sw = 1.8, fill }: { name: IconName; size?: number; color?: string; sw?: number; fill?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
      {name === 'record' ? <><Circle cx="12" cy="12" r="8" stroke={color} strokeWidth={2} /><Circle cx="12" cy="12" r="3.5" fill={color} stroke="none" /></> : null}
      {name === 'routes' ? <><Circle cx="6" cy="18" r="2" /><Circle cx="18" cy="6" r="2" /></> : null}
      {name === 'user' ? <Circle cx="12" cy="8" r="4" /> : null}
      {name === 'sun' ? <Circle cx="12" cy="12" r="4" /> : null}
      {name === 'camera' ? <Circle cx="12" cy="13.500" r="3.500" /> : null}
      {name === 'gear' ? <Circle cx="12" cy="12" r="3" /> : null}
      {name === 'run' ? <Circle cx="14" cy="4.5" r="2" /> : null}
      {name === 'bike' ? <><Circle cx="6" cy="17" r="3.5" /><Circle cx="18" cy="17" r="3.5" /></> : null}
      {name === 'music' ? <><Circle cx="7" cy="18" r="2" /><Circle cx="17" cy="16" r="2" /></> : null}
      {name === 'mic' ? <Path d="M9 3h6v8a3 3 0 0 1-6 0z" /> : null}
      {name !== 'record' ? <Path d={P[name as string]} fill={name === 'heart' ? (fill ?? 'none') : 'none'} /> : null}
    </Svg>
  );
}
