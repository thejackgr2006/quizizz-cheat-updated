/*
 * Practice Lens, derived from Quizizz-cheat by gbaranski.
 * Copyright (C) gbaranski and contributors. GPL-3.0-or-later; see LICENSE.
 * Source: https://github.com/thejackgr2006/quizizz-cheat-updated
 */
import { answerIndices, currentQuestion, extractQuizId, fetchQuestions,
  isSupportedHost, matchingOptions } from "./core.ts";
import { browserLocale, messages } from "./messages.ts";
import type { Controller, QuizQuestion } from "./types.ts";

declare const PRACTICE_LENS_VERSION: string;

export function start(win: Window & typeof globalThis = window): Controller {
  win.quizizzCheat?.stop();
  const doc = win.document;
  const locale = browserLocale(win.navigator.language);
  const copy = messages[locale];
  const host = doc.createElement("div");
  host.id = "quizizz-cheat-panel";
  host.lang = locale;
  host.style.cssText = "position:fixed;right:12px;bottom:12px;z-index:2147483647;max-width:min(340px,calc(100vw - 24px))";
  const shadow = host.attachShadow({ mode: "open" });
  // The game listens for number keys globally. Shadow DOM retargets input events
  // to the host, so prevent typing a quiz URL from accidentally submitting answers.
  for (const name of ["keydown", "keyup", "keypress", "click"])
    host.addEventListener(name, event => event.stopPropagation());
  shadow.innerHTML = `<style>
    :host{font:13px/1.45 system-ui,sans-serif;color:#f4f5fa;color-scheme:dark}
    section{background:#171b28;border:1px solid #626b85;border-top:3px solid #76e4ad;border-radius:12px;padding:12px;box-shadow:0 4px 24px #0006}
    header{display:flex;justify-content:space-between;gap:16px;align-items:center}strong{font-size:15px}
    p{margin:8px 0}input{box-sizing:border-box;width:100%;padding:8px;background:#242a3b;color:#fff;border:1px solid #69738d;border-radius:6px}
    button{cursor:pointer;background:#a0efbf;color:#12291d;font-weight:600;border:0;border-radius:6px;padding:7px 12px;margin-top:8px}
    button:disabled{cursor:wait;opacity:.7}
    #stop{background:transparent;color:#f4f5fa;margin:0;font-size:18px;padding:0 4px}small{display:block;margin-top:8px;color:#c3cbdf}
  </style><section aria-label="Practice Lens">
    <header><strong>Practice Lens</strong><button id="stop" title="${copy.stop}" aria-label="${copy.stop}">×</button></header>
    <p id="status" role="status" aria-live="polite"></p>
    <form><input aria-label="${copy.input}" placeholder="${copy.input}" autocomplete="off" spellcheck="false" />
    <button type="submit">${copy.load}</button></form>
    <small>${copy.hint}</small>
  </section>`;
  (doc.body ?? doc.documentElement).append(host);
  const status = shadow.querySelector<HTMLParagraphElement>("#status")!;
  const input = shadow.querySelector<HTMLInputElement>("input")!;
  const button = shadow.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const style = doc.createElement("style");
  style.id = "quizizz-cheat-highlights";
  style.textContent = '[data-quizizz-cheat-correct="true"]{outline:4px solid #22c55e!important;outline-offset:-4px!important;box-shadow:inset 0 0 0 3px #22c55e!important}';
  (doc.head ?? doc.documentElement).append(style);
  let questions: QuizQuestion[] = [];
  let highlights: HTMLElement[] = [];
  let stopped = false;
  let pending = false;
  let request = 0;
  let activeId = "";
  let aborter: AbortController | undefined;
  const setStatus = (text: string) => { if (status.textContent !== text) status.textContent = text; };
  const clear = () => {
    for (const element of highlights) element.removeAttribute("data-quizizz-cheat-correct");
    highlights = [];
  };

  function render() {
    if (stopped || !questions.length) return;
    const question = currentQuestion(doc, questions);
    if (!question) { clear(); setStatus(copy.waiting); return; }
    const matches = matchingOptions(doc, question);
    if (!matches.length) {
      clear();
      setStatus(answerIndices(question).length ? copy.ambiguous : copy.unsupported);
      return;
    }
    if (matches.length !== highlights.length || matches.some(el => !highlights.includes(el))) {
      clear(); highlights = matches;
    }
    for (const element of highlights) {
      if (element.getAttribute("data-quizizz-cheat-correct") !== "true")
        element.setAttribute("data-quizizz-cheat-correct", "true");
    }
    setStatus(copy.highlighted(matches.length));
  }

  const observer = new win.MutationObserver(() => {
    if (pending || stopped) return;
    pending = true;
    win.queueMicrotask(() => { pending = false; if (!stopped) { discover(); render(); } });
  });
  // Observe structure/text only: our highlight attributes cannot retrigger the observer.
  observer.observe(doc.body ?? doc.documentElement, { childList: true, characterData: true, subtree: true });

  async function load(value: string): Promise<boolean> {
    if (stopped) return false;
    const id = extractQuizId(value);
    if (!id) { setStatus(copy.invalidInput); return false; }
    const generation = ++request;
    aborter?.abort();
    const currentAborter = new win.AbortController();
    aborter = currentAborter;
    const timeout = win.setTimeout(() => currentAborter.abort(), 12000);
    clear(); questions = []; activeId = id;
    button.disabled = true;
    setStatus(copy.loading);
    try {
      const result = await fetchQuestions(id, win.location.origin, win.fetch.bind(win), currentAborter.signal, locale);
      if (stopped || generation !== request) return false;
      questions = result;
      render();
      return true;
    } catch (error) {
      if (stopped || generation !== request) return false;
      if (currentAborter.signal.aborted) setStatus(copy.timeout);
      else if (error instanceof Error && !(error instanceof TypeError)) setStatus(error.message);
      else setStatus(copy.network);
      return false;
    } finally {
      win.clearTimeout(timeout);
      if (generation === request && !stopped) button.disabled = false;
    }
  }

  function discover() {
    const id = extractQuizId(win.location.href);
    if (id && id !== activeId) { input.value = win.location.href; void load(input.value); }
  }

  const interval = win.setInterval(() => { discover(); render(); }, 1000);
  const controller: Controller = {
    version: PRACTICE_LENS_VERSION, load,
    status: () => status.textContent ?? "",
    stop() {
      if (stopped) return;
      stopped = true; request++; aborter?.abort();
      observer.disconnect(); win.clearInterval(interval); clear(); host.remove(); style.remove();
      if (win.quizizzCheat === controller) delete win.quizizzCheat;
    },
  };
  win.quizizzCheat = controller;
  shadow.querySelector("#stop")!.addEventListener("click", () => controller.stop());
  shadow.querySelector("form")!.addEventListener("submit", event => {
    event.preventDefault(); void load(input.value);
  });
  setStatus(copy.ready);
  if (!isSupportedHost(win.location.hostname) || win.location.protocol !== "https:")
    setStatus(copy.wrongSite);
  else discover();
  return controller;
}

if (typeof window !== "undefined" && typeof document !== "undefined") start();
