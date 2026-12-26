export const clamp = (n, min = 0, max = 1) => Math.min(max, Math.max(min, n));
// Roof → step over chimney rim → climb down the shaft → land in living room.
export function descentPose(progress) {
  const keys = [
    { at: 0, santa: [-0.4, -2.805, 0.2], camera: [2, 0, 11], look: [0, -3, 0], tilt: 0, turn: 0.35, climb: 0 },
    { at: .14, santa: [0.65, -2.15, 0.15], camera: [3, -.3, 7.2], look: [0.8, -2.2, 0], tilt: -.12, turn: 0.55, climb: 0.8 },
    { at: .3, santa: [1, -3.3, 0], camera: [2, -.9, 4.8], look: [1, -3.1, 0], tilt: -.24, turn: 0.85, climb: 1.8 },
    { at: .75, santa: [1, -19.8, 0], camera: [1, -16.5, 5], look: [1, -19, 0], tilt: -.06, turn: 0.65, climb: 10 },
    { at: .9, santa: [-0.4, -21.55, 0.2], camera: [0.3, -17.2, 9.5], look: [-0.3, -19.5, 0], tilt: .08, turn: 0.2, climb: 11.2 },
    { at: 1, santa: [-2, -21.8, 0], camera: [0, -17, 12], look: [0, -19, 0], tilt: 0, turn: 0, climb: 11.5 },
  ];
  const p = clamp(progress);
  const i = Math.min(keys.length - 2, keys.findIndex((key, index) => index < keys.length - 1 && p <= keys[index + 1].at));
  const a = keys[Math.max(0, i)], b = keys[Math.max(0, i) + 1];
  const t = smooth((p - a.at) / (b.at - a.at));
  const mix = name => a[name].map((v, j) => v + (b[name][j] - v) * t);
  return {
    santa: mix('santa'),
    camera: mix('camera'),
    look: mix('look'),
    tilt: a.tilt + (b.tilt - a.tilt) * t,
    turn: a.turn + (b.turn - a.turn) * t,
    climb: a.climb + (b.climb - a.climb) * t,
    scale: .65 + smooth(p) * .35,
  };
}
export const smooth = (n) => {
  const t = clamp(n);
  return t * t * (3 - 2 * t);
};
export function validBirthday(day, month, expected) {
  if (!/^\d{1,2}$/.test(String(day)) || !/^\d{1,2}$/.test(String(month)))
    return false;
  const d = Number(day),
    m = Number(month);
  return (
    m >= 1 &&
    m <= 12 &&
    d >= 1 &&
    d <= [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1] &&
    d === expected.day &&
    m === expected.month
  );
}
export function cameraPose(progress) {
  const keys = [
    [
      [0, 6, 25],
      [0, 5, 0],
    ],
    [
      [8, 6, 21],
      [0, 4, 0],
    ],
    [
      [2, 0, 11],
      [0, -3, 0],
    ],
    [
      [0, -5, 1.5],
      [0, -12, 0],
    ],
    [
      [0, -17, 12],
      [0, -19, 0],
    ],
    [
      [0, -19, 7],
      [0, -20, 0],
    ],
    [
      [0, -20, -8],
      [0, -20, -20],
    ],
    [
      [0, -20, -54],
      [0, -20, -65],
    ],
    [
      [0, -15, -75],
      [0, -13, -95],
    ],
  ];
  const n = clamp(progress, 0, 8),
    i = Math.min(7, Math.floor(n)),
    t = smooth(n - i);
  return keys[i].map((v, j) =>
    v.map((x, k) => x + (keys[i + 1][j][k] - x) * t),
  );
}
