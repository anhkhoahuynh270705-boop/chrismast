import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cameraPose, descentPose } from '../src/story.js';
test('chimney shot joins the roof and room cameras without a cut', () => {
  assert.deepEqual(descentPose(0).camera, cameraPose(2)[0]);
  assert.deepEqual(descentPose(0).look, cameraPose(2)[1]);
  assert.deepEqual(descentPose(1).camera, cameraPose(4)[0]);
  assert.deepEqual(descentPose(1).look, cameraPose(4)[1]);
});
test('Santa enters the chimney shaft and lands inside the room', () => {
  assert.deepEqual(descentPose(.3).santa, [1, -3.3, 0]);
  assert.deepEqual(descentPose(.75).santa, [1, -19.8, 0]);
  assert.deepEqual(descentPose(1).santa, [-2, -21.8, 0]);
  for (const point of [.16, .3, .75]) {
    const a = descentPose(point - .00001), b = descentPose(point + .00001);
    for (const key of ['santa', 'camera', 'look']) a[key].forEach((v, i) => assert.ok(Math.abs(v - b[key][i]) < .001));
  }
});
