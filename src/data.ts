export type Activity = { id: string; who: string; ini: string; when: string; title: string; km: number; pace: string; time: string; kind: 'run' | 'bike'; kudos: number };
export const FEED: Activity[] = [
  { id: '1', who: 'Lucía Martín', ini: 'LM', when: 'Hoy, 07:42', title: 'Tirada larga', km: 14.2, pace: '5:18 /km', time: '1:15:20', kind: 'run', kudos: 24 },
  { id: '2', who: 'Diego Ruiz', ini: 'DR', when: 'Ayer, 18:05', title: 'Ruta del río', km: 32.4, pace: '24,8 km/h', time: '1:18:05', kind: 'bike', kudos: 12 },
  { id: '3', who: 'Marta Gil', ini: 'MG', when: 'Ayer, 08:10', title: 'Series en pista', km: 8.1, pace: '4:48 /km', time: '38:52', kind: 'run', kudos: 31 },
];
export const MIS: Activity[] = [
  { id: 'a', who: 'Tú', ini: 'AN', when: 'Hoy, 08:30', title: 'Rodaje suave', km: 6.4, pace: '5:35 /km', time: '35:44', kind: 'run', kudos: 9 },
  { id: 'b', who: 'Tú', ini: 'AN', when: 'Mié, 19:00', title: 'Series 6x800', km: 9.2, pace: '5:01 /km', time: '46:12', kind: 'run', kudos: 14 },
  { id: 'c', who: 'Tú', ini: 'AN', when: 'Dom, 09:15', title: 'Tirada larga', km: 16.8, pace: '5:28 /km', time: '1:31:56', kind: 'run', kudos: 22 },
  { id: 'd', who: 'Tú', ini: 'AN', when: 'Sáb, 10:00', title: 'Paseo en bici', km: 28.0, pace: '23,1 km/h', time: '1:12:44', kind: 'bike', kudos: 6 },
  { id: 'e', who: 'Tú', ini: 'AN', when: 'Jue, 07:20', title: 'Cuestas', km: 7.7, pace: '5:20 /km', time: '41:07', kind: 'run', kudos: 11 },
];
export const RETOS = [
  { id: 'r1', t: '100 km en diciembre', done: 74, goal: 100, unit: 'km', days: '5 días' },
  { id: 'r2', t: '12 salidas este mes', done: 9, goal: 12, unit: 'salidas', days: '5 días' },
  { id: 'r3', t: 'Desnivel 1.000 m', done: 640, goal: 1000, unit: 'm', days: '5 días' },
];
export const RANKING = [['Lucía M.', 112], ['Marta G.', 98], ['Tú', 74], ['Diego R.', 61], ['Sara P.', 40]] as [string, number][];
export const RUTAS = [
  { id: 'p1', n: 'Parque Central · 5 km', d: '5,0 km', e: '+32 m', tag: 'Cercana', pts: [[0,70],[30,40],[60,55],[90,20],[120,35]] },
  { id: 'p2', n: 'Ribera del río · 10 km', d: '10,2 km', e: '+58 m', tag: 'Popular', pts: [[0,60],[25,65],[55,30],[85,45],[120,15]] },
  { id: 'p3', n: 'Sierra · cuestas', d: '12,4 km', e: '+310 m', tag: 'Desnivel', pts: [[0,75],[30,60],[50,65],[80,25],[120,10]] },
];
export const ZAPAS0 = [
  { id: 'z1', n: 'Nike Pegasus 41', km: 412, life: 700, surface: 'Asfalto', def: true },
  { id: 'z2', n: 'Hoka Speedgoat', km: 188, life: 700, surface: 'Tierra', def: false },
];
export const SEMANA = [4, 0, 8, 0, 6, 10, 0];

export const PERIODOS = {
  Semana: { head: 'Esta semana', km: '28,9 km', delta: '+8 % vs. anterior', n: '5 salidas', bars: [['L', 4.2], ['M', 0], ['X', 8.1], ['J', 0], ['V', 6.4], ['S', 10.2], ['D', 0]] as [string, number][], cur: 5 },
  Mes: { head: 'Diciembre, hasta hoy', km: '84,6 km', delta: '+12 % vs. noviembre', n: '11 salidas', bars: [['1–6', 31.2], ['7–13', 28.8], ['14–20', 24.6], ['21–27', 0]] as [string, number][], cur: 2 },
  Año: { head: '2026, hasta hoy', km: '1.021 km', delta: '+18 % vs. 2025', n: '128 salidas', bars: [['E', 62], ['F', 70], ['M', 88], ['A', 95], ['M', 101], ['J', 96], ['J', 84], ['A', 79], ['S', 92], ['O', 98], ['N', 72], ['D', 84]] as [string, number][], cur: 11 },
};
export const RECORDS = [['5 km', '26:34', 'Hoy'], ['10 km', '55:12', '14 nov'], ['21,1 km', '1:58:40', '2 nov']];
export const RECIENTES = [
  { id: 'h1', t: 'Carrera matinal', d: 'Hoy · 9,62 km · 5:25 /km', km: 9.62, pace: '5:25 /km', time: '52:09', when: 'Hoy, 07:42' },
  { id: 'h2', t: 'Series en pista', d: 'Mié 16 dic · 8,70 km · 5:12 /km', km: 8.7, pace: '5:12 /km', time: '45:19', when: 'Mié 16 dic' },
  { id: 'h3', t: 'Rodaje suave', d: 'Lun 14 dic · 6,30 km · 5:48 /km', km: 6.3, pace: '5:48 /km', time: '36:34', when: 'Lun 14 dic' },
];
export const RUTAS2 = [
  { id: 'r1', n: 'Ruta del Río', d: '9,2 km · +35 m · asfalto', mb: 18, tab: 'Guardadas' },
  { id: 'r2', n: 'Vuelta al Parque', d: '5,4 km · +12 m · tierra', mb: 11, tab: 'Guardadas' },
  { id: 'r3', n: 'Cuesta del Mirador', d: '3,1 km · +96 m · mixto', mb: 7, tab: 'Guardadas' },
  { id: 'r4', n: 'Circuito del Puente', d: '12,8 km · +58 m · asfalto', mb: 24, tab: 'Guardadas' },
  { id: 'r5', n: 'Sendero de la Dehesa', d: '7,9 km · +64 m · tierra', mb: 14, tab: 'Cerca de ti' },
  { id: 'r6', n: 'Anillo Olímpico', d: '10,0 km · +20 m · asfalto', mb: 20, tab: 'Cerca de ti' },
];
export const CLUBES = [
  { n: 'Corredores del Río', ini: 'CR', info: '248 miembros · 3 retos activos' },
  { n: 'Madrugadores 6:00', ini: 'M6', info: '92 miembros · 1 reto activo' },
  { n: 'Trail Madrid', ini: 'TM', info: '640 miembros · 5 retos activos' },
  { n: 'Running Oficina', ini: 'RO', info: '58 miembros · 2 retos activos' },
  { n: 'Ciclistas del Sur', ini: 'CS', info: '310 miembros · 1 reto activo' },
  { n: 'Maratón 2027', ini: 'M2', info: '1.120 miembros · 4 retos activos' },
];
export const PARCIALES = [[1, '5:41', 54], [2, '5:35', 62], [3, '5:30', 68], [4, '5:28', 72], [5, '5:24', 78], [6, '5:20', 82], [7, '5:16', 88], [8, '5:10', 94], [9, '5:08', 96], [0.62, '5:02', 100]] as [number, string, number][];
export const RANK_AMIGOS = [['Lucía Martín', 'LM', '5 salidas', '38,4 km'], ['Diego Ruiz', 'DR', '4 salidas', '31,0 km'], ['Tú', 'TÚ', '3 salidas', '24,6 km'], ['Marta Pérez', 'MP', '4 salidas', '22,1 km'], ['Javi Soto', 'JS', '2 salidas', '19,8 km']];
export const RANK_CLUB = [['Elena Soto', 'ES', '6 salidas', '52,3 km'], ['Marcos Vidal', 'MV', '5 salidas', '47,0 km'], ['Carla Ríos', 'CR', '5 salidas', '40,2 km'], ['Tú', 'TÚ', '3 salidas', '24,6 km'], ['Iván Gil', 'IG', '3 salidas', '21,9 km']];
export const MISRETOS = [
  { id: 'a', t: '100 km en diciembre', d: 'Suma 100 km a lo largo del mes', done: 84.6, goal: 100, u: 'km', st: 'En curso' },
  { id: 'b', t: 'Racha semanal', d: 'Corre 3 veces por semana', done: 3, goal: 4, u: 'semanas', st: 'En curso' },
  { id: 'c', t: '5 km bajo 27:00', d: 'Mejora tu marca en 5 km', done: 1, goal: 1, u: '', st: 'Completado' },
  { id: 'd', t: 'Desnivel de montaña', d: '+1.000 m acumulados', done: 640, goal: 1000, u: 'm', st: 'En curso' },
  { id: 'e', t: 'Madrugador', d: '5 salidas antes de las 8:00', done: 5, goal: 5, u: '', st: 'Completado' },
  { id: 'f', t: 'Tirada larga', d: 'Una salida de 20 km', done: 16.8, goal: 20, u: 'km', st: 'En curso' },
  { id: 'g', t: 'Explorador', d: 'Corre 3 rutas nuevas', done: 3, goal: 3, u: '', st: 'Completado' },
  { id: 'h', t: 'Cuestas', d: '10 repeticiones en cuesta', done: 6, goal: 10, u: '', st: 'En curso' },
];
export const SEGMENTO = [[1, 'MV', 'Marcos Vidal', '2:18'], [2, 'ES', 'Elena Soto', '2:24'], [3, 'LM', 'Lucía Martín', '2:29'], [13, 'PO', 'Pablo Ortega', '2:39'], [14, 'TÚ', 'Tú', '2:41'], [15, 'DR', 'Diego Ruiz', '2:42']] as [number, string, string, string][];
export const DEVICES = [['Apple Watch Series 9', 'Sincronizado hace 2 min · batería 84 %'], ['Polar H10', 'Banda de pecho · batería 92 %']];
export const DEVICES_ADD = [['Garmin', 'Relojes Forerunner, Fenix y más'], ['Coros', 'Relojes Pace y Apex'], ['Suunto', 'Relojes Race y Vertical'], ['Fitbit', 'Relojes y pulseras'], ['Banda Bluetooth', 'Cualquier pulsómetro compatible']];
export const SERIES = [
  { n: 'Calentar', secs: 300, kind: 'calentar', pace: '6:10 /km' },
  ...[1, 2, 3, 4, 5, 6].flatMap((i) => [{ n: `Serie ${i} de 6`, secs: 192, kind: 'serie', pace: '3:55 /km' }, { n: `Recuperar ${i}`, secs: 90, kind: 'rec', pace: '6:00 /km' }]),
  { n: 'Enfriar', secs: 300, kind: 'enfriar', pace: '6:30 /km' },
];
export const PLAN_DIAS = [['L', 'Rodaje', '8k', 'ok'], ['M', 'Progresivo', '9k', 'hoy'], ['X', 'Libre', '', ''], ['J', 'Series', '6×', ''], ['V', 'Libre', '', ''], ['S', 'Larga', '16k', ''], ['D', 'Suave', '5k', '']];
export const CARGA = { forma: [52, 54, 53, 57, 56, 59, 58, 60, 59, 62], fatiga: [60, 63, 58, 64, 57, 66, 61, 68, 65, 71] };
