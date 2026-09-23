import { createAudioPlayer } from "expo-audio";

const bipAttention = require("../../assets/sons/bip-attention.wav");
const bipFin = require("../../assets/sons/bip-fin.wav");

// Lecture "fire and forget" : un lecteur jetable par déclenchement, pour ne
// jamais bloquer le timer si le son échoue à charger (silencieux en cas d'erreur).
export function jouerAlerteTimer(sonActif: boolean, type: "attention" | "fin") {
  if (!sonActif) return;
  try {
    const lecteur = createAudioPlayer(type === "attention" ? bipAttention : bipFin);
    lecteur.play();
  } catch {
    // pas de son disponible sur cette plateforme : la vibration (Haptics) suffit
  }
}
