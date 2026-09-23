import AsyncStorage from "@react-native-async-storage/async-storage";
import { act, renderHook, waitFor } from "@testing-library/react-native";
import { useReglages } from "@/hooks/useReglages";
import { REGLAGES_PAR_DEFAUT } from "@/types/reglages";

const CLE_STOCKAGE = "@mon_jeu/reglages";

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe("useReglages", () => {
  it("charge les valeurs par défaut quand rien n'est stocké", async () => {
    const { result } = renderHook(() => useReglages());

    await waitFor(() => expect(result.current.charge).toBe(true));
    expect(result.current.reglages).toEqual(REGLAGES_PAR_DEFAUT);
  });

  it("persiste une mise à jour et la relit correctement", async () => {
    const { result } = renderHook(() => useReglages());
    await waitFor(() => expect(result.current.charge).toBe(true));

    act(() => result.current.mettreAJour({ toursParPalier: 15, sonActif: false }));

    expect(result.current.reglages.toursParPalier).toBe(15);
    expect(result.current.reglages.sonActif).toBe(false);

    const brut = await AsyncStorage.getItem(CLE_STOCKAGE);
    expect(JSON.parse(brut!)).toMatchObject({ toursParPalier: 15, sonActif: false });
  });

  it("reinitialiser revient aux valeurs par défaut", async () => {
    const { result } = renderHook(() => useReglages());
    await waitFor(() => expect(result.current.charge).toBe(true));

    act(() => result.current.mettreAJour({ toursParPalier: 20 }));
    act(() => result.current.reinitialiser());

    expect(result.current.reglages).toEqual(REGLAGES_PAR_DEFAUT);
  });

  it("ignore un contenu stocké corrompu et garde les valeurs par défaut", async () => {
    await AsyncStorage.setItem(CLE_STOCKAGE, "{ceci n'est pas du json valide");

    const { result } = renderHook(() => useReglages());
    await waitFor(() => expect(result.current.charge).toBe(true));

    expect(result.current.reglages).toEqual(REGLAGES_PAR_DEFAUT);
  });
});
