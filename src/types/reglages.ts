export interface Reglages {
  toursParPalier: number;
  mortSubiteActive: boolean;
  sonActif: boolean;
  dureePlaidoirie: number;
}

export const REGLAGES_PAR_DEFAUT: Reglages = {
  toursParPalier: 10,
  mortSubiteActive: true,
  sonActif: true,
  dureePlaidoirie: 30,
};

export const BORNES = {
  toursParPalier: { min: 5, max: 20, pas: 1 },
  dureePlaidoirie: { min: 10, max: 60, pas: 5 },
} as const;
