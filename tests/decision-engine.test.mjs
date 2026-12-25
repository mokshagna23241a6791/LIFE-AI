import test from 'node:test';
import assert from 'node:assert/strict';
import {compareOptions} from '../src/decision-engine.mjs';
const criteria=[{name:'Affordability',weight:60},{name:'Impact',weight:40}];
test('weighted scores and ordering',()=>{const r=compareOptions(criteria,[{name:'A',ratings:[10,0]},{name:'B',ratings:[5,10]}]);assert.deepEqual(r,[{name:'B',lower:70,upper:70,coverage:100},{name:'A',lower:60,upper:60,coverage:100}]);});
test('unknown ratings preserve uncertainty',()=>{const r=compareOptions(criteria,[{name:'A',ratings:[null,10]},{name:'B',ratings:[0,0]}]);assert.deepEqual(r[0],{name:'A',lower:40,upper:100,coverage:40});});
test('invalid inputs rejected',()=>{for(const ratings of [[11,0],[NaN,0],['5',0],[5]])assert.throws(()=>compareOptions(criteria,[{name:'A',ratings},{name:'B',ratings:[0,0]}]));assert.throws(()=>compareOptions([{name:'Cost',weight:0}],[{name:'A',ratings:[0]},{name:'B',ratings:[0]}]));});
