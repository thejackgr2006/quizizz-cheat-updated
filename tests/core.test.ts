import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { answerIndices, contentText, currentQuestion, extractQuestions, extractQuizId,
  fetchQuestions, isSupportedHost, matchingOptions, normalize } from '../src/core.ts';

const id = '5dd7238a077ddb001b22d6bc';
const question = (answer: unknown = 0) => ({ _id: 'q1', type: 'MCQ', structure: {
  query: { text: '<p>2 &amp; 2?</p>' },
  options: [{ id: 'a', text: '<p>4</p>' }, { id: 'b', text: '<p>3</p>' }], answer,
} });
function page(options = ['3', '4']) {
  return new JSDOM(`<div data-testid="question-container-text"><p>2 &amp; 2?</p></div>
    <div role="radiogroup">${options.map((text,i) => `<div role="radio"><div data-testid="read-aloud-container"><p>${text}</p></div><span>${i+1}</span></div>`).join('')}</div>`);
}

test('accepts current and legacy quiz URLs, subdomains and raw IDs', () => {
  for (const url of [id, `https://wayground.com/join/quiz/${id}/start?studentShare=true`,
    `https://quizizz.com/admin/quiz/${id}/example`, `https://www.wayground.com/quiz/${id}`,
    `https://wayground.com/join?quizId=${id}`]) assert.equal(extractQuizId(url), id);
});
test('rejects lookalike domains, insecure URLs, game hashes and invalid IDs', () => {
  for (const url of [`https://wayground.com.evil.com/quiz/${id}`, `http://wayground.com/quiz/${id}`,
    `https://evil.com/?quizId=${id}`, 'javascript:alert(1)', '123456',
    'https://wayground.com/join/game/roomHash', `https://wayground.com/quiz/${id}oops`])
    assert.equal(extractQuizId(url), undefined);
  assert.equal(isSupportedHost('evilwayground.com'), false);
});
test('reads current public API and legacy response envelopes', () => {
  const q = question();
  for (const payload of [{data:{quiz:{info:{questions:[q]}}}}, {data:{quiz:{questions:[q]}}},
    {data:{questions:[q]}}, {questions:[q]}]) assert.deepEqual(extractQuestions(payload), [q]);
});
test('rejects failed and malformed API records before rendering', () => {
  for (const payload of [null, {}, {success:false,questions:[question()]},
    {questions:[null, {}, {_id:'q',structure:{options:[null]}},
      {_id:'q',type:3,structure:{}}, {_id:'q',structure:{query:{text:4}}}]}])
    assert.deepEqual(extractQuestions(payload), []);
});
test('index zero is a correct answer', () => assert.deepEqual(answerIndices(question(0)), [0]));
test('supports multiple answers, option IDs, numeric strings and deduplication', () => {
  const q = question([0, 1, 0]); q.type = 'MSQ';
  assert.deepEqual(answerIndices(q), [0,1]);
  assert.deepEqual(answerIndices(question('a')), [0]);
  assert.deepEqual(answerIndices(question('1')), [1]);
});
test('never guesses absent, invalid, poll or open-ended answers', () => {
  for (const answer of [undefined, null, [], -1, 99, 0.5, true, {}, [0,99]])
    { const q = question(); q.structure.answer = answer; assert.deepEqual(answerIndices(q), []); }
  const q = question(); delete q.structure.answer;
  assert.deepEqual(answerIndices(q), []);
  q.structure.answer = 0; q.type = 'POLL'; assert.deepEqual(answerIndices(q), []);
  q.type = 'MCQ'; q.structure.settings = {hasCorrectAnswer:false};
  assert.deepEqual(answerIndices(q), []);
});
test('matches shuffled options and ignores the appended keyboard shortcut', () => {
  const dom = page();
  assert.equal(currentQuestion(dom.window.document,[question()])?._id,'q1');
  const matches = matchingOptions(dom.window.document, question());
  assert.equal(matches.length,1);
  assert.equal(matches[0].querySelector('p')?.textContent,'4');
  dom.window.close();
});
test('matches multiple correct options in an MSQ checkbox group', () => {
  const dom = new JSDOM('<div data-testid="question-container-text">Choose primes</div>'
    + '<div role="group"><div role="checkbox">4</div><div role="checkbox">3</div><div role="checkbox">2</div></div>');
  const q = {_id:'msq', type:'MSQ', structure:{query:{text:'Choose primes'},
    options:[{text:'2'},{text:'3'},{text:'4'}],answer:[0,1]}};
  assert.equal(currentQuestion(dom.window.document,[q])?._id,'msq');
  assert.deepEqual(matchingOptions(dom.window.document,q).map(el=>el.textContent),['2','3']);
  dom.window.close();
});
test('normalizes HTML entities, whitespace and unicode without evaluating HTML', () => {
  const dom = page();
  assert.equal(contentText({text:'<p>A&nbsp; &amp; B</p>'}, dom.window.document),'a & b');
  assert.equal(normalize('  Ａ\u200b B\n'),'a b'); dom.window.close();
});
test('skips ambiguous duplicated question text', () => {
  const dom = page(); assert.equal(currentQuestion(dom.window.document,[question(),question(1)]),undefined);
  dom.window.close();
});
test('does not highlight duplicate answer labels without option IDs', () => {
  const dom = page(['4','4']); const q = question(); q.structure.options[1].text = '4';
  assert.deepEqual(matchingOptions(dom.window.document,q),[]); dom.window.close();
});
test('stable option IDs can disambiguate duplicate labels', () => {
  const dom = page(['4','4']); const q = question(); q.structure.options[1].text = '4';
  const els=dom.window.document.querySelectorAll('[role="radio"]');
  els[0].setAttribute('data-option-id','b'); els[1].setAttribute('data-option-id','a');
  assert.deepEqual(matchingOptions(dom.window.document,q),[els[1]]); dom.window.close();
});
test('matches image options by URL, including resized images', () => {
  const dom = page(['','']); const q=question();
  q.structure.options=[{text:'',media:[{url:'https://example.com/right.png?original=1'}]},
    {text:'',media:[{url:'https://example.com/wrong.png'}]}];
  const els=dom.window.document.querySelectorAll('[role="radio"]');
  els[1].innerHTML='<img src="https://example.com/right.png?w=200">';
  assert.deepEqual(matchingOptions(dom.window.document,q),[els[1]]); dom.window.close();
});
test('fetch uses the current same-origin quiz endpoint', async () => {
  let request;
  const qs = await fetchQuestions(id,'https://wayground.com',async (url,options) => {
    request={url,options}; return Response.json({data:{quiz:{info:{questions:[question()]}}}});
  });
  assert.equal(qs.length,1); assert.equal(request.url,`https://wayground.com/_api/main/quiz/${id}`);
  assert.equal(request.options.credentials,'same-origin');
});
for (const [status,message] of [[401,/permiso/],[403,/permiso/],[404,/encontrado/],[429,/Demasiadas/],[500,/HTTP 500/]]) {
  test(`handles HTTP ${status} without parsing an error page as questions`, async () => {
    await assert.rejects(fetchQuestions(id,'https://wayground.com',async()=>new Response('error',{status})),message);
  });
}
test('reports malformed JSON, empty answers and API business errors', async () => {
  await assert.rejects(fetchQuestions(id,'https://wayground.com',async()=>new Response('<html>')),/JSON/);
  await assert.rejects(fetchQuestions(id,'https://wayground.com',async()=>Response.json({data:{}})),/preguntas/);
  await assert.rejects(fetchQuestions(id,'https://wayground.com',async()=>Response.json({questions:[question([])]})),/MCQ/);
});
test('propagates abort and refuses unsupported origins before making requests', async () => {
  const aborter = new AbortController(); aborter.abort();
  await assert.rejects(fetchQuestions(id,'https://wayground.com',async(_,options)=>{
    options.signal.throwIfAborted(); return Response.json({});
  },aborter.signal),{name:'AbortError'});
  await assert.rejects(fetchQuestions(id,'https://evil.com',async()=>{throw new Error('called');}),/Quizizz/);
});
