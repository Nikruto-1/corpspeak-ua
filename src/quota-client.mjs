/** @typedef {{remaining:number|null,limit:number|null,resetAt:number|null,observedAt:number|null,reserve:number,scope:'shared'|'instance'}} Quota */
/** Preserve a still-current snapshot when another instance has no data or older data.
 * @param {Quota|null} previous @param {Quota} incoming @param {number} now @returns {Quota}
 */
export function mergeQuota(previous,incoming,now=Date.now()) {
  if(!previous||previous.remaining===null||previous.observedAt===null||(previous.resetAt!==null&&previous.resetAt<=now))return incoming;
  if(incoming.remaining===null||incoming.observedAt===null||incoming.observedAt<previous.observedAt)return previous;
  if(incoming.observedAt===previous.observedAt&&incoming.remaining>previous.remaining)return previous;
  return incoming;
}
