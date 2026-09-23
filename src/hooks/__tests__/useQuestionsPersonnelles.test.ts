import AsyncStorage from "@react-native-async-storage/async-storage";
import { act, renderHook, waitFor } from "@testing-library/react-native";
import { useQuestionsPersonnelles } from "@/hooks/useQuestionsPersonnelles";

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe("useQuestionsPersonnelles", () => {
  it("démarre avec une liste vide et chargée", async () => {
    const { result } = renderHook(() => useQuestionsPersonnelles("famille"));

    await waitFor(() => expect(result.current.charge).toBe(true));
    expect(result.current.liste).toEqual([]);
  });

  it("ajoute une question et la persiste sur AsyncStorage", async () => {
    const { result } = renderHook(() => useQuestionsPersonnelles("famille"));
    await waitFor(() => expect(result.current.charge).toBe(true));

    act(() =>
      result.current.ajouter({ mode: "tuPreferes", palier: "palier1", texte: "Test", choixA: "A", choixB: "B" }),
    );

    await waitFor(() => expect(result.current.liste).toHaveLength(1));
    expect(result.current.liste[0]).toMatchObject({ mode: "tuPreferes", palier: "palier1", texte: "Test" });

    const brut = await AsyncStorage.getItem("@mon_jeu/questions_perso/famille");
    expect(JSON.parse(brut!)).toHaveLength(1);
  });

  it("supprime une question par id", async () => {
    const { result } = renderHook(() => useQuestionsPersonnelles("famille"));
    await waitFor(() => expect(result.current.charge).toBe(true));

    act(() => result.current.ajouter({ mode: "action", palier: "palier2", texte: "Un défi" }));
    await waitFor(() => expect(result.current.liste).toHaveLength(1));

    const id = result.current.liste[0].id;
    act(() => result.current.supprimer(id));

    expect(result.current.liste).toHaveLength(0);
  });

  it("isole les questions par catégorie", async () => {
    const { result: famille } = renderHook(() => useQuestionsPersonnelles("famille"));
    const { result: couple } = renderHook(() => useQuestionsPersonnelles("couple"));
    await waitFor(() => expect(famille.current.charge).toBe(true));
    await waitFor(() => expect(couple.current.charge).toBe(true));

    act(() => famille.current.ajouter({ mode: "verite", palier: "palier1", texte: "Question famille" }));
    await waitFor(() => expect(famille.current.liste).toHaveLength(1));

    expect(couple.current.liste).toHaveLength(0);
  });

  it("parCase ne renvoie que les questions du mode et du palier demandés", async () => {
    const { result } = renderHook(() => useQuestionsPersonnelles("famille"));
    await waitFor(() => expect(result.current.charge).toBe(true));

    act(() => {
      result.current.ajouter({ mode: "tuPreferes", palier: "palier1", texte: "P1", choixA: "A", choixB: "B" });
      result.current.ajouter({ mode: "tuPreferes", palier: "palier2", texte: "P2", choixA: "A", choixB: "B" });
      result.current.ajouter({ mode: "action", palier: "palier1", texte: "Action P1" });
    });

    await waitFor(() => expect(result.current.liste).toHaveLength(3));
    expect(result.current.parCase("tuPreferes", "palier1")).toHaveLength(1);
    expect(result.current.parCase("tuPreferes", "palier2")).toHaveLength(1);
    expect(result.current.parCase("action", "palier1")).toHaveLength(1);
    expect(result.current.parCase("verite", "palier1")).toHaveLength(0);
  });
});
