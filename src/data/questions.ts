import metaRaw from "./meta.json";
import type { Categorie, DilemmeTuPreferes, DonneesCategorie, MetaQuestions } from "@/types/questions";

// Chargement à la demande : chaque catégorie pèse ~1,5 Mo. On ne parse le JSON
// que lorsque le joueur choisit effectivement cette catégorie (require() est
// évalué au premier appel, pas au démarrage de l'app), puis on garde le
// résultat en mémoire pour la durée de la session.
const chargeurs: Record<Categorie, () => DonneesCategorie> = {
  couple: () => require("./categories/couple.json"),
  amis: () => require("./categories/amis.json"),
  famille: () => require("./categories/famille.json"),
  global: () => require("./categories/global.json"),
};

const cache: Partial<Record<Categorie, DonneesCategorie>> = {};

export function donneesCategorie(cat: Categorie): DonneesCategorie {
  const existant = cache[cat];
  if (existant) return existant;
  const donnees = chargeurs[cat]();
  cache[cat] = donnees;
  return donnees;
}

export const meta = (metaRaw as { _meta: MetaQuestions })._meta;
export const mortSubite = (metaRaw as { mortSubite: DilemmeTuPreferes[] }).mortSubite;
