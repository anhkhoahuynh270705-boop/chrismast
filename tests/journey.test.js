import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createJourney } from '../src/journey.js';

function setup() {
  let callback, result = 0, finished = 0;
  const journey = createJourney({ duration: 1000,
    request: fn => { callback = fn; return 1; }, cancel: () => { callback = undefined; },
    update: value => { result = value; }, complete: () => { finished++; },
  });
  return { journey, tick: time => callback?.(time), get result() { return result; }, get finished() { return finished; } };
}
test('automatic journey reaches its end once', () => {
  const s = setup(); s.journey.start();
  for (let t = 0; t <= 1200; t += 100) s.tick(t);
  assert.equal(s.result, 1); assert.equal(s.finished, 1);
});
test('photo and user pauses are independent and preserve progress', () => {
  const s = setup(); s.journey.start(); s.tick(0); s.tick(100);
  s.journey.pause('photo', true); s.journey.pause('user', true); s.tick(200);
  s.journey.pause('photo', false); s.tick(300); s.tick(400);
  assert.equal(s.result, .1);
  s.journey.pause('user', false); s.tick(500); s.tick(600);
  assert.equal(s.result, .2);
});
test('stop and restart do not retain old elapsed time', () => {
  const s = setup(); s.journey.start(); s.tick(0); s.tick(100);
  s.journey.stop(); s.tick(500); assert.equal(s.result, .1);
  s.journey.start(); s.tick(600); assert.equal(s.result, 0);
});
