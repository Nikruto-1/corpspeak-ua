import test from 'node:test';
import assert from 'node:assert/strict';
import {addHistory,parseHistory,HISTORY_LIMIT} from '../src/history.mjs';
const entry={id:'a',createdAt:1,language:'uk',mode:'forward',level:2,direction:'forward',source:'hello',result:'hi'};
test('invalid saved history is safely discarded',()=>{assert.deepEqual(parseHistory('bad'),[]);assert.deepEqual(parseHistory(JSON.stringify([{},entry])),[entry]);});
test('history capped at 30 newest entries',()=>{let list=[];for(let i=0;i<35;i++)list=addHistory(list,{...entry,id:String(i),source:String(i)});assert.equal(list.length,HISTORY_LIMIT);assert.equal(list[0].id,'34');assert.equal(list.at(-1).id,'5');});
test('duplicate rewrites are deduplicated and languages kept separate',()=>{assert.equal(addHistory([entry],{...entry,id:'b'}).length,1);assert.equal(addHistory([entry],{...entry,id:'c',language:'en'}).length,2);});
test('invalid entry is not added',()=>assert.deepEqual(addHistory([entry],{...entry,result:''}),[entry]));
