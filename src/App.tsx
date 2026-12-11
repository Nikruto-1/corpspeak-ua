import { useEffect, useState } from 'react';
import { tr, type Language } from './i18n';
import { mergeQuota } from './quota-client.mjs';
import { addHistory, parseHistory, HISTORY_KEY, HISTORY_ENABLED_KEY, type HistoryEntry } from './history.mjs';
type Quota = {remaining:number|null;limit:number|null;resetAt:number|null;observedAt:number|null;reserve:number;scope:'shared'|'instance'};
function timeLeft(at:number,now:number,lang:Language) {const mins=Math.max(0,Math.ceil((at-now)/60000));return Math.floor(mins/1440)+(lang==='en'?' d ':' дн. ')+Math.floor(mins%1440/60)+(lang==='en'?' h ':' год. ')+mins%60+(lang==='en'?' min':' хв.');}
type Mode = 'forward' | 'reverse' | 'density' | 'batch';
const modes: {id: Mode; label: string; description: string; example: string}[] = [
  {id:'forward',label:'Корпоративною',description:'Перетвори пряму думку на офісну мову.',example:'Ви взагалі читали те, що я написав?'},
  {id:'reverse',label:'З корпоративної',description:'Розшифруй можливий підтекст.',example:'Пропоную повернутися до питання після планування.'},
  {id:'density',label:'Аналіз води',description:'Знайди конкретику в потоці слів.',example:'Реліз перенесено на 15 грудня. Ми цінуємо синергію та конструктивну взаємодію.'},
  {id:'batch',label:'Цілий лист',description:'Переклади лист, зберігаючи структуру.',example:'Колеги! До 15 грудня не встигаємо. Треба скоротити обсяг робіт. Дякую.'}
];
const levels = ['Ввічливо','Пасивно-агресивно','Максимально корпоративно'];
export default function App() {
  const [lang,setLang]=useState<Language>(()=>window.location.pathname.replace(/\/$/,'')==='/en'?'en':'uk');
  const t=(value:string)=>tr(lang,value);
  useEffect(()=>{try{localStorage.setItem('nickolas-corpspeak-language',lang);}catch{}document.documentElement.lang=lang;document.title=lang==='en'?'Nickolas CorpSpeak — Corporate translator':'Nickolas CorpSpeak UA — корпоративний перекладач';const description=lang==='en'?"Free English corporate speak translator. Rewrite blunt messages professionally, decode office jargon and analyze email fluff.":"Безкоштовний корпоративний перекладач українською: перефразуй різкі повідомлення професійно, розшифруй офісний жаргон та проаналізуй лист.";document.querySelector('meta[name="description"]')?.setAttribute('content',description);document.querySelector('link[rel="canonical"]')?.setAttribute('href',lang==='en'?'https://corpspeak-ua.vercel.app/en/':'https://corpspeak-ua.vercel.app/');for(const [property,value] of [['og:title',document.title],['og:description',description],['og:url',lang==='en'?'https://corpspeak-ua.vercel.app/en/':'https://corpspeak-ua.vercel.app/'],['og:locale',lang==='en'?'en_US':'uk_UA'],['og:locale:alternate',lang==='en'?'uk_UA':'en_US']])document.querySelector('meta[property="'+property+'"]')?.setAttribute('content',value);},[lang]);
  const [mode,setMode]=useState<Mode>('forward');
  const [level,setLevel]=useState(2);
  const [direction,setDirection]=useState<'forward'|'reverse'>('forward');
  const [text,setText]=useState('');
  const [result,setResult]=useState('');
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  const [copied,setCopied]=useState(false);
  const [access,setAccess]=useState('');
  const [historyEnabled,setHistoryEnabled]=useState(()=>{try{return localStorage.getItem(HISTORY_ENABLED_KEY)==='yes';}catch{return false;}});
  const [entries,setEntries]=useState<HistoryEntry[]>(()=>{try{return localStorage.getItem(HISTORY_ENABLED_KEY)==='yes'?parseHistory(localStorage.getItem(HISTORY_KEY)):[];}catch{return [];}});
  const [historyOpen,setHistoryOpen]=useState(false);
  const [storageError,setStorageError]=useState(false);
  const [historyCopied,setHistoryCopied]=useState('');
  useEffect(()=>{const onBack=()=>window.location.reload();window.addEventListener('popstate',onBack);return()=>window.removeEventListener('popstate',onBack);},[]);
  function switchLanguage(next:Language){if(next!==lang){window.history.pushState(null,'',next==='en'?'/en/':'/');setLang(next);reset();}}
  function storeHistory(next:HistoryEntry[]){try{localStorage.setItem(HISTORY_KEY,JSON.stringify(next));setEntries(next);setStorageError(false);}catch{setStorageError(true);}}
  function toggleHistory(enabled:boolean){try{if(enabled){localStorage.setItem(HISTORY_ENABLED_KEY,'yes');setHistoryEnabled(true);}else{localStorage.removeItem(HISTORY_KEY);localStorage.removeItem(HISTORY_ENABLED_KEY);setHistoryEnabled(false);setEntries([]);}setStorageError(false);}catch{setStorageError(true);}}
  function restoreEntry(entry:HistoryEntry){switchLanguage(entry.language);setMode(entry.mode);setLevel(entry.level);setDirection(entry.direction);setText(entry.source);setResult(entry.result);setError('');setCopied(false);setHistoryOpen(false);}
  async function copyHistory(entry:HistoryEntry){try{await navigator.clipboard.writeText(entry.result);setHistoryCopied(entry.id);setError('');}catch{setError('Не вдалося скопіювати. Виділіть текст вручну.');}}
  const [quota,setQuota]=useState<Quota|null>(null);
  const [lastApiCalls,setLastApiCalls]=useState<number|null>(null);
  const [now,setNow]=useState(Date.now);
  const [retryAt,setRetryAt]=useState<number|null>(null);
  useEffect(()=>{const timer=window.setInterval(()=>setNow(Date.now()),1000);return()=>window.clearInterval(timer);},[]);
  useEffect(()=>{let stopped=false;const refresh=async()=>{try{const r=await fetch('/api/translate',{cache:'no-store',signal:AbortSignal.timeout(5000)});if(r.ok){const d=await r.json();if(!stopped&&d.quota)setQuota(old=>mergeQuota(old,d.quota));}}catch{}};void refresh();const timer=window.setInterval(refresh,60000);return()=>{stopped=true;window.clearInterval(timer);};},[]);
  const known=quota?.remaining!==null&&quota?.remaining!==undefined&&(!quota.resetAt||quota.resetAt>now);
  const cost=mode==='density'?1:2;
  const reserveRequired=Boolean(known&&quota&&quota.remaining!==null&&quota.remaining>=cost&&quota.remaining-cost<quota.reserve);
  const exhausted=Boolean(known&&quota&&quota.remaining!==null&&quota.remaining<cost);
  const showAccess=!exhausted&&reserveRequired;
  const cooling=retryAt!==null&&retryAt>now;
  const [dark,setDark]=useState(()=>{try{const saved=localStorage.getItem('nickolas-corpspeak-theme');return saved ? saved==='dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;}catch{return false;}});
  useEffect(()=>{try{localStorage.setItem('nickolas-corpspeak-theme',dark?'dark':'light');}catch{} document.documentElement.style.colorScheme=dark?'dark':'light';document.querySelector('meta[name="theme-color"]')?.setAttribute('content',dark?'#151719':'#f6f7f9');},[dark]);
  const current=modes.find(m=>m.id===mode)!;
  function reset() { setResult(''); setError(''); setCopied(false); }
  async function translate() {
    if (busy || !text.trim() || exhausted || cooling || (showAccess&&!access)) return;
    setBusy(true); reset(); setLastApiCalls(null);
    try {
      const response=await fetch('/api/translate',{method:'POST',headers:{'Content-Type':'application/json',...(access?{'X-Preview-Code':access}:{})},body:JSON.stringify({text,mode,level,direction,language:lang}),signal:AbortSignal.timeout(35000)});
      const data=await response.json().catch(()=>({}));
      if(data.quota)setQuota(old=>mergeQuota(old,data.quota));
      if(Number.isInteger(data.apiCalls)&&data.apiCalls>=0&&data.apiCalls<=2)setLastApiCalls(data.apiCalls);
      setNow(Date.now());
      setRetryAt(typeof data.retryAt==='number'?data.retryAt:null);
      if (!response.ok) {
        throw new Error(typeof data.error==='string'?data.error:'Не вдалося виконати запит. Спробуйте пізніше.');
      }
      if(typeof data.result!=='string') throw new Error('Сервер повернув некоректну відповідь.');
      setResult(data.result);
      if(historyEnabled)storeHistory(addHistory(entries,{id:crypto.randomUUID(),createdAt:Date.now(),language:lang,mode,level,direction,source:text,result:data.result}));
    } catch (e) {setError(e instanceof Error && e.name!=='TimeoutError' ? (e.name==='TypeError'?'Не вдалося з’єднатися із сервером.':e.message):'Час очікування вичерпано. Спробуйте ще раз.');}
    finally {setBusy(false);}
  }
  async function copy() {
    try {await navigator.clipboard.writeText(result);setCopied(true);} catch {setError('Не вдалося скопіювати. Виділіть текст вручну.');}
  }
  return <div className={'shell '+(dark?'dark':'')}>
    <header className="site-header">
      <div className="header-inner">
        <a href="/" className="brand" aria-label={t("Nickolas CorpSpeak UA — головна")}><img className="mark" src="/favicon.svg" width="36" height="36" alt=""/><span className="brand-text"><strong>Nickolas</strong><span>CorpSpeak <span className="ua">{lang==='en'?'EN':'UA'}</span></span></span></a>
        <nav className="header-nav" aria-label={t("Посилання")}>
          <a className="header-link games-nav" href="https://games.nickolasspace.com/" target="_blank" rel="noopener noreferrer">Nickolas Games <span aria-hidden="true">↗</span></a>
          <a className="header-link github-nav" href="https://github.com/Nikruto-1/corpspeak-ua" target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">↗</span></a>
          <div className="language-switch" role="group" aria-label={lang==='en'?'Language':'Мова'}>{(['uk','en'] as const).map(l=><a key={l} href={l==='en'?'/en/':'/'} aria-current={lang===l?'page':undefined} aria-disabled={busy} className={lang===l?'active':''} onClick={e=>{if(busy){e.preventDefault();return;}if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&e.button===0){e.preventDefault();switchLanguage(l);}}}>{l==='uk'?'UA':'EN'}</a>)}</div>
          <button type="button" className="small" onClick={()=>setDark(!dark)} aria-label={dark?t("Увімкнути світлу тему"):t("Увімкнути темну тему")} title={dark?t("Світла тема"):t("Темна тема")}>{dark?<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20.5 14.5A9 9 0 0 1 9.5 3.5a9 9 0 1 0 11 11Z"/></svg>}</button>
        </nav>
      </div>
    </header>
    <main className="workspace">
      <section className="intro">
        <div><h1>{t("Корпоративний перекладач")}</h1><p>{t("Перекладай прямі висловлювання офісною мовою — і навпаки.")}</p></div>
        <span className="language">{lang==='uk'&&<span className="flag-uk" aria-hidden="true"></span>} {t("Українська")}</span>
      </section>
      <section className="translator" aria-label={t("Перекладач")}>
      <nav className="modes" aria-label={t("Режим перекладу")}>
        {modes.map(m=><button key={m.id} disabled={busy} type="button" aria-pressed={mode===m.id} className={mode===m.id?'active':''} onClick={()=>{setMode(m.id);reset();}}>{t(m.label)}</button>)}
      </nav>
      <div className="description-row"><p className="description">{t(current.description)}</p><button className="minor history-toggle" type="button" disabled={busy} aria-expanded={historyOpen} aria-controls="translation-history" onClick={()=>setHistoryOpen(!historyOpen)}>{t("Історія перекладів")}{entries.length>0?` (${entries.length})`:''} {historyOpen?'−':'+'}</button></div>
      <div className="quota-strip">
        <span><strong>{t("Денна квота Groq:")}</strong> {known&&quota?quota.remaining+' / '+(quota.limit??'—')+t(" API-запитів"): t("Залишок ще не отримано")}</span>
        {known&&quota?.resetAt?<span>{t("Відновлення: ")}{timeLeft(quota.resetAt,now,lang)}</span>:<span>{t("Час відновлення: ще невідомий")}</span>}
        {reserveRequired&&<span className="quota-reserve">{t("Доступ до резерву — за кодом")}</span>}
        {exhausted&&<span className="quota-reserve">{t("Денна квота вичерпана")}</span>}
        {cooling&&retryAt&&<span className="quota-reserve">{t("Повтор через ")}{timeLeft(retryAt,now,lang)}</span>}
        {quota?.scope==='instance'&&<span title={t("Стан отримано лише на цьому серверному інстансі")}>{t("Останні відомі дані")}</span>}
        {known&&quota?.observedAt&&<span>{t("Оновлено:")} {new Date(quota.observedAt).toLocaleTimeString(lang==='uk'?'uk-UA':'en-GB')}</span>}
        {lastApiCalls!==null&&<span>{t("Успішні API-виклики за останню операцію:")} {lastApiCalls}</span>}
      </div>
      {mode==='batch'&&<fieldset className="options"><legend>{t("Напрям")}</legend>{(['forward','reverse'] as const).map(d=><label key={d}><input disabled={busy} type="radio" name="direction" checked={direction===d} onChange={()=>{setDirection(d);reset();}}/>{d==='forward'?t("У корпоративну"):t("З корпоративної")}</label>)}</fieldset>}
      {(mode==='forward'||(mode==='batch'&&direction==='forward'))&&<fieldset className="options"><legend>{t("Рівень корпоративності")}</legend>{levels.map((l,i)=><label key={l}><input disabled={busy} type="radio" name="level" checked={level===i+1} onChange={()=>{setLevel(i+1);reset();}}/>{i+1} · {t(l)}</label>)}</fieldset>}
      <section id="translation-history" className="history-panel" hidden={!historyOpen} aria-label={t("Історія перекладів")}>
        <div className="history-heading"><h2>{t("Історія перекладів")}</h2><button className="minor" type="button" disabled={busy||!entries.length} onClick={()=>{if(window.confirm(t("Видалити всю історію?")))storeHistory([]);}}>{t("Очистити історію")}</button></div>
        <label className="history-setting"><input type="checkbox" checked={historyEnabled} disabled={busy} onChange={e=>{if(!e.target.checked&&entries.length&&!window.confirm(t("Вимкнути історію та видалити записи?")))return;toggleHistory(e.target.checked);}}/>{t("Зберігати переклади на цьому пристрої")}</label>
        <p className="history-note">{t("До 30 успішних перекладів у цьому браузері. Історія не надсилається на сервер, не шифрується. Не зберігайте конфіденційні повідомлення на спільних пристроях.")}</p>
        {storageError&&<p role="alert" className="history-note">{t("Не вдалося зберегти зміни історії. Перевірте налаштування браузера.")}</p>}
        {historyEnabled&&!entries.length&&<p className="history-note">{t("Збережених перекладів поки немає.")}</p>}
        {historyEnabled&&entries.map(entry=><article className="history-entry" key={entry.id}><div className="history-meta"><span>{entry.language==='uk'?'UA':'EN'} · {t(modes.find(m=>m.id===entry.mode)!.label)}{entry.mode==='forward'||(entry.mode==='batch'&&entry.direction==='forward')?' · '+t(levels[entry.level-1]):''}</span><time dateTime={new Date(entry.createdAt).toISOString()}>{new Date(entry.createdAt).toLocaleString(lang==='uk'?'uk-UA':'en-GB')}</time></div><p className="history-source">{entry.source}</p><p className="history-result">{entry.result}</p><div className="history-buttons"><button className="minor" type="button" disabled={busy} onClick={()=>restoreEntry(entry)}>{t("Відкрити")}</button><button className="minor" type="button" disabled={busy} onClick={()=>void copyHistory(entry)}>{historyCopied===entry.id?t("Скопійовано ✓"):t("Копіювати")}</button><button className="minor" type="button" disabled={busy} onClick={()=>storeHistory(entries.filter(e=>e.id!==entry.id))}>{t("Видалити")}</button></div></article>)}
      </section>
      <form onSubmit={e=>{e.preventDefault();void translate();}}>
        <div className="editors">
          <section className="panel">
            <div className="panelhead"><label htmlFor="source">{t("Вхідний текст")}</label><button className="minor" type="button" disabled={busy} onClick={()=>{setText(t(current.example));reset();}}>{t("Приклад ↗")}</button></div>
            <textarea id="source" placeholder={t("Напиши те, що хочеш сказати…")} maxLength={1500} disabled={busy} value={text} onChange={e=>{setText(e.target.value);reset();}}/>
            <div className="panelhead bottom"><span>{text.length} / 1500</span><button className="minor" type="button" disabled={busy||!text} onClick={()=>{setText('');reset();}}>{t("Очистити")}</button></div>
          </section>
          <section className="panel output" aria-busy={busy}>
            <div className="panelhead"><span>{mode==='density'?t("Аналіз тексту"):mode==='reverse'||(mode==='batch'&&direction==='reverse')?t("Пряма мова"):t("Корпоративна мова")}</span><button className="minor" type="button" onClick={()=>void copy()} disabled={!result||busy}>{copied?t("Скопійовано ✓"):t("Копіювати")}</button></div>
            <div className={'result '+(!result?'empty':'')} aria-live="polite">{busy?t("Підбираємо корпоративні формулювання…"):result||t("Тут з’явиться переклад.")}</div>
            <div className="panelhead bottom"><span>{result?result.length+t(" символів"):t("Українська")}</span></div>
          </section>
        </div>
        {showAccess&&<label className="access">{t("Код доступу до резервних запитів")}<input type="password" autoComplete="off" value={access} onChange={e=>setAccess(e.target.value)} disabled={busy}/></label>}
        {error&&<p role="alert" className="error">{t(error)}</p>}
        <div className="actions"><p>{t("Текст передається до Groq. Не вводьте конфіденційні дані.")}</p><button className="primary" type="submit" disabled={busy||!text.trim()||exhausted||cooling||(showAccess&&!access)}>{busy?t("Опрацьовуємо…"):mode==='density'?t("Проаналізувати"):mode==='reverse'?t("Розшифрувати"):t("Перекласти")} <span aria-hidden="true">→</span></button></div>
      </form>
      </section>
      <aside className="games-promo" aria-labelledby="games-title">
        <div className="games-promo-icon" aria-hidden="true">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M6.5 7h11a4 4 0 0 1 3.9 3.2l1 5a2.5 2.5 0 0 1-4.2 2.3L15.5 15h-7l-2.7 2.5a2.5 2.5 0 0 1-4.2-2.3l1-5A4 4 0 0 1 6.5 7Z"/><path d="M7.5 10v4m-2-2h4"/><circle cx="16" cy="11" r=".7"/><circle cx="18" cy="13" r=".7"/></svg>
        </div>
        <div className="games-promo-copy">
          <span className="games-promo-label">{t("Nickolas Games · Перерва на гру")}</span>
          <h2 id="games-title">{t("Задовбалися на роботі?")}</h2>
          <p>{t("Дедлайни нікуди не втечуть. Зберіть друзів чи колег і зіграйте в «Крокодила», «Шпигуна», «Правду чи дію» та інші ігри для компанії.")}</p>
        </div>
        <a className="games-promo-link" href="https://games.nickolasspace.com/" target="_blank" rel="noopener noreferrer">{t("Пограти ")}<span aria-hidden="true">↗</span></a>
      </aside>
      <section className="about-translator"><h2>{t("Про корпоративний перекладач")}</h2><p>{t("Перефразовуйте різкі повідомлення професійною мовою, обирайте один із трьох рівнів корпоративності, розшифровуйте офісний жаргон та аналізуйте листи. Без реєстрації, у межах доступної квоти.")}</p><p>{t("Можливий підтекст — припущення, а не підтвердження намірів автора. Перевіряйте результат перед надсиланням.")}</p></section>
      <footer><span>{t("Nickolas CorpSpeak UA · Сатиричний інструмент, не порада HR.")}</span><a className="minor" href="https://github.com/spyrae/corpspeak" target="_blank" rel="noreferrer">{t("Оригінальний Corpspeak ↗")}</a></footer>
    </main>
  </div>;
}
