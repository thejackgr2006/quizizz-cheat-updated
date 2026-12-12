import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { JSDOM, VirtualConsole } from 'jsdom';

const bundle=await readFile(new URL('../dist/bundle.js',import.meta.url),'utf8');
const id='5dd7238a077ddb001b22d6bc';
const q={_id:'q1',type:'MCQ',structure:{query:{text:'<p>Choose B</p>'},
  options:[{text:'A'},{text:'B'}],answer:1}};
const markup='<div data-testid="question-container-text"><p>Choose B</p></div><div role="radiogroup"><div role="radio">B</div><div role="radio">A</div></div>';
const tick=()=>new Promise(resolve=>setTimeout(resolve,10));
function setup(t,fetcher = async()=>Response.json({data:{quiz:{info:{questions:[q]}}}}),path='/join/game/test',language='en-US') {
  const errors=[]; const console=new VirtualConsole(); console.on('jsdomError',error=>errors.push(error));
  const dom=new JSDOM(markup,{
    url:`https://wayground.com${path}`,runScripts:'dangerously',virtualConsole:console,
    beforeParse(window) { Object.defineProperty(window.navigator,'language',{ value:language }); },
  });
  dom.window.fetch=fetcher;
  t.after(()=>{dom.window.quizizzCheat?.stop();dom.window.close();assert.deepEqual(errors,[]);});
  dom.window.eval(bundle); return dom;
}

test('built bundle runs without Vue and highlights the correct shuffled option',async t=>{
  const dom=setup(t); const c=dom.window.quizizzCheat;
  assert.equal(await c.load(id),true);
  assert.equal(dom.window.document.querySelector('[data-quizizz-cheat-correct]')?.textContent,'B');
  assert.match(c.status(),/1 answer highlighted/);
});
test('auto-loads the quiz before starting a practice game',async t=>{
  let calls=0;
  const dom=setup(t,async()=>{calls++;return Response.json({questions:[q]});},`/join/quiz/${id}/start`);
  await tick(); assert.equal(calls,1); assert.match(dom.window.quizizzCheat.status(),/highlighted/);
});
test('re-running the bundle replaces observers and UI instead of duplicating them',async t=>{
  const dom=setup(t); const first=dom.window.quizizzCheat;
  await first.load(id); dom.window.eval(bundle);
  assert.equal(dom.window.document.querySelectorAll('#quizizz-cheat-panel').length,1);
  assert.equal(dom.window.document.querySelectorAll('#quizizz-cheat-highlights').length,1);
  assert.equal(dom.window.document.querySelectorAll('[data-quizizz-cheat-correct]').length,0);
  assert.notEqual(first,dom.window.quizizzCheat); assert.equal(await first.load(id),false);
});
test('responds to question changes and removes stale highlights',async t=>{
  const dom=setup(t); await dom.window.quizizzCheat.load(id);
  dom.window.document.querySelector('[data-testid="question-container-text"]').textContent='Next question';
  await tick(); assert.equal(dom.window.document.querySelectorAll('[data-quizizz-cheat-correct]').length,0);
  assert.match(dom.window.quizizzCheat.status(),/Waiting/);
});
test('handles a rejected request and allows a successful retry',async t=>{
  let calls=0;
  const dom=setup(t,async()=>{if(++calls===1)throw new Error('offline');return Response.json({questions:[q]});});
  assert.equal(await dom.window.quizizzCheat.load(id),false);
  assert.equal(await dom.window.quizizzCheat.load(id),true);
  assert.match(dom.window.quizizzCheat.status(),/highlighted/);
});
test('stopping removes the panel and markers and aborts the pending request',async t=>{
  let signal; let resolve;
  const dom=setup(t,async(_,options)=>{signal=options.signal;return new Promise(r=>{resolve=r;});});
  const c=dom.window.quizizzCheat; const pending=c.load(id); c.stop();
  assert.equal(signal.aborted,true); resolve(Response.json({questions:[q]}));
  assert.equal(await pending,false); assert.equal(dom.window.quizizzCheat,undefined);
  assert.equal(dom.window.document.querySelector('#quizizz-cheat-panel'),null);
  assert.equal(dom.window.document.querySelectorAll('[data-quizizz-cheat-correct]').length,0);
});
test('late responses cannot overwrite a newer quiz request',async t=>{
  let resolve;let calls=0;
  const dom=setup(t,async()=>{if(++calls===1)return new Promise(r=>{resolve=r;});return Response.json({questions:[q]});});
  const c=dom.window.quizizzCheat; const first=c.load(id);
  assert.equal(await c.load('5dd7238a077ddb001b22d6bd'),true);
  resolve(Response.json({questions:[]})); assert.equal(await first,false);
  assert.match(c.status(),/highlighted/);
});
test('userscript is self-contained and contains no third-party runtime loaders',async()=>{
  const script=await readFile(new URL('../dist/quizizz-cheat.user.js',import.meta.url),'utf8');
  assert.match(script,/@match\s+https:\/\/wayground.com\/\*/);
  assert.doesNotMatch(script,/@require|jquery|waitForKeyElements|raw\.githubusercontent/);
  assert.ok(script.endsWith(bundle));
});

test('typing in the panel cannot trigger the game keyboard shortcuts',t=>{
  const dom=setup(t); let shortcuts=0;
  for (const name of ['keydown','keyup','keypress'])
    dom.window.document.addEventListener(name,()=>{shortcuts++;});
  const input=dom.window.document.querySelector('#quizizz-cheat-panel').shadowRoot.querySelector('input');
  for (const name of ['keydown','keyup','keypress'])
    input.dispatchEvent(new dom.window.KeyboardEvent(name,{key:'5',bubbles:true,composed:true}));
  assert.equal(shortcuts,0);
});

test('Spanish locale translates the built panel, including API errors',async t=>{
  const dom=setup(t,async()=>new Response(null,{status:404}),'/join/game/test','es-EC');
  const host=dom.window.document.querySelector('#quizizz-cheat-panel');
  assert.equal(host.lang,'es');
  assert.equal(host.shadowRoot.querySelector('button[type="submit"]').textContent,'Cargar cuestionario');
  assert.equal(await dom.window.quizizzCheat.load(id),false);
  assert.equal(dom.window.quizizzCheat.status(),'Cuestionario no encontrado.');
});

test('English is used for other browser locales',async t=>{
  const dom=setup(t,async()=>new Response(null,{status:404}),'/join/game/test','fr-FR');
  const host=dom.window.document.querySelector('#quizizz-cheat-panel');
  assert.equal(host.lang,'en');
  assert.equal(host.shadowRoot.querySelector('button[type="submit"]').textContent,'Load quiz');
  assert.equal(await dom.window.quizizzCheat.load(id),false);
  assert.equal(dom.window.quizizzCheat.status(),'Quiz not found.');
});
