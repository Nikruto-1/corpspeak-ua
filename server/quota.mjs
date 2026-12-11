import { randomUUID, createHash } from 'node:crypto';
export const RESERVE = 100;
const snapshots = new Map();
const locks = new Map();
const prefix = 'nickolas:corpspeak:quota:v1:';
export function durationMs(value) {
  if(typeof value!=='string'||!value.trim()) return null;
  const s=value.trim();
  if(/^\d+(?:\.\d+)?$/.test(s)) return Math.ceil(Number(s)*1000);
  const parts=[...s.matchAll(/(\d+(?:\.\d+)?)(ms|d|h|m|s)/g)];
  if(!parts.length||parts.map(p=>p[0]).join('')!==s)return null;
  const units={d:86400000,h:3600000,m:60000,s:1000,ms:1};
  const ms=parts.reduce((sum,p)=>sum+Number(p[1])*units[p[2]],0);
  return Number.isFinite(ms)?Math.ceil(ms):null;
}
function count(headers,key) {
  const v=headers.get(key);
  return v!==null&&/^\d+$/.test(v)&&Number.isSafeInteger(Number(v))?Number(v):null;
}
export function readQuota(headers,now=Date.now()) {
  const remaining=count(headers,'x-ratelimit-remaining-requests');
  const limit=count(headers,'x-ratelimit-limit-requests');
  const reset=durationMs(headers.get('x-ratelimit-reset-requests'));
  if(remaining===null)return null;
  return {remaining,limit,resetAt:reset===null?null:now+reset,observedAt:now};
}
export function currentQuota(state,now=Date.now()) {
  if(!state||!Number.isSafeInteger(state.remaining)||state.remaining<0||!Number.isFinite(state.observedAt))return null;
  if(state.resetAt!==null&&state.resetAt<=now)return null;
  // Do not assume replenishment when the provider gives no reset time.
  return state;
}
export function quotaDecision(state,cost,authorized,now=Date.now()) {
  const q=currentQuota(state,now);
  if(!q)return 'allow';
  if(q.remaining<cost)return 'exhausted';
  if(!authorized&&q.remaining-cost<RESERVE)return 'reserve';
  return 'allow';
}
export function publicQuota(state,shared,now=Date.now()) {
  const q=currentQuota(state,now);
  return {remaining:q?.remaining??null,limit:q?.limit??null,resetAt:q?.resetAt??null,observedAt:q?.observedAt??null,reserve:RESERVE,scope:shared?'shared':'instance'};
}
export function createQuotaStore(env,fetcher=fetch) {
  // Vercel Marketplace uses KV_REST_API_*; standalone Upstash uses UPSTASH_REDIS_REST_*.
  // Never mix URL and token from different credential pairs.
  const standalone=Boolean(env.UPSTASH_REDIS_REST_URL||env.UPSTASH_REDIS_REST_TOKEN);
  const url=standalone?env.UPSTASH_REDIS_REST_URL:env.KV_REST_API_URL;
  const token=standalone?env.UPSTASH_REDIS_REST_TOKEN:env.KV_REST_API_TOKEN;
  const shared=Boolean(url&&token);
  if(Boolean(url)!==Boolean(token))throw Error('Incomplete quota storage configuration');
  async function redis(command) {
    const response=await fetcher(url.replace(/\/$/,'')+'/',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(command),signal:AbortSignal.timeout(2500)});
    if(!response.ok)throw Error('Quota storage unavailable');
    const data=await response.json();
    if(data.error)throw Error('Quota storage unavailable');
    return data.result;
  }
  return {
    shared,
    async allowRequests(ip) {
      if(!shared)return true;
      const identity=createHash('sha256').update(ip).digest('hex');
      // Atomic fixed-duration windows. Increment both only when both have capacity.
      const script="local a=tonumber(redis.call('GET',KEYS[1]) or '0'); local b=tonumber(redis.call('GET',KEYS[2]) or '0'); if a>=4 or b>=12 then return 0 end; if redis.call('INCR',KEYS[1])==1 then redis.call('EXPIRE',KEYS[1],60) end; if redis.call('INCR',KEYS[2])==1 then redis.call('EXPIRE',KEYS[2],60) end; return 1";
      return (await redis(['EVAL',script,2,prefix+'rate:ip:'+identity,prefix+'rate:global']))===1;
    },
    async get(model) {
      if(!shared)return snapshots.get(model)??null;
      const raw=await redis(['GET',prefix+model]);
      return raw===null?null:JSON.parse(raw);
    },
    async set(model,state) {
      if(!shared){snapshots.set(model,state);return;}
      await redis(['SET',prefix+model,JSON.stringify(state),'EX',172800]);
    },
    async lock(model) {
      const id=randomUUID();
      if(!shared){
        const old=locks.get(model);
        if(old&&old.until>Date.now())return null;
        locks.set(model,{id,until:Date.now()+45000});
        return async()=>{if(locks.get(model)?.id===id)locks.delete(model);};
      }
      const key=prefix+model+':lock';
      if(await redis(['SET',key,id,'NX','PX',45000])!=='OK')return null;
      return async()=>{await redis(['EVAL',"if redis.call('GET',KEYS[1]) == ARGV[1] then return redis.call('DEL',KEYS[1]) else return 0 end",1,key,id]);};
    }
  };
}
