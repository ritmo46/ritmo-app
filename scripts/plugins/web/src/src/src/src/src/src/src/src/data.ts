export const SERIES = [
  { n: 'Calentar', secs: 300, kind: 'calentar', pace: '6:10 /km' },
  ...[1, 2, 3, 4, 5, 6].flatMap((i) => [{ n: `Serie ${i} de 6`, secs: 192, kind: 'serie', pace: '3:55 /km' }, { n: `Recuperar ${i}`, secs: 90, kind: 'rec', pace: '6:00 /km' }]),
  { n: 'Enfriar', secs: 300, kind: 'enfriar', pace: '6:30 /km' },
];
