import { useCallback, useState } from "react";
import type { PalierKey } from "@/types/questions";

const ORDRE_PALIERS: PalierKey[] = ["palier1", "palier2", "palier3", "palier4"];
const TOURS_PAR_PALIER_DEFAUT = 10;

export type ModePalier = "auto" | "manuel";

interface EtatProgression {
  tour: number;
  palierIndex: number;
  mode: ModePalier;
}

export function useProgressionPalier(
  toursParPalier: number = TOURS_PAR_PALIER_DEFAUT,
  palierInitial?: PalierKey,
) {
  const [etat, setEtat] = useState<EtatProgression>({
    tour: 0,
    palierIndex: palierInitial ? Math.max(0, ORDRE_PALIERS.indexOf(palierInitial)) : 0,
    mode: "auto",
  });

  const palierActuel = ORDRE_PALIERS[etat.palierIndex];

  const tourSuivant = useCallback(() => {
    setEtat((prev) => {
      const tour = prev.tour + 1;
      if (prev.mode === "manuel") return { ...prev, tour };
      const paliersACompleter = Math.floor(tour / toursParPalier);
      const palierIndex = Math.min(paliersACompleter, ORDRE_PALIERS.length - 1);
      return { ...prev, tour, palierIndex };
    });
  }, [toursParPalier]);

  const choisirPalierManuel = useCallback((palier: PalierKey) => {
    const index = ORDRE_PALIERS.indexOf(palier);
    setEtat((prev) => ({ ...prev, palierIndex: index, mode: "manuel" }));
  }, []);

  const passerEnAuto = useCallback(() => {
    setEtat((prev) => ({ ...prev, mode: "auto" }));
  }, []);

  const reinitialiser = useCallback(() => {
    setEtat({ tour: 0, palierIndex: 0, mode: "auto" });
  }, []);

  return {
    palierActuel,
    tour: etat.tour,
    mode: etat.mode,
    tourSuivant,
    choisirPalierManuel,
    passerEnAuto,
    reinitialiser,
    vientDeChangerDePalier: etat.mode === "auto" && etat.tour > 0 && etat.tour % toursParPalier === 0,
  };
}
