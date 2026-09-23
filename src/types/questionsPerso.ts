import type { PalierKey } from "@/types/questions";

export type ModeQuestionPerso = "tuPreferes" | "action" | "verite" | "tribunal";

export interface QuestionPerso {
  id: string;
  mode: ModeQuestionPerso;
  palier: PalierKey;
  texte: string;
  choixA?: string;
  choixB?: string;
}

export const LONGUEUR_MAX_TEXTE = 200;
export const LONGUEUR_MAX_CHOIX = 60;

export const LABELS_MODE: Record<ModeQuestionPerso, string> = {
  tuPreferes: "Tu Préfères",
  action: "Action ou Vérité — Action",
  verite: "Action ou Vérité — Vérité",
  tribunal: "Le Tribunal des Dilemmes",
};
