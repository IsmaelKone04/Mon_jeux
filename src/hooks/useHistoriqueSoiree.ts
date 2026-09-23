import { useCallback, useEffect, useRef, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Categorie, PalierKey } from "@/types/questions";
import { useReglages } from "@/hooks/useReglages";

const CLE_DERNIER_PALIER = "@mon_jeu/dernier_palier";

// File tournante en mémoire (pas persistée) : évite de retirer un dilemme déjà
// vu dans la même soirée pour une case donnée, tant que le pool n'est pas épuisé.
const dejaVus = new Map<string, Set<string>>();

function cleCase(cat: Categorie, palier: PalierKey, mode: string) {
  return `${cat}|${palier}|${mode}`;
}

export function piocherSansRepetition<T extends { id: string }>(
  cat: Categorie,
  palier: PalierKey,
  mode: string,
  banque: T[],
): T | null {
  if (banque.length === 0) return null;
  const cle = cleCase(cat, palier, mode);
  let vus = dejaVus.get(cle);
  if (!vus) {
    vus = new Set();
    dejaVus.set(cle, vus);
  }
  let disponibles = banque.filter((e) => !vus!.has(e.id));
  if (disponibles.length === 0) {
    vus.clear();
    disponibles = banque;
  }
  const choisi = disponibles[Math.floor(Math.random() * disponibles.length)];
  vus.add(choisi.id);
  return choisi;
}

export function useDernierPalier(cat: Categorie) {
  const [dernierPalier, setDernierPalier] = useState<PalierKey | null>(null);
  const cleRef = useRef(`${CLE_DERNIER_PALIER}/${cat}`);

  useEffect(() => {
    cleRef.current = `${CLE_DERNIER_PALIER}/${cat}`;
    AsyncStorage.getItem(cleRef.current).then((v) => setDernierPalier((v as PalierKey) ?? null));
  }, [cat]);

  const memoriser = useCallback((palier: PalierKey) => {
    AsyncStorage.setItem(cleRef.current, palier).catch(() => {});
  }, []);

  return { dernierPalier, memoriser };
}

// Combine réglages + dernier palier atteint pour cette catégorie : les écrans de
// jeu attendent `pret` avant d'initialiser useProgressionPalier, pour démarrer
// directement au bon palier (reprise de soirée) plutôt qu'à Palier 1.
export function useDemarragePartie(cat: Categorie) {
  const { reglages, charge: reglagesCharges } = useReglages();
  const [dernierPalier, setDernierPalier] = useState<PalierKey | null>(null);
  const [palierCharge, setPalierCharge] = useState(false);

  useEffect(() => {
    const cle = `${CLE_DERNIER_PALIER}/${cat}`;
    AsyncStorage.getItem(cle)
      .then((v) => setDernierPalier((v as PalierKey) ?? null))
      .finally(() => setPalierCharge(true));
  }, [cat]);

  const memoriserPalier = useCallback(
    (palier: PalierKey) => {
      AsyncStorage.setItem(`${CLE_DERNIER_PALIER}/${cat}`, palier).catch(() => {});
    },
    [cat],
  );

  return {
    pret: reglagesCharges && palierCharge,
    reglages,
    palierInitial: dernierPalier ?? undefined,
    memoriserPalier,
  };
}
