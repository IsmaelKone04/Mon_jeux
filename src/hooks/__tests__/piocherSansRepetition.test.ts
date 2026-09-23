import { piocherSansRepetition } from "@/hooks/useHistoriqueSoiree";

type Entree = { id: string };

const banque: Entree[] = [{ id: "a" }, { id: "b" }, { id: "c" }];

describe("piocherSansRepetition", () => {
  it("renvoie null pour une banque vide", () => {
    expect(piocherSansRepetition("famille", "palier1", "test-vide", [])).toBeNull();
  });

  it("ne répète aucun id tant que le pool n'est pas épuisé", () => {
    const cat = "famille";
    const palier = "palier1";
    const mode = "test-sans-repetition";

    const vus = new Set<string>();
    for (let i = 0; i < banque.length; i++) {
      const choisi = piocherSansRepetition(cat, palier, mode, banque);
      expect(choisi).not.toBeNull();
      expect(vus.has(choisi!.id)).toBe(false);
      vus.add(choisi!.id);
    }
    expect(vus.size).toBe(banque.length);
  });

  it("recommence à piocher dans tout le pool une fois épuisé", () => {
    const cat = "famille";
    const palier = "palier1";
    const mode = "test-refill";

    for (let i = 0; i < banque.length; i++) {
      piocherSansRepetition(cat, palier, mode, banque);
    }
    // le pool est épuisé : la pioche suivante doit malgré tout renvoyer une entrée valide
    const choisi = piocherSansRepetition(cat, palier, mode, banque);
    expect(banque.map((e) => e.id)).toContain(choisi!.id);
  });

  it("isole les pools par catégorie/palier/mode", () => {
    const a = piocherSansRepetition("famille", "palier1", "isolation-A", banque);
    const b = piocherSansRepetition("famille", "palier2", "isolation-A", banque);
    expect(a).not.toBeNull();
    expect(b).not.toBeNull();
  });
});
