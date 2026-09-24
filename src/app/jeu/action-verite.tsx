import { useCallback, useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import type { Categorie, DefiActionVerite, PalierKey } from "@/types/questions";
import type { Reglages } from "@/types/reglages";
import { donneesCategorie } from "@/data/questions";
import { couleurs } from "@/theme/theme";
import { useProgressionPalier } from "@/hooks/useProgressionPalier";
import { useDemarragePartie, piocherSansRepetition } from "@/hooks/useHistoriqueSoiree";
import { useQuestionsPersonnelles } from "@/hooks/useQuestionsPersonnelles";
import { SelecteurPalier } from "@/components/SelecteurPalier";

export default function EcranActionVerite() {
  const { cat } = useLocalSearchParams<{ cat: Categorie }>();
  const { pret, reglages, palierInitial, memoriserPalier } = useDemarragePartie(cat);
  const { charge: questionsPersoChargees, parCase: parCasePersonnelle } = useQuestionsPersonnelles(cat);

  if (!pret || !questionsPersoChargees) return <View style={styles.conteneur} />;

  return (
    <PartieActionVerite
      cat={cat}
      reglages={reglages}
      palierInitial={palierInitial}
      memoriserPalier={memoriserPalier}
      parCasePersonnelle={parCasePersonnelle}
    />
  );
}

function PartieActionVerite({
  cat,
  reglages,
  palierInitial,
  memoriserPalier,
  parCasePersonnelle,
}: {
  cat: Categorie;
  reglages: Reglages;
  palierInitial?: PalierKey;
  memoriserPalier: (p: PalierKey) => void;
  parCasePersonnelle: ReturnType<typeof useQuestionsPersonnelles>["parCase"];
}) {
  const { palierActuel, tour, mode, tourSuivant, choisirPalierManuel, passerEnAuto, vientDeChangerDePalier } =
    useProgressionPalier(reglages.toursParPalier, palierInitial);

  useEffect(() => memoriserPalier(palierActuel), [palierActuel, memoriserPalier]);

  const cellule = donneesCategorie(cat).actionOuVerite[palierActuel];
  const [defi, setDefi] = useState<DefiActionVerite | null>(null);
  const [typeChoisi, setTypeChoisi] = useState<"action" | "verite" | null>(null);

  const choisirType = useCallback(
    (type: "action" | "verite") => {
      setTypeChoisi(type);
      const banque = [
        ...(type === "action" ? cellule.actions : cellule.verites),
        ...parCasePersonnelle(type, palierActuel),
      ];
      setDefi(piocherSansRepetition(cat, palierActuel, type, banque));
    },
    [cat, palierActuel, cellule, parCasePersonnelle],
  );

  const suivant = () => {
    tourSuivant();
    setTypeChoisi(null);
    setDefi(null);
  };

  const terminerSoiree = () => {
    router.replace({ pathname: "/fin-de-soiree", params: { tours: String(tour), palier: palierActuel } });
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

      <View style={styles.ligneBoutons}>
        <Pressable style={styles.boutonSecondaire} onPress={terminerSoiree}>
          <Text style={styles.texteSecondaire}>Terminer la soirée</Text>
        </Pressable>
        {typeChoisi ? (
          <Pressable style={[styles.bouton, styles.boutonFlex]} onPress={suivant}>
            <Text style={styles.texteBouton}>Tour suivant ({tour + 1})</Text>
          </Pressable>
        ) : (
          <View style={[styles.boutonFlex, styles.boutonEnAttente]}>
            <Text style={styles.texteEnAttente}>Choisis Action ou Vérité ⤴</Text>
          </View>
        )}
      </View>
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
  ligneBoutons: { flexDirection: "row", gap: 10, marginTop: "auto" },
  boutonFlex: { flex: 1, marginTop: 0 },
  boutonSecondaire: { borderWidth: 1, borderColor: couleurs.texteAttenue, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 14, justifyContent: "center" },
  texteSecondaire: { color: couleurs.texteAttenue, fontSize: 12, fontWeight: "700" },
  bouton: { backgroundColor: couleurs.accent, borderRadius: 14, paddingVertical: 14, alignItems: "center" },
  texteBouton: { color: "#0E0E14", fontWeight: "800", fontSize: 15 },
  boutonEnAttente: {
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: couleurs.texteAttenue,
    borderStyle: "dashed",
  },
  texteEnAttente: { color: couleurs.texteAttenue, fontSize: 13, fontWeight: "600" },
});
