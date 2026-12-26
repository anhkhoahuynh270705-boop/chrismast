import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validBirthday,cameraPose} from '../src/story.js';
test('birthday rejects malformed and incorrect dates',()=>{const expected={day:25,month:12};assert.equal(validBirthday('25','12',expected),true);for(const [d,m] of [['24','12'],['25','13'],['','12'],['25x','12']])assert.equal(validBirthday(d,m,expected),false)});
test('camera is continuous at scene boundaries',()=>{for(let i=1;i<8;i++){const a=cameraPose(i-.0001),b=cameraPose(i+.0001);a.flat().forEach((v,j)=>assert.ok(Math.abs(v-b.flat()[j])<.01))}});
