import { useEffect, useState } from 'react';
import { tr, type Language } from './i18n';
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
  const [lang,setLang]=useState<Language>(()=>{try{return localStorage.getItem('nickolas-corpspeak-language')==='en'?'en':'uk';}catch{return 'uk';}});
  const t=(value:string)=>tr(lang,value);
  useEffect(()=>{try{localStorage.setItem('nickolas-corpspeak-language',lang);}catch{}document.documentElement.lang=lang;document.title=lang==='en'?'Nickolas CorpSpeak — Corporate translator':'Nickolas CorpSpeak UA — корпоративний перекладач';document.querySelector('meta[name="description"]')?.setAttribute('content',lang==='en'?'Nickolas CorpSpeak — corporate translator, three tone levels, decoder and fluff analysis.':'Nickolas CorpSpeak UA — перекладач української корпоративної мови: три рівні, декодер та аналіз води.');},[lang]);
  const [mode,setMode]=useState<Mode>('forward');
  const [level,setLevel]=useState(2);
  const [direction,setDirection]=useState<'forward'|'reverse'>('forward');
  const [text,setText]=useState('');
  const [result,setResult]=useState('');
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  const [copied,setCopied]=useState(false);
  const [access,setAccess]=useState('');
  const [quota,setQuota]=useState<Quota|null>(null);
  const [now,setNow]=useState(Date.now);
  const [retryAt,setRetryAt]=useState<number|null>(null);
  useEffect(()=>{const timer=window.setInterval(()=>setNow(Date.now()),1000);return()=>window.clearInterval(timer);},[]);
  useEffect(()=>{let stopped=false;const refresh=async()=>{try{const r=await fetch('/api/translate',{cache:'no-store',signal:AbortSignal.timeout(5000)});if(r.ok){const d=await r.json();if(!stopped&&d.quota)setQuota(old=>old?.observedAt&&(!old.resetAt||old.resetAt>Date.now())&&(!d.quota.observedAt||old.observedAt>d.quota.observedAt)?old:d.quota);}}catch{}};void refresh();const timer=window.setInterval(refresh,60000);return()=>{stopped=true;window.clearInterval(timer);};},[]);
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
    setBusy(true); reset();
    try {
      const response=await fetch('/api/translate',{method:'POST',headers:{'Content-Type':'application/json',...(access?{'X-Preview-Code':access}:{})},body:JSON.stringify({text,mode,level,direction,language:lang}),signal:AbortSignal.timeout(35000)});
      const data=await response.json().catch(()=>({}));
      if(data.quota)setQuota(data.quota);
      setNow(Date.now());
      setRetryAt(typeof data.retryAt==='number'?data.retryAt:null);
      if (!response.ok) {
        throw new Error(typeof data.error==='string'?data.error:'Не вдалося виконати запит. Спробуйте пізніше.');
      }
      if(typeof data.result!=='string') throw new Error('Сервер повернув некоректну відповідь.');
      setResult(data.result);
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
          <div className="language-switch" role="group" aria-label={lang==='en'?'Language':'Мова'}>{(['uk','en'] as const).map(l=><button key={l} type="button" disabled={busy} aria-pressed={lang===l} className={lang===l?'active':''} onClick={()=>{if(l!==lang){setLang(l);reset();}}}>{l==='uk'?'UA':'EN'}</button>)}</div>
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
      <p className="description">{t(current.description)}</p>
      <div className="quota-strip">
        <span><strong>{t("Денна квота Groq:")}</strong> {known&&quota?quota.remaining+' / '+(quota.limit??'—')+t(" API-запитів"): t("Залишок ще не отримано")}</span>
        {known&&quota?.resetAt?<span>{t("Відновлення: ")}{timeLeft(quota.resetAt,now,lang)}</span>:<span>{t("Час відновлення: ще невідомий")}</span>}
        {reserveRequired&&<span className="quota-reserve">{t("Доступ до резерву — за кодом")}</span>}
        {exhausted&&<span className="quota-reserve">{t("Денна квота вичерпана")}</span>}
        {cooling&&retryAt&&<span className="quota-reserve">{t("Повтор через ")}{timeLeft(retryAt,now,lang)}</span>}
        {quota?.scope==='instance'&&<span title={t("Стан отримано лише на цьому серверному інстансі")}>{t("Останні відомі дані")}</span>}
      </div>
      {mode==='batch'&&<fieldset className="options"><legend>{t("Напрям")}</legend>{(['forward','reverse'] as const).map(d=><label key={d}><input disabled={busy} type="radio" name="direction" checked={direction===d} onChange={()=>{setDirection(d);reset();}}/>{d==='forward'?t("У корпоративну"):t("З корпоративної")}</label>)}</fieldset>}
      {(mode==='forward'||(mode==='batch'&&direction==='forward'))&&<fieldset className="options"><legend>{t("Рівень корпоративності")}</legend>{levels.map((l,i)=><label key={l}><input disabled={busy} type="radio" name="level" checked={level===i+1} onChange={()=>{setLevel(i+1);reset();}}/>{i+1} · {t(l)}</label>)}</fieldset>}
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
      <footer><span>{t("Nickolas CorpSpeak UA · Сатиричний інструмент, не порада HR.")}</span><a className="minor" href="https://github.com/spyrae/corpspeak" target="_blank" rel="noreferrer">{t("Оригінальний Corpspeak ↗")}</a></footer>
    </main>
  </div>;
}
