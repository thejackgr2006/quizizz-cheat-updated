// Derived from gbaranski/quizizz-cheat. GPL-3.0-or-later; see LICENSE.
export interface QuizContent {
  _id?: string;
  id?: string;
  text?: string;
  media?: { url?: string; src?: string }[];
}

export interface QuizQuestion {
  _id: string;
  type?: string;
  structure: {
    kind?: string;
    query?: QuizContent;
    options?: QuizContent[];
    answer?: unknown;
    settings?: { hasCorrectAnswer?: boolean };
  };
}

export interface Controller {
  version: string;
  load(input: string): Promise<boolean>;
  stop(): void;
  status(): string;
}

declare global {
  interface Window {
    quizizzCheat?: Controller;
  }
}
