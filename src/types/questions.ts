export type Categorie = "couple" | "amis" | "famille" | "global";
export type PalierKey = "palier1" | "palier2" | "palier3" | "palier4";

export interface DilemmeTuPreferes {
  id: string;
  texte: string;
  choixA: string | null;
  choixB: string | null;
  source?: string;
}

export interface DilemmeTribunal {
  id: string;
  texte: string;
  choixA: string | null;
  choixB: string | null;
  source?: string;
}

export interface DefiActionVerite {
  id: string;
  texte: string;
  source?: string;
}

export type BanqueParPalier<T> = Record<PalierKey, T[]>;
export type BanqueParCategorie<T> = Record<Categorie, BanqueParPalier<T>>;

export interface CelluleActionVerite {
  actions: DefiActionVerite[];
  verites: DefiActionVerite[];
}

export interface QuestionsData {
  _meta: {
    totalTuPreferes: number;
    totalTribunal: number;
    totalActions: number;
    totalVerites: number;
    totalMortSubite: number;
    genereCombinatoire: boolean;
    description: string;
    structure: string;
    [key: string]: unknown;
  };
  tuPreferes: BanqueParCategorie<DilemmeTuPreferes>;
  tribunal: BanqueParCategorie<DilemmeTribunal>;
  actionOuVerite: Record<Categorie, BanqueParPalier<CelluleActionVerite> extends never ? never : Record<PalierKey, CelluleActionVerite>>;
  mortSubite: DilemmeTuPreferes[];
}

export type ModeJeu = "tuPreferes" | "tribunal" | "actionOuVerite";

export interface DonneesCategorie {
  tuPreferes: BanqueParPalier<DilemmeTuPreferes>;
  tribunal: BanqueParPalier<DilemmeTribunal>;
  actionOuVerite: Record<PalierKey, CelluleActionVerite>;
}

export type MetaQuestions = QuestionsData["_meta"];
