// Derived from gbaranski/quizizz-cheat. GPL-3.0-or-later; see LICENSE.
import type { QuizContent, QuizQuestion } from "./types.ts";

const ID = /^[a-f\d]{24}$/i;
export const isSupportedHost = (host: string): boolean =>
  /^(?:[a-z\d-]+\.)*(?:quizizz|wayground)\.com$/i.test(host);

export function extractQuizId(input: string): string | undefined {
  const value = input.trim();
  if (ID.test(value)) return value.toLowerCase();
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || !isSupportedHost(url.hostname)) return;
    const candidate = url.pathname.match(/\/(?:quiz|quizzes)\/([a-f\d]{24})(?:\/|$)/i)?.[1]
      ?? url.searchParams.get("quizId");
    if (candidate && ID.test(candidate)) return candidate.toLowerCase();
  } catch { /* Input validation result. */ }
}

function record(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown> : undefined;
}

export function extractQuestions(payload: unknown): QuizQuestion[] {
  const root = record(payload);
  if (!root || root.success === false) return [];
  const data = record(root.data) ?? root;
  const quiz = record(data.quiz);
  const candidates = [record(quiz?.info)?.questions, quiz?.questions, data.questions,
    record(data.info)?.questions, root.questions];
  const list = candidates.find(Array.isArray);
  if (!Array.isArray(list)) return [];
  return list.filter((q): q is QuizQuestion => {
    const value = record(q);
    if (typeof value?._id !== "string") return false;
    const structure = record(value.structure);
    if (!structure || (value.type !== undefined && typeof value.type !== "string")
      || (structure.kind !== undefined && typeof structure.kind !== "string")) return false;
    const isContent = (content: unknown) => {
      const item = record(content);
      return !!item && (item.text === undefined || typeof item.text === "string")
        && (item.media === undefined || (Array.isArray(item.media) && item.media.every(media => {
          const entry = record(media);
          return !!entry && (entry.url === undefined || typeof entry.url === "string")
            && (entry.src === undefined || typeof entry.src === "string");
        })));
    };
    return (structure.query === undefined || isContent(structure.query))
      && (structure.options === undefined || (Array.isArray(structure.options)
        && structure.options.every(isContent)));
  });
}

export function answerIndices(question: QuizQuestion): number[] {
  const { options, answer, settings } = question.structure;
  const kind = (question.type ?? question.structure.kind ?? "MCQ").toUpperCase();
  if (!Array.isArray(options) || !options.length || settings?.hasCorrectAnswer === false
      || !["MCQ", "MSQ"].includes(kind)) return [];
  const raw = Array.isArray(answer) ? answer : [answer];
  if (!raw.length) return [];
  const indices = raw.map(value => {
    if (typeof value === "number" && Number.isInteger(value)) return value;
    if (typeof value === "string") {
      const index = options.findIndex(option => option._id === value || option.id === value);
      if (index >= 0) return index;
      if (/^(?:0|[1-9]\d*)$/.test(value)) return Number(value);
    }
    return -1;
  });
  if (indices.some(index => index < 0 || index >= options.length)) return [];
  return [...new Set(indices)];
}

export function normalize(value: string): string {
  return value.normalize("NFKC").replace(/[\s\u200b-\u200d\ufeff]+/g, " ").trim().toLowerCase();
}

export function contentText(content: QuizContent, doc: Document): string {
  const template = doc.createElement("template");
  template.innerHTML = content.text ?? "";
  return normalize(template.content.textContent ?? "");
}

function mediaKeys(content: QuizContent): string[] {
  return (content.media ?? []).flatMap(media => {
    const url = media.url ?? media.src;
    if (!url) return [];
    try { const parsed = new URL(url); return [parsed.origin + parsed.pathname]; }
    catch { return [url]; }
  });
}

export function optionMatches(element: HTMLElement, option: QuizContent, doc: Document): boolean {
  const textElement = element.querySelector('[data-testid="read-aloud-container"]');
  // The UI appends a keyboard shortcut outside the answer's text container.
  const text = normalize((textElement ?? element).textContent ?? "");
  const expected = contentText(option, doc);
  if (expected && text === expected) return true;
  const urls = Array.from(element.querySelectorAll("img")).flatMap(img => {
    try { const url = new URL(img.src); return [url.origin + url.pathname]; }
    catch { return []; }
  });
  return !expected && mediaKeys(option).some(key => urls.includes(key));
}

export function currentQuestion(doc: Document, questions: QuizQuestion[]): QuizQuestion | undefined {
  const query = doc.querySelector('[data-testid="question-container-text"]')
    ?? doc.querySelector(".question-text");
  if (!query) return;
  const text = normalize(query.textContent ?? "");
  if (!text) return;
  const matches = questions.filter(q => q.structure.query
    && contentText(q.structure.query, doc) === text);
  if (matches.length === 1) return matches[0];
  const options = optionElements(doc);
  const exact = matches.filter(q => q.structure.options?.length === options.length
    && q.structure.options.every(option => options.some(el => optionMatches(el, option, doc))));
  if (exact.length === 1) return exact[0];
}

export function optionElements(doc: Document): HTMLElement[] {
  const modern = doc.querySelectorAll<HTMLElement>(
    '[role="radiogroup"] [role="radio"], [role="group"] [role="checkbox"], .options-container [role="checkbox"]'
  );
  if (modern.length) return Array.from(modern);
  return Array.from(doc.querySelectorAll<HTMLElement>(
    '.options-container .option, .options-container [data-option-id]'
  ));
}

export function matchingOptions(doc: Document, question: QuizQuestion): HTMLElement[] {
  const indices = answerIndices(question);
  const options = question.structure.options ?? [];
  const elements = optionElements(doc);
  if (!indices.length || !elements.length) return [];
  const correct: HTMLElement[] = [];
  for (const index of indices) {
    const option = options[index];
    const byId = elements.filter(el => {
      const id = el.getAttribute("data-option-id");
      return id !== null && (id === option._id || id === option.id);
    });
    const matches = byId.length ? byId : elements.filter(el => optionMatches(el, option, doc));
    if (matches.length !== 1) return [];
    const sameContent = options.filter(other => contentText(other, doc) === contentText(option, doc)
      && JSON.stringify(mediaKeys(other)) === JSON.stringify(mediaKeys(option)));
    if (sameContent.length > 1 && byId.length !== 1) return [];
    correct.push(matches[0]);
  }
  return [...new Set(correct)];
}

export async function fetchQuestions(
  quizId: string, origin: string, fetcher: typeof fetch, signal?: AbortSignal,
): Promise<QuizQuestion[]> {
  if (!ID.test(quizId)) throw new Error("ID de cuestionario inválido.");
  const url = new URL(origin);
  if (url.protocol !== "https:" || !isSupportedHost(url.hostname))
    throw new Error("Abre el script en Quizizz o Wayground.");
  const response = await fetcher(`${url.origin}/_api/main/quiz/${quizId}`, {
    credentials: "same-origin", signal, headers: { Accept: "application/json" },
  });
  if (!response.ok) {
    if ([401, 403].includes(response.status))
      throw new Error("El cuestionario requiere permiso o iniciar sesión; no se puede leer.");
    if (response.status === 404) throw new Error("Cuestionario no encontrado.");
    if (response.status === 429) throw new Error("Demasiadas solicitudes. Espera antes de reintentar.");
    throw new Error(`La API devolvió HTTP ${response.status}.`);
  }
  let payload: unknown;
  try { payload = await response.json(); }
  catch { throw new Error("La API no devolvió JSON válido."); }
  const questions = extractQuestions(payload);
  if (!questions.length) throw new Error("La API no proporcionó preguntas accesibles.");
  if (!questions.some(q => answerIndices(q).length))
    throw new Error("Este cuestionario no expone respuestas MCQ/MSQ compatibles.");
  return questions;
}
