import { answerIndices, extractQuestions, fetchQuestions } from '../src/core.ts';

// Public example linked by upstream issue #64. No user credentials are used.
const id = process.argv[2] ?? '5dd7238a077ddb001b22d6bc';
const origin = 'https://wayground.com';
try {
  const questions = await fetchQuestions(id, origin, fetch, AbortSignal.timeout(15000));
  const summary = {
    checkedAt: new Date().toISOString(), url: `${origin}/_api/main/quiz/${id}`,
    questions: questions.length,
    compatibleQuestions: questions.filter(q => answerIndices(q).length).length,
    malformedQuestions: questions.filter(q => extractQuestions({ questions: [q] }).length !== 1).length,
  };
  if (!summary.compatibleQuestions || summary.malformedQuestions) throw new Error('Live API contract failed.');
  console.log(JSON.stringify(summary, null, 2));
} catch (error) { console.error(error.message); process.exitCode = 1; }
