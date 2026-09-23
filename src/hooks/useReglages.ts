import { useCallback, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { REGLAGES_PAR_DEFAUT, type Reglages } from "@/types/reglages";

const CLE_STOCKAGE = "@mon_jeu/reglages";

export function useReglages() {
  const [reglages, setReglages] = useState<Reglages>(REGLAGES_PAR_DEFAUT);
  const [charge, setCharge] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(CLE_STOCKAGE)
      .then((brut) => {
        if (brut) setReglages({ ...REGLAGES_PAR_DEFAUT, ...JSON.parse(brut) });
      })
      .finally(() => setCharge(true));
  }, []);

  const mettreAJour = useCallback((partiel: Partial<Reglages>) => {
    setReglages((prev) => {
      const suivant = { ...prev, ...partiel };
      AsyncStorage.setItem(CLE_STOCKAGE, JSON.stringify(suivant)).catch(() => {});
      return suivant;
    });
  }, []);

  const reinitialiser = useCallback(() => {
    setReglages(REGLAGES_PAR_DEFAUT);
    AsyncStorage.setItem(CLE_STOCKAGE, JSON.stringify(REGLAGES_PAR_DEFAUT)).catch(() => {});
  }, []);

  return { reglages, charge, mettreAJour, reinitialiser };
}
