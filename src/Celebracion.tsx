// Celebración al terminar una actividad: felicitación, tu personaje saltando y confeti.
import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Dimensions, Easing, Modal, Pressable, Text, View } from 'react-native';
import * as Speech from 'expo-speech';
import { Bike, Moto, Runner } from './Avatar';
import { useApp } from './theme';
import { Btn, H, Txt } from './ui';

const COLORS = ['#E5192B', '#FFD23F', '#2DD4BF', '#60A5FA', '#A78BFA', '#FB923C', '#F472B6', '#FFFFFF'];
function Piece({ i, W, H: HH }: { i: number; W: number; H: number }) {
  const v = useRef(new Animated.Value(0)).current;
  const cfg = useMemo(() => ({ x: Math.random() * W, dx: (Math.random() - 0.5) * 120, delay: Math.random() * 900, dur: 2600 + Math.random() * 1800, w: 6 + Math.random() * 7, h: 10 + Math.random() * 8, rot: (Math.random() < 0.5 ? -1 : 1) * (360 + Math.random() * 720), c: COLORS[i % COLORS.length], round: i % 4 === 0 }), []);
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: cfg.dur, delay: cfg.delay, easing: Easing.in(Easing.quad), useNativeDriver: true }).start(); }, []);
  return <Animated.View pointerEvents="none" style={{ position: 'absolute', top: -20, left: cfg.x, width: cfg.w, height: cfg.h, borderRadius: cfg.round ? cfg.w : 2, backgroundColor: cfg.c, opacity: v.interpolate({ inputRange: [0, 0.1, 0.85, 1], outputRange: [0, 1, 1, 0] }), transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, HH + 40] }) }, { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, cfg.dx] }) }, { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', cfg.rot + 'deg'] }) }] }} />;
}

export function Confetti({ W, H: HH, count = 60 }: { W: number; H: number; count?: number }) {
  return <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: W, height: HH, overflow: 'hidden' }}>{Array.from({ length: count }, (_, i) => <Piece key={i} i={i} W={W} H={HH} />)}</View>;
}

export function Celebracion({ visible, onClose, kind, km, speak = true }: { visible: boolean; onClose: () => void; kind: 'run' | 'bike' | 'moto'; km: number | string; speak?: boolean }) {
  const { t, s } = useApp();
  const { width: W, height: HH } = Dimensions.get('window');
  const jump = useRef(new Animated.Value(0)).current;
  const pop = useRef(new Animated.Value(0)).current;
  const name = (s.fullName || s.name || '').split(' ')[0];
  const kmTxt = String(km).replace('.', ',');
  useEffect(() => {
    if (!visible) return;
    Animated.spring(pop, { toValue: 1, friction: 5, useNativeDriver: true }).start();
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(jump, { toValue: -34, duration: 320, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(jump, { toValue: 0, duration: 320, easing: Easing.in(Easing.quad), useNativeDriver: true }),
    ]));
    loop.start();
    if (speak && s.voice) { try { Speech.speak(`¡Enhorabuena${name ? ', ' + name : ''}! Has completado ${kmTxt} kilómetros.`, { language: 'es-ES', pitch: s.gender === 'f' ? 1.15 : 0.75 }); } catch {} }
    return () => loop.stop();
  }, [visible]);
  if (!visible) return null;
  const size = 150;
  const who = kind === 'moto' ? <Moto size={size} skin={s.skin} shirt={s.shirt} bike={s.motoColor} helmet={s.helmet} /> : kind === 'bike' ? <Bike size={size} skin={s.skin} cap={s.cap} shirt={s.shirt} /> : <Runner size={size} skin={s.skin} cap={s.cap} shirt={s.shirt} />;
  const frase = kind === 'run' ? 'Has terminado tu carrera' : kind === 'bike' ? 'Has terminado tu salida en bici' : 'Has terminado tu salida en moto';
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.72)', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        {Array.from({ length: 70 }, (_, i) => <Piece key={i} i={i} W={W} H={HH} />)}
        <Animated.View style={{ width: '100%', maxWidth: 380, borderRadius: 28, backgroundColor: t.card, borderWidth: 1, borderColor: t.border, padding: 24, alignItems: 'center', gap: 10, transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) }] }}>
          <Animated.View style={{ transform: [{ translateY: jump }] }}>{who}</Animated.View>
          <View style={{ width: 90, height: 8, borderRadius: 4, backgroundColor: 'rgba(0,0,0,0.25)', marginTop: -4 }} />
          <Text style={{ color: t.text, fontSize: 28, textAlign: 'center', ...H }}>🎉 ¡Enhorabuena{name ? ', ' + name : ''}!</Text>
          <Txt muted size={15} style={{ textAlign: 'center' }}>{frase} y has sumado {kmTxt} km. ¡Sigue así!</Txt>
          <View style={{ alignSelf: 'stretch', marginTop: 6 }}><Btn label="Ver mi resumen" onPress={onClose} /></View>
        </Animated.View>
      </View>
    </Modal>
  );
}
