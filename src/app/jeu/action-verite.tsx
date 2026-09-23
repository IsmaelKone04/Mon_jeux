import { useCallback, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import type { Categorie, DefiActionVerite } from "@/types/questions";
import { donneesCategorie } from "@/data/questions";
import { couleurs } from "@/theme/theme";
import { useProgressionPalier } from "@/hooks/useProgressionPalier";
import { SelecteurPalier } from "@/components/SelecteurPalier";

function piocher<T>(liste: T[]): T | null {
  if (liste.length === 0) return null;
  return liste[Math.floor(Math.random() * liste.length)];
}

export default function EcranActionVerite() {
  const { cat } = useLocalSearchParams<{ cat: Categorie }>();
  const { palierActuel, tour, mode, tourSuivant, choisirPalierManuel, passerEnAuto, vientDeChangerDePalier } =
    useProgressionPalier();

  const cellule = donneesCategorie(cat).actionOuVerite[palierActuel];
  const [defi, setDefi] = useState<DefiActionVerite | null>(null);
  const [typeChoisi, setTypeChoisi] = useState<"action" | "verite" | null>(null);

  const choisirType = useCallback(
    (type: "action" | "verite") => {
      setTypeChoisi(type);
      setDefi(piocher(type === "action" ? cellule.actions : cellule.verites));
    },
    [cellule],
  );

  const suivant = () => {
    tourSuivant();
    setTypeChoisi(null);
    setDefi(null);
  };

  return (
    <View style={styles.conteneur}>
      <SelecteurPalier
        palierActuel={palierActuel}
        mode={mode}
        onChoisir={(p) => {
          choisirPalierManuel(p);
          setTypeChoisi(null);
          setDefi(null);
        }}
        onRepasserAuto={passerEnAuto}
      />
      {vientDeChangerDePalier && <Text style={styles.alerte}>⬆ Changement de palier !</Text>}

      {!typeChoisi && (
        <View style={styles.choixType}>
          <Pressable style={[styles.boutonType, styles.action]} onPress={() => choisirType("action")}>
            <Text style={styles.texteBoutonType}>ACTION</Text>
          </Pressable>
          <Pressable style={[styles.boutonType, styles.verite]} onPress={() => choisirType("verite")}>
            <Text style={styles.texteBoutonType}>VÉRITÉ</Text>
          </Pressable>
        </View>
      )}

      {typeChoisi && (
        <View style={styles.carte}>
          <Text style={styles.etiquette}>{typeChoisi === "action" ? "ACTION" : "VÉRITÉ"}</Text>
          <Text style={styles.texteDefi}>{defi ? defi.texte : "Aucun défi disponible pour ce palier."}</Text>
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
  choixType: { flexDirection: "row", gap: 14, marginTop: 20 },
  boutonType: { flex: 1, borderRadius: 18, paddingVertical: 36, alignItems: "center" },
  action: { backgroundColor: "#FF5F6D" },
  verite: { backgroundColor: "#4A90E2" },
  texteBoutonType: { color: "#fff", fontWeight: "800", fontSize: 18, letterSpacing: 1 },
  carte: { backgroundColor: couleurs.fondCarte, borderRadius: 18, padding: 22, minHeight: 140, justifyContent: "center", gap: 10 },
  etiquette: { color: couleurs.accent, fontWeight: "800", textAlign: "center", letterSpacing: 1 },
  texteDefi: { color: couleurs.texte, fontSize: 17, textAlign: "center", lineHeight: 24 },
  bouton: { backgroundColor: couleurs.accent, borderRadius: 14, paddingVertical: 14, alignItems: "center", marginTop: "auto" },
  texteBouton: { color: "#0E0E14", fontWeight: "800", fontSize: 15 },
});
