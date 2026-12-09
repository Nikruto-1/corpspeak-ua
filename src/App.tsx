import { useState } from 'react';
type Mode = 'forward' | 'reverse' | 'density' | 'batch';
const modes: {id: Mode; label: string; description: string; example: string}[] = [
  {id:'forward',label:'Корпоративною',description:'Перетвори пряму думку на офісну мову.',example:'Ви взагалі читали те, що я написав?'},
  {id:'reverse',label:'З корпоративної',description:'Розшифруй можливий підтекст.',example:'Пропоную повернутися до питання після планування.'},
  {id:'density',label:'Аналіз води',description:'Знайди конкретику в потоці слів.',example:'Реліз перенесено на 15 грудня. Ми цінуємо синергію та конструктивну взаємодію.'},
  {id:'batch',label:'Цілий лист',description:'Переклади лист, зберігаючи структуру.',example:'Колеги! До 15 грудня не встигаємо. Треба скоротити обсяг робіт. Дякую.'}
];
const levels = ['Ввічливо','Пасивно-агресивно','Максимально корпоративно'];
export default function App() {
  const [mode,setMode]=useState<Mode>('forward');
  const [level,setLevel]=useState(2);
  const [direction,setDirection]=useState<'forward'|'reverse'>('forward');
  const [text,setText]=useState('');
  const [result,setResult]=useState('');
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  const [copied,setCopied]=useState(false);
  const [access,setAccess]=useState('');
  const [needsAccess,setNeedsAccess]=useState(false);
  const [dark,setDark]=useState(false);
  const current=modes.find(m=>m.id===mode)!;
  function reset() { setResult(''); setError(''); setCopied(false); }
  async function translate() {
    if (busy || !text.trim()) return;
    setBusy(true); reset();
    try {
      const response=await fetch('/api/translate',{method:'POST',headers:{'Content-Type':'application/json',...(access?{'X-Preview-Code':access}:{})},body:JSON.stringify({text,mode,level,direction}),signal:AbortSignal.timeout(35000)});
      const data=await response.json().catch(()=>({}));
      if (!response.ok) {
        if(response.status===401) setNeedsAccess(true);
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
    <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
      <header className="flex items-center justify-between gap-4">
        <a href="/" className="brand"><span className="mark">C.</span> CorpSpeak <span className="ua">UA</span></a>
        <div className="flex items-center gap-3"><a className="minor hidden sm:inline" href="https://github.com/Nikruto-1/corpspeak-ua" target="_blank" rel="noreferrer">GitHub ↗</a><button type="button" className="small" onClick={()=>setDark(!dark)} aria-label={dark?'Світла тема':'Темна тема'}>{dark?'☀':'☾'}</button></div>
      </header>
      <section className="hero">
        <span className="eyebrow">01 / КОРПОРАТИВНИЙ ПЕРЕКЛАДАЧ</span>
        <h1>Скажи, що думаєш.<br/><em>Але корпоративно.</em></h1>
        <p>Прямі думки, офісні евфемізми та приховані сенси. Українською.</p>
      </section>
      <nav className="modes grid grid-cols-2 sm:grid-cols-4 gap-2" aria-label="Режим перекладу">
        {modes.map(m=><button key={m.id} disabled={busy} type="button" aria-pressed={mode===m.id} className={mode===m.id?'active':''} onClick={()=>{setMode(m.id);reset();}}>{m.label}</button>)}
      </nav>
      <p className="description">{current.description}</p>
      {mode==='batch'&&<fieldset className="options"><legend>Напрям</legend>{(['forward','reverse'] as const).map(d=><label key={d}><input disabled={busy} type="radio" name="direction" checked={direction===d} onChange={()=>{setDirection(d);reset();}}/>{d==='forward'?'У корпоративну':'З корпоративної'}</label>)}</fieldset>}
      {(mode==='forward'||(mode==='batch'&&direction==='forward'))&&<fieldset className="options"><legend>Рівень корпоративності</legend>{levels.map((l,i)=><label key={l}><input disabled={busy} type="radio" name="level" checked={level===i+1} onChange={()=>{setLevel(i+1);reset();}}/>{i+1} · {l}</label>)}</fieldset>}
      <form onSubmit={e=>{e.preventDefault();void translate();}}>
        <div className="grid md:grid-cols-2 gap-3">
          <section className="panel">
            <div className="panelhead"><label htmlFor="source">Вхідний текст</label><button className="minor" type="button" disabled={busy} onClick={()=>{setText(current.example);reset();}}>Приклад ↗</button></div>
            <textarea id="source" placeholder="Напиши те, що хочеш сказати…" maxLength={1500} disabled={busy} value={text} onChange={e=>{setText(e.target.value);reset();}}/>
            <div className="panelhead bottom"><span>{text.length} / 1500</span><button className="minor" type="button" disabled={busy||!text} onClick={()=>{setText('');reset();}}>Очистити</button></div>
          </section>
          <section className="panel output" aria-busy={busy}>
            <div className="panelhead"><span>Результат</span><button className="minor" type="button" onClick={()=>void copy()} disabled={!result||busy}>{copied?'Скопійовано ✓':'Копіювати'}</button></div>
            <div className={'result '+(!result?'empty':'')} aria-live="polite">{busy?'Підбираємо корпоративні формулювання…':result||'Тут з’явиться переклад.'}</div>
            <div className="panelhead bottom"><span>Українська · Groq AI</span></div>
          </section>
        </div>
        {needsAccess&&<label className="access">Код доступу до тестової версії<input type="password" autoComplete="off" value={access} onChange={e=>setAccess(e.target.value)} disabled={busy}/></label>}
        {error&&<p role="alert" className="error">{error}</p>}
        <div className="actions"><p>Текст передається до Groq. Не вводьте конфіденційні дані.</p><button className="primary" type="submit" disabled={busy||!text.trim()}>{busy?'Перекладаємо…':'Трансформувати →'}</button></div>
      </form>
      <aside className="games-promo" aria-labelledby="games-title">
        <div className="games-promo-icon" aria-hidden="true">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M6.5 7h11a4 4 0 0 1 3.9 3.2l1 5a2.5 2.5 0 0 1-4.2 2.3L15.5 15h-7l-2.7 2.5a2.5 2.5 0 0 1-4.2-2.3l1-5A4 4 0 0 1 6.5 7Z"/><path d="M7.5 10v4m-2-2h4"/><circle cx="16" cy="11" r=".7"/><circle cx="18" cy="13" r=".7"/></svg>
        </div>
        <div className="games-promo-copy">
          <span className="games-promo-label">Nickolas Games · Перерва на гру</span>
          <h2 id="games-title">Задовбалися на роботі?</h2>
          <p>Дедлайни нікуди не втечуть. Зберіть друзів чи колег і зіграйте в «Крокодила», «Шпигуна», «Правду чи дію» та інші ігри для компанії.</p>
        </div>
        <a className="games-promo-link" href="https://games.nickolasspace.com/" target="_blank" rel="noopener noreferrer">Пограти <span aria-hidden="true">↗</span></a>
      </aside>
      <footer><span>CorpSpeak UA / 0.1 · Сатиричний інструмент, не порада HR.</span><a className="minor" href="https://github.com/spyrae/corpspeak" target="_blank" rel="noreferrer">Оригінальний Corpspeak ↗</a></footer>
    </main>
  </div>;
}
