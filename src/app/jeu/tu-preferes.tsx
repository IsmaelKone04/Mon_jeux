import { useCallback, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import type { Categorie } from "@/types/questions";
import { donneesCategorie } from "@/data/questions";
import { couleurs } from "@/theme/theme";
import { useProgressionPalier } from "@/hooks/useProgressionPalier";
import { SelecteurPalier } from "@/components/SelecteurPalier";

function piocher<T>(liste: T[]): T | null {
  if (liste.length === 0) return null;
  return liste[Math.floor(Math.random() * liste.length)];
}

export default function EcranTuPreferes() {
  const { cat } = useLocalSearchParams<{ cat: Categorie }>();
  const { palierActuel, tour, mode, tourSuivant, choisirPalierManuel, passerEnAuto, vientDeChangerDePalier } =
    useProgressionPalier();

  const banque = donneesCategorie(cat).tuPreferes[palierActuel];
  const [dilemme, setDilemme] = useState(() => piocher(banque));
  const [choix, setChoix] = useState<"A" | "B" | null>(null);

  const nouvelleCarte = useCallback(() => {
    setChoix(null);
    setDilemme(piocher(donneesCategorie(cat).tuPreferes[palierActuel]));
  }, [cat, palierActuel]);

  const suivant = () => {
    tourSuivant();
    nouvelleCarte();
  };

  const titre = useMemo(() => (dilemme ? dilemme.texte : "Aucune question disponible pour ce palier."), [dilemme]);

  return (
    <View style={styles.conteneur}>
      <SelecteurPalier
        palierActuel={palierActuel}
        mode={mode}
        onChoisir={(p) => {
          choisirPalierManuel(p);
          nouvelleCarte();
        }}
        onRepasserAuto={passerEnAuto}
      />
      {vientDeChangerDePalier && <Text style={styles.alerte}>⬆ Changement de palier !</Text>}

      <View style={styles.carte}>
        <Text style={styles.question}>{titre}</Text>
      </View>

      {dilemme?.choixA && dilemme?.choixB && (
        <View style={styles.choixConteneur}>
          <Pressable
            style={[styles.choix, styles.choixA, choix === "A" && styles.choixSelectionne]}
            onPress={() => setChoix("A")}
          >
            <Text style={styles.texteChoix}>{dilemme.choixA}</Text>
          </Pressable>
          <Text style={styles.ou}>OU</Text>
          <Pressable
            style={[styles.choix, styles.choixB, choix === "B" && styles.choixSelectionne]}
            onPress={() => setChoix("B")}
          >
            <Text style={styles.texteChoix}>{dilemme.choixB}</Text>
          </Pressable>
        </View>
      )}

      <Pressable style={styles.bouton} onPress={suivant}>
        <Text style={styles.texteBouton}>Tour suivant ({tour + 1})</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  conteneur: { flex: 1, backgroundColor: couleurs.fond, padding: 20, gap: 18 },
  alerte: { color: couleurs.accent, textAlign: "center", fontWeight: "700" },
  carte: { backgroundColor: couleurs.fondCarte, borderRadius: 18, padding: 22, minHeight: 120, justifyContent: "center" },
  question: { color: couleurs.texte, fontSize: 18, textAlign: "center", lineHeight: 26 },
  choixConteneur: { gap: 10 },
  choix: { borderRadius: 16, padding: 18, minHeight: 72, justifyContent: "center" },
  choixA: { backgroundColor: "#FF5F6D" },
  choixB: { backgroundColor: "#4A90E2" },
  choixSelectionne: { borderWidth: 3, borderColor: couleurs.accent },
  ou: { color: couleurs.texteAttenue, textAlign: "center", fontWeight: "800" },
  texteChoix: { color: "#fff", fontSize: 15, textAlign: "center", fontWeight: "600" },
  bouton: { backgroundColor: couleurs.accent, borderRadius: 14, paddingVertical: 14, alignItems: "center", marginTop: "auto" },
  texteBouton: { color: "#0E0E14", fontWeight: "800", fontSize: 15 },
});
