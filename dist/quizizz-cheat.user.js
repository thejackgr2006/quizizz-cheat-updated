// ==UserScript==
// @name         Practice Lens for Wayground
// @name:es      Practice Lens para Wayground
// @namespace    https://github.com/thejackgr2006/quizizz-cheat-updated
// @version      2.1.0
// @description  Review public Wayground (formerly Quizizz) practice quizzes with answer highlighting.
// @description:es Resalta las respuestas disponibles en cuestionarios públicos de práctica de Wayground (antes Quizizz).
// @author       thejackgr2006, gbaranski and contributors
// @license      GPL-3.0-or-later
// @match        https://wayground.com/*
// @match        https://*.wayground.com/*
// @match        https://quizizz.com/*
// @match        https://*.quizizz.com/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==
/*! Practice Lens 2.1.0 | Based on Quizizz-cheat by gbaranski and contributors | GPL-3.0-or-later | See LICENSE */
"use strict";
(() => {
  // src/messages.ts
  function browserLocale(language) {
    return language.toLowerCase().split(/[-_]/)[0] === "es" ? "es" : "en";
  }
  var messages = {
    en: {
      stop: "Close Practice Lens",
      input: "Public quiz link or ID",
      load: "Load quiz",
      hint: "Supports public single-choice and multiple-select practice questions.",
      ready: "Paste a public quiz link to get started.",
      invalidInput: "Enter a Quizizz or Wayground link, or a 24-character quiz ID.",
      invalidId: "Invalid quiz ID.",
      wrongSite: "Open Practice Lens on Wayground or Quizizz.",
      loading: "Loading quiz\u2026",
      waiting: "Quiz loaded. Waiting for a supported question\u2026",
      ambiguous: "The choices on this screen could not be matched reliably.",
      unsupported: "This question has no supported answers.",
      highlighted: (count) => count === 1 ? "1 answer highlighted." : `${count} answers highlighted.`,
      permission: "This quiz is unavailable. It may require permission or sign-in.",
      notFound: "Quiz not found.",
      rateLimited: "Too many requests. Wait before trying again.",
      http: (status) => `The quiz service returned HTTP ${status}.`,
      invalidJson: "The quiz service did not return valid JSON.",
      noQuestions: "The quiz service returned no accessible questions.",
      noAnswers: "This quiz does not provide supported MCQ or MSQ answers.",
      network: "Could not reach the quiz service. Try again.",
      timeout: "The request timed out. Try again."
    },
    es: {
      stop: "Cerrar Practice Lens",
      input: "Enlace o ID del cuestionario p\xFAblico",
      load: "Cargar cuestionario",
      hint: "Admite preguntas p\xFAblicas de opci\xF3n \xFAnica y selecci\xF3n m\xFAltiple.",
      ready: "Pega el enlace de un cuestionario p\xFAblico para empezar.",
      invalidInput: "Introduce un enlace de Quizizz o Wayground, o un ID de 24 caracteres.",
      invalidId: "ID de cuestionario inv\xE1lido.",
      wrongSite: "Abre Practice Lens en Wayground o Quizizz.",
      loading: "Cargando cuestionario\u2026",
      waiting: "Cuestionario cargado. Esperando una pregunta compatible\u2026",
      ambiguous: "No se pudieron identificar con seguridad las opciones de esta pantalla.",
      unsupported: "Esta pregunta no proporciona respuestas compatibles.",
      highlighted: (count) => count === 1 ? "1 respuesta resaltada." : `${count} respuestas resaltadas.`,
      permission: "El cuestionario no est\xE1 disponible. Puede requerir permiso o iniciar sesi\xF3n.",
      notFound: "Cuestionario no encontrado.",
      rateLimited: "Demasiadas solicitudes. Espera antes de reintentar.",
      http: (status) => `La API devolvi\xF3 HTTP ${status}.`,
      invalidJson: "La API no devolvi\xF3 JSON v\xE1lido.",
      noQuestions: "La API no proporcion\xF3 preguntas accesibles.",
      noAnswers: "Este cuestionario no proporciona respuestas MCQ o MSQ compatibles.",
      network: "No se pudo contactar con el servicio. Int\xE9ntalo de nuevo.",
      timeout: "La solicitud agot\xF3 el tiempo de espera. Int\xE9ntalo de nuevo."
    }
  };

  // src/core.ts
  var ID = /^[a-f\d]{24}$/i;
  var isSupportedHost = (host) => /^(?:[a-z\d-]+\.)*(?:quizizz|wayground)\.com$/i.test(host);
  function extractQuizId(input) {
    const value = input.trim();
    if (ID.test(value)) return value.toLowerCase();
    try {
      const url = new URL(value);
      if (url.protocol !== "https:" || !isSupportedHost(url.hostname)) return;
      const candidate = url.pathname.match(/\/(?:quiz|quizzes)\/([a-f\d]{24})(?:\/|$)/i)?.[1] ?? url.searchParams.get("quizId");
      if (candidate && ID.test(candidate)) return candidate.toLowerCase();
    } catch {
    }
  }
  function record(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value) ? value : void 0;
  }
  function extractQuestions(payload) {
    const root = record(payload);
    if (!root || root.success === false) return [];
    const data = record(root.data) ?? root;
    const quiz = record(data.quiz);
    const candidates = [
      record(quiz?.info)?.questions,
      quiz?.questions,
      data.questions,
      record(data.info)?.questions,
      root.questions
    ];
    const list = candidates.find(Array.isArray);
    if (!Array.isArray(list)) return [];
    return list.filter((q) => {
      const value = record(q);
      if (typeof value?._id !== "string") return false;
      const structure = record(value.structure);
      if (!structure || value.type !== void 0 && typeof value.type !== "string" || structure.kind !== void 0 && typeof structure.kind !== "string") return false;
      const isContent = (content) => {
        const item = record(content);
        return !!item && (item.text === void 0 || typeof item.text === "string") && (item.media === void 0 || Array.isArray(item.media) && item.media.every((media) => {
          const entry = record(media);
          return !!entry && (entry.url === void 0 || typeof entry.url === "string") && (entry.src === void 0 || typeof entry.src === "string");
        }));
      };
      return (structure.query === void 0 || isContent(structure.query)) && (structure.options === void 0 || Array.isArray(structure.options) && structure.options.every(isContent));
    });
  }
  function answerIndices(question) {
    const { options, answer, settings } = question.structure;
    const kind = (question.type ?? question.structure.kind ?? "MCQ").toUpperCase();
    if (!Array.isArray(options) || !options.length || settings?.hasCorrectAnswer === false || !["MCQ", "MSQ"].includes(kind)) return [];
    const raw = Array.isArray(answer) ? answer : [answer];
    if (!raw.length) return [];
    const indices = raw.map((value) => {
      if (typeof value === "number" && Number.isInteger(value)) return value;
      if (typeof value === "string") {
        const index = options.findIndex((option) => option._id === value || option.id === value);
        if (index >= 0) return index;
        if (/^(?:0|[1-9]\d*)$/.test(value)) return Number(value);
      }
      return -1;
    });
    if (indices.some((index) => index < 0 || index >= options.length)) return [];
    return [...new Set(indices)];
  }
  function normalize(value) {
    return value.normalize("NFKC").replace(/[\s\u200b-\u200d\ufeff]+/g, " ").trim().toLowerCase();
  }
  function contentText(content, doc) {
    const template = doc.createElement("template");
    template.innerHTML = content.text ?? "";
    return normalize(template.content.textContent ?? "");
  }
  function mediaKeys(content) {
    return (content.media ?? []).flatMap((media) => {
      const url = media.url ?? media.src;
      if (!url) return [];
      try {
        const parsed = new URL(url);
        return [parsed.origin + parsed.pathname];
      } catch {
        return [url];
      }
    });
  }
  function optionMatches(element, option, doc) {
    const textElement = element.querySelector('[data-testid="read-aloud-container"]');
    const text = normalize((textElement ?? element).textContent ?? "");
    const expected = contentText(option, doc);
    if (expected && text === expected) return true;
    const urls = Array.from(element.querySelectorAll("img")).flatMap((img) => {
      try {
        const url = new URL(img.src);
        return [url.origin + url.pathname];
      } catch {
        return [];
      }
    });
    return !expected && mediaKeys(option).some((key) => urls.includes(key));
  }
  function currentQuestion(doc, questions) {
    const query = doc.querySelector('[data-testid="question-container-text"]') ?? doc.querySelector(".question-text");
    if (!query) return;
    const text = normalize(query.textContent ?? "");
    if (!text) return;
    const matches = questions.filter((q) => q.structure.query && contentText(q.structure.query, doc) === text);
    if (matches.length === 1) return matches[0];
    const options = optionElements(doc);
    const exact = matches.filter((q) => q.structure.options?.length === options.length && q.structure.options.every((option) => options.some((el) => optionMatches(el, option, doc))));
    if (exact.length === 1) return exact[0];
  }
  function optionElements(doc) {
    const modern = doc.querySelectorAll(
      '[role="radiogroup"] [role="radio"], [role="group"] [role="checkbox"], .options-container [role="checkbox"]'
    );
    if (modern.length) return Array.from(modern);
    return Array.from(doc.querySelectorAll(
      ".options-container .option, .options-container [data-option-id]"
    ));
  }
  function matchingOptions(doc, question) {
    const indices = answerIndices(question);
    const options = question.structure.options ?? [];
    const elements = optionElements(doc);
    if (!indices.length || !elements.length) return [];
    const correct = [];
    for (const index of indices) {
      const option = options[index];
      const byId = elements.filter((el) => {
        const id = el.getAttribute("data-option-id");
        return id !== null && (id === option._id || id === option.id);
      });
      const matches = byId.length ? byId : elements.filter((el) => optionMatches(el, option, doc));
      if (matches.length !== 1) return [];
      const sameContent = options.filter((other) => contentText(other, doc) === contentText(option, doc) && JSON.stringify(mediaKeys(other)) === JSON.stringify(mediaKeys(option)));
      if (sameContent.length > 1 && byId.length !== 1) return [];
      correct.push(matches[0]);
    }
    return [...new Set(correct)];
  }
  async function fetchQuestions(quizId, origin, fetcher, signal, locale = "es") {
    const copy = messages[locale];
    if (!ID.test(quizId)) throw new Error(copy.invalidId);
    const url = new URL(origin);
    if (url.protocol !== "https:" || !isSupportedHost(url.hostname))
      throw new Error(copy.wrongSite);
    const response = await fetcher(`${url.origin}/_api/main/quiz/${quizId}`, {
      credentials: "same-origin",
      signal,
      headers: { Accept: "application/json" }
    });
    if (!response.ok) {
      if ([401, 403].includes(response.status))
        throw new Error(copy.permission);
      if (response.status === 404) throw new Error(copy.notFound);
      if (response.status === 429) throw new Error(copy.rateLimited);
      throw new Error(copy.http(response.status));
    }
    let payload;
    try {
      payload = await response.json();
    } catch {
      throw new Error(copy.invalidJson);
    }
    const questions = extractQuestions(payload);
    if (!questions.length) throw new Error(copy.noQuestions);
    if (!questions.some((q) => answerIndices(q).length))
      throw new Error(copy.noAnswers);
    return questions;
  }

  // src/index.ts
  function start(win = window) {
    win.quizizzCheat?.stop();
    const doc = win.document;
    const locale = browserLocale(win.navigator.language);
    const copy = messages[locale];
    const host = doc.createElement("div");
    host.id = "quizizz-cheat-panel";
    host.lang = locale;
    host.style.cssText = "position:fixed;right:12px;bottom:12px;z-index:2147483647;max-width:min(340px,calc(100vw - 24px))";
    const shadow = host.attachShadow({ mode: "open" });
    for (const name of ["keydown", "keyup", "keypress", "click"])
      host.addEventListener(name, (event) => event.stopPropagation());
    shadow.innerHTML = `<style>
    :host{font:13px/1.45 system-ui,sans-serif;color:#f4f5fa;color-scheme:dark}
    section{background:#171b28;border:1px solid #626b85;border-top:3px solid #76e4ad;border-radius:12px;padding:12px;box-shadow:0 4px 24px #0006}
    header{display:flex;justify-content:space-between;gap:16px;align-items:center}strong{font-size:15px}
    p{margin:8px 0}input{box-sizing:border-box;width:100%;padding:8px;background:#242a3b;color:#fff;border:1px solid #69738d;border-radius:6px}
    button{cursor:pointer;background:#a0efbf;color:#12291d;font-weight:600;border:0;border-radius:6px;padding:7px 12px;margin-top:8px}
    button:disabled{cursor:wait;opacity:.7}
    #stop{background:transparent;color:#f4f5fa;margin:0;font-size:18px;padding:0 4px}small{display:block;margin-top:8px;color:#c3cbdf}
  </style><section aria-label="Practice Lens">
    <header><strong>Practice Lens</strong><button id="stop" title="${copy.stop}" aria-label="${copy.stop}">\xD7</button></header>
    <p id="status" role="status" aria-live="polite"></p>
    <form><input aria-label="${copy.input}" placeholder="${copy.input}" autocomplete="off" spellcheck="false" />
    <button type="submit">${copy.load}</button></form>
    <small>${copy.hint}</small>
  </section>`;
    (doc.body ?? doc.documentElement).append(host);
    const status = shadow.querySelector("#status");
    const input = shadow.querySelector("input");
    const button = shadow.querySelector('button[type="submit"]');
    const style = doc.createElement("style");
    style.id = "quizizz-cheat-highlights";
    style.textContent = '[data-quizizz-cheat-correct="true"]{outline:4px solid #22c55e!important;outline-offset:-4px!important;box-shadow:inset 0 0 0 3px #22c55e!important}';
    (doc.head ?? doc.documentElement).append(style);
    let questions = [];
    let highlights = [];
    let stopped = false;
    let pending = false;
    let request = 0;
    let activeId = "";
    let aborter;
    const setStatus = (text) => {
      if (status.textContent !== text) status.textContent = text;
    };
    const clear = () => {
      for (const element of highlights) element.removeAttribute("data-quizizz-cheat-correct");
      highlights = [];
    };
    function render() {
      if (stopped || !questions.length) return;
      const question = currentQuestion(doc, questions);
      if (!question) {
        clear();
        setStatus(copy.waiting);
        return;
      }
      const matches = matchingOptions(doc, question);
      if (!matches.length) {
        clear();
        setStatus(answerIndices(question).length ? copy.ambiguous : copy.unsupported);
        return;
      }
      if (matches.length !== highlights.length || matches.some((el) => !highlights.includes(el))) {
        clear();
        highlights = matches;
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
      win.queueMicrotask(() => {
        pending = false;
        if (!stopped) {
          discover();
          render();
        }
      });
    });
    observer.observe(doc.body ?? doc.documentElement, { childList: true, characterData: true, subtree: true });
    async function load(value) {
      if (stopped) return false;
      const id = extractQuizId(value);
      if (!id) {
        setStatus(copy.invalidInput);
        return false;
      }
      const generation = ++request;
      aborter?.abort();
      const currentAborter = new win.AbortController();
      aborter = currentAborter;
      const timeout = win.setTimeout(() => currentAborter.abort(), 12e3);
      clear();
      questions = [];
      activeId = id;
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
      if (id && id !== activeId) {
        input.value = win.location.href;
        void load(input.value);
      }
    }
    const interval = win.setInterval(() => {
      discover();
      render();
    }, 1e3);
    const controller = {
      version: "2.1.0",
      load,
      status: () => status.textContent ?? "",
      stop() {
        if (stopped) return;
        stopped = true;
        request++;
        aborter?.abort();
        observer.disconnect();
        win.clearInterval(interval);
        clear();
        host.remove();
        style.remove();
        if (win.quizizzCheat === controller) delete win.quizizzCheat;
      }
    };
    win.quizizzCheat = controller;
    shadow.querySelector("#stop").addEventListener("click", () => controller.stop());
    shadow.querySelector("form").addEventListener("submit", (event) => {
      event.preventDefault();
      void load(input.value);
    });
    setStatus(copy.ready);
    if (!isSupportedHost(win.location.hostname) || win.location.protocol !== "https:")
      setStatus(copy.wrongSite);
    else discover();
    return controller;
  }
  if (typeof window !== "undefined" && typeof document !== "undefined") start();
})();
