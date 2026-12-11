import assert from 'node:assert/strict';
const base='https://corpspeak-ua.vercel.app';
async function req(path,init={}) {
  const r=await fetch(base+path,{...init,redirect:'error',signal:AbortSignal.timeout(15000)});
  console.log(init.method??'GET',path,r.status);
  return r;
}
const quota=await req('/api/translate');
assert.equal(quota.status,200);
assert.match(quota.headers.get('cache-control')??'',/no-store/);
const q=await quota.json();
assert.equal(q.quota?.scope,'shared');
assert.equal(q.quota?.reserve,100);
console.log('Shared quota and no-store verified');
const cross=await req('/api/translate',{method:'POST',headers:{'Content-Type':'application/json','Origin':'https://example.invalid'},body:JSON.stringify({text:'Test',mode:'density'})});
assert.equal(cross.status,403);
const type=await req('/api/translate',{method:'POST',headers:{'Content-Type':'text/plain'},body:'test'});
assert.equal(type.status,415);
const method=await req('/api/translate',{method:'PUT'});
assert.equal(method.status,405);
const invalid=await req('/api/translate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:'',mode:'density'})});
assert.equal(invalid.status,400);
const page=await req('/');
assert.equal(page.status,200);
assert.equal(page.headers.get('x-content-type-options'),'nosniff');
assert.equal(page.headers.get('x-frame-options'),'DENY');
console.log('Production security smoke passed; no Groq calls requested.');
