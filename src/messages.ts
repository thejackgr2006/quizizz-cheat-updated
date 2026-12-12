// SPDX-License-Identifier: GPL-3.0-or-later
export type Locale = "en" | "es";

export function browserLocale(language: string): Locale {
  return language.toLowerCase().split(/[-_]/)[0] === "es" ? "es" : "en";
}

export const messages = {
  en: {
    stop: "Close Practice Lens",
    input: "Public quiz link or ID",
    load: "Load quiz",
    hint: "Supports public single-choice and multiple-select practice questions.",
    ready: "Paste a public quiz link to get started.",
    invalidInput: "Enter a Quizizz or Wayground link, or a 24-character quiz ID.",
    invalidId: "Invalid quiz ID.",
    wrongSite: "Open Practice Lens on Wayground or Quizizz.",
    loading: "Loading quiz…",
    waiting: "Quiz loaded. Waiting for a supported question…",
    ambiguous: "The choices on this screen could not be matched reliably.",
    unsupported: "This question has no supported answers.",
    highlighted: (count: number) => count === 1 ? "1 answer highlighted." : `${count} answers highlighted.`,
    permission: "This quiz is unavailable. It may require permission or sign-in.",
    notFound: "Quiz not found.",
    rateLimited: "Too many requests. Wait before trying again.",
    http: (status: number) => `The quiz service returned HTTP ${status}.`,
    invalidJson: "The quiz service did not return valid JSON.",
    noQuestions: "The quiz service returned no accessible questions.",
    noAnswers: "This quiz does not provide supported MCQ or MSQ answers.",
    network: "Could not reach the quiz service. Try again.",
    timeout: "The request timed out. Try again.",
  },
  es: {
    stop: "Cerrar Practice Lens",
    input: "Enlace o ID del cuestionario público",
    load: "Cargar cuestionario",
    hint: "Admite preguntas públicas de opción única y selección múltiple.",
    ready: "Pega el enlace de un cuestionario público para empezar.",
    invalidInput: "Introduce un enlace de Quizizz o Wayground, o un ID de 24 caracteres.",
    invalidId: "ID de cuestionario inválido.",
    wrongSite: "Abre Practice Lens en Wayground o Quizizz.",
    loading: "Cargando cuestionario…",
    waiting: "Cuestionario cargado. Esperando una pregunta compatible…",
    ambiguous: "No se pudieron identificar con seguridad las opciones de esta pantalla.",
    unsupported: "Esta pregunta no proporciona respuestas compatibles.",
    highlighted: (count: number) => count === 1 ? "1 respuesta resaltada." : `${count} respuestas resaltadas.`,
    permission: "El cuestionario no está disponible. Puede requerir permiso o iniciar sesión.",
    notFound: "Cuestionario no encontrado.",
    rateLimited: "Demasiadas solicitudes. Espera antes de reintentar.",
    http: (status: number) => `La API devolvió HTTP ${status}.`,
    invalidJson: "La API no devolvió JSON válido.",
    noQuestions: "La API no proporcionó preguntas accesibles.",
    noAnswers: "Este cuestionario no proporciona respuestas MCQ o MSQ compatibles.",
    network: "No se pudo contactar con el servicio. Inténtalo de nuevo.",
    timeout: "La solicitud agotó el tiempo de espera. Inténtalo de nuevo.",
  },
} satisfies Record<Locale, Record<string, string | ((value: number) => string)>>;
