import { useCallback, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Categorie, PalierKey } from "@/types/questions";
import type { ModeQuestionPerso, QuestionPerso } from "@/types/questionsPerso";

const CLE_STOCKAGE = "@mon_jeu/questions_perso";

function cleCategorie(cat: Categorie) {
  return `${CLE_STOCKAGE}/${cat}`;
}

// Contenu personnel : saisi et stocké uniquement sur l'appareil du joueur
// (AsyncStorage), jamais transmis nulle part. Chaque catégorie a sa propre
// liste, mélangée aux questions officielles au moment de la pioche.
export function useQuestionsPersonnelles(cat: Categorie) {
  const [liste, setListe] = useState<QuestionPerso[]>([]);
  const [charge, setCharge] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(cleCategorie(cat))
      .then((brut) => {
        if (!brut) {
          setListe([]);
          return;
        }
        try {
          const valeur = JSON.parse(brut);
          setListe(Array.isArray(valeur) ? valeur : []);
        } catch {
          setListe([]);
        }
      })
      .finally(() => setCharge(true));
  }, [cat]);

  const ajouter = useCallback(
    (question: Omit<QuestionPerso, "id">) => {
      const nouvelle: QuestionPerso = { ...question, id: `perso-${Date.now()}-${Math.random().toString(36).slice(2, 8)}` };
      setListe((prev) => {
        const suivante = [...prev, nouvelle];
        AsyncStorage.setItem(cleCategorie(cat), JSON.stringify(suivante)).catch(() => {});
        return suivante;
      });
    },
    [cat],
  );

  const supprimer = useCallback(
    (id: string) => {
      setListe((prev) => {
        const suivante = prev.filter((q) => q.id !== id);
        AsyncStorage.setItem(cleCategorie(cat), JSON.stringify(suivante)).catch(() => {});
        return suivante;
      });
    },
    [cat],
  );

  const parCase = useCallback(
    (mode: ModeQuestionPerso, palier: PalierKey) => liste.filter((q) => q.mode === mode && q.palier === palier),
    [liste],
  );

  return { liste, charge, ajouter, supprimer, parCase };
}
