import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequestGate,actionState} from './async-state.mjs';
test('old response cannot replace newer resource or logged-out view',()=>{
 const gate=createRequestGate(),a=gate.begin(),b=gate.begin();
 assert.equal(gate.accepts(a),false);assert.equal(gate.accepts(b),true);
 gate.invalidate();assert.equal(gate.accepts(b),false);
});
test('pending result never appears saved, errors and empty remain distinct',()=>{
 assert.equal(actionState({pending:true,saved:true}).kind,'pending');
 assert.equal(actionState({error:'offline',empty:true}).kind,'error');
 assert.equal(actionState({empty:true}).kind,'empty');
});
