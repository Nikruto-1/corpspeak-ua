export const HISTORY_LIMIT = 30;
export const HISTORY_KEY = 'nickolas-corpspeak-history-v1';
export const HISTORY_ENABLED_KEY = 'nickolas-corpspeak-history-enabled';
/** @typedef {{id:string,createdAt:number,language:'uk'|'en',mode:'forward'|'reverse'|'density'|'batch',level:number,direction:'forward'|'reverse',source:string,result:string}} HistoryEntry */
/** @param {unknown} value @returns {value is HistoryEntry} */
export function validEntry(value) {
  if(!value||typeof value!=='object')return false;
  const e=/** @type {HistoryEntry} */(value);
  return typeof e.id==='string'&&e.id.length<=100&&Number.isFinite(e.createdAt)&&e.createdAt>0&&e.createdAt<=8640000000000000&&['uk','en'].includes(e.language)&&['forward','reverse','density','batch'].includes(e.mode)&&[1,2,3].includes(e.level)&&['forward','reverse'].includes(e.direction)&&typeof e.source==='string'&&e.source.length<=1500&&typeof e.result==='string'&&e.result.length<=20000&&e.result.length>0;
}
/** @param {string|null} raw @returns {HistoryEntry[]} */
export function parseHistory(raw) {
  try {const data=JSON.parse(raw??'[]');return Array.isArray(data)?data.filter(validEntry).slice(0,HISTORY_LIMIT):[];}catch{return [];}
}
/** @param {HistoryEntry[]} entries @param {HistoryEntry} entry @returns {HistoryEntry[]} */
export function addHistory(entries,entry) {
  if(!validEntry(entry))return entries;
  return [entry,...entries.filter(e=>!(e.source===entry.source&&e.result===entry.result&&e.language===entry.language&&e.mode===entry.mode&&e.level===entry.level&&e.direction===entry.direction))].slice(0,HISTORY_LIMIT);
}
