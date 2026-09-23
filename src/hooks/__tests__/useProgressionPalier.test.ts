import { act, renderHook } from "@testing-library/react-native";
import { useProgressionPalier } from "@/hooks/useProgressionPalier";

describe("useProgressionPalier", () => {
  it("démarre au palier 1, tour 0, mode auto", () => {
    const { result } = renderHook(() => useProgressionPalier(10));

    expect(result.current.palierActuel).toBe("palier1");
    expect(result.current.tour).toBe(0);
    expect(result.current.mode).toBe("auto");
    expect(result.current.vientDeChangerDePalier).toBe(false);
  });

  it("démarre au palier indiqué par palierInitial", () => {
    const { result } = renderHook(() => useProgressionPalier(10, "palier3"));

    expect(result.current.palierActuel).toBe("palier3");
  });

  it("passe au palier suivant une fois toursParPalier atteint, en mode auto", () => {
    const { result } = renderHook(() => useProgressionPalier(3));

    act(() => result.current.tourSuivant());
    act(() => result.current.tourSuivant());
    expect(result.current.palierActuel).toBe("palier1");
    expect(result.current.vientDeChangerDePalier).toBe(false);

    act(() => result.current.tourSuivant());
    expect(result.current.tour).toBe(3);
    expect(result.current.palierActuel).toBe("palier2");
    expect(result.current.vientDeChangerDePalier).toBe(true);
  });

  it("ne dépasse jamais le dernier palier même après beaucoup de tours", () => {
    const { result } = renderHook(() => useProgressionPalier(1));

    act(() => {
      for (let i = 0; i < 20; i++) result.current.tourSuivant();
    });

    expect(result.current.palierActuel).toBe("palier4");
  });

  it("en mode manuel, tourSuivant avance le tour sans changer de palier", () => {
    const { result } = renderHook(() => useProgressionPalier(3));

    act(() => result.current.choisirPalierManuel("palier3"));
    expect(result.current.mode).toBe("manuel");
    expect(result.current.palierActuel).toBe("palier3");

    act(() => result.current.tourSuivant());
    act(() => result.current.tourSuivant());
    act(() => result.current.tourSuivant());
    expect(result.current.palierActuel).toBe("palier3");
    expect(result.current.tour).toBe(3);
  });

  it("passerEnAuto reprend la progression automatique à partir du tour courant", () => {
    const { result } = renderHook(() => useProgressionPalier(3));

    act(() => result.current.choisirPalierManuel("palier1"));
    act(() => result.current.tourSuivant());
    act(() => result.current.tourSuivant());
    act(() => result.current.tourSuivant());
    act(() => result.current.passerEnAuto());

    expect(result.current.mode).toBe("auto");
    act(() => result.current.tourSuivant());
    expect(result.current.palierActuel).toBe("palier2");
  });

  it("reinitialiser remet tour, palier et mode à leur valeur de départ", () => {
    const { result } = renderHook(() => useProgressionPalier(3));

    act(() => result.current.tourSuivant());
    act(() => result.current.choisirPalierManuel("palier4"));
    act(() => result.current.reinitialiser());

    expect(result.current.tour).toBe(0);
    expect(result.current.palierActuel).toBe("palier1");
    expect(result.current.mode).toBe("auto");
  });
});
