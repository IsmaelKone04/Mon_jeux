import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { captureRef } from "react-native-view-shot";
import * as Sharing from "expo-sharing";
import type { Categorie, PalierKey } from "@/types/questions";
import type { Reglages } from "@/types/reglages";
import { donneesCategorie, mortSubite } from "@/data/questions";
import { couleurs } from "@/theme/theme";
import { useProgressionPalier } from "@/hooks/useProgressionPalier";
import { useDemarragePartie, piocherSansRepetition } from "@/hooks/useHistoriqueSoiree";
import { useQuestionsPersonnelles } from "@/hooks/useQuestionsPersonnelles";
import { SelecteurPalier } from "@/components/SelecteurPalier";

export default function EcranTuPreferes() {
  const { cat } = useLocalSearchParams<{ cat: Categorie }>();
  const { pret, reglages, palierInitial, memoriserPalier } = useDemarragePartie(cat);
  const { charge: questionsPersoChargees, parCase: parCasePersonnelle } = useQuestionsPersonnelles(cat);

  if (!pret || !questionsPersoChargees) return <View style={styles.conteneur} />;

  return (
    <PartieTuPreferes
      cat={cat}
      reglages={reglages}
      palierInitial={palierInitial}
      memoriserPalier={memoriserPalier}
      parCasePersonnelle={parCasePersonnelle}
    />
  );
}

function PartieTuPreferes({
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

  const banqueTuPreferes = useCallback(
    (p: PalierKey) => [...donneesCategorie(cat).tuPreferes[p], ...parCasePersonnelle("tuPreferes", p)],
    [cat, parCasePersonnelle],
  );

  const [enMortSubite, setEnMortSubite] = useState(false);
  const [dilemme, setDilemme] = useState(() =>
    piocherSansRepetition(cat, palierActuel, "tuPreferes", banqueTuPreferes(palierActuel)),
  );
  const [choix, setChoix] = useState<"A" | "B" | null>(null);
  const carteRef = useRef<View>(null);

  const partagerCarte = useCallback(async () => {
    try {
      const uri = await captureRef(carteRef, { format: "png", quality: 1 });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: "image/png" });
      }
    } catch {
      // partage indisponible sur cette plateforme : on ignore silencieusement
    }
  }, []);

  const nouvelleCarte = useCallback(
    (mortSubiteActive = enMortSubite) => {
      setChoix(null);
      if (mortSubiteActive) {
        setDilemme(mortSubite[Math.floor(Math.random() * mortSubite.length)] ?? null);
      } else {
        setDilemme(piocherSansRepetition(cat, palierActuel, "tuPreferes", banqueTuPreferes(palierActuel)));
      }
    },
    [cat, palierActuel, enMortSubite, banqueTuPreferes],
  );

  const suivant = () => {
    tourSuivant();
    nouvelleCarte();
  };

  const lancerMortSubite = () => {
    setEnMortSubite(true);
    nouvelleCarte(true);
  };

  const terminerSoiree = () => {
    router.replace({ pathname: "/fin-de-soiree", params: { tours: String(tour), palier: palierActuel } });
  };

  const titre = useMemo(() => (dilemme ? dilemme.texte : "Aucune question disponible pour ce palier."), [dilemme]);

  return (
    <View style={styles.conteneur}>
      <SelecteurPalier
        palierActuel={palierActuel}
        mode={mode}
        onChoisir={(p) => {
          setEnMortSubite(false);
          choisirPalierManuel(p);
          nouvelleCarte(false);
        }}
        onRepasserAuto={passerEnAuto}
      />
      {vientDeChangerDePalier && <Text style={styles.alerte}>⬆ Changement de palier !</Text>}

      {enMortSubite && <Text style={styles.alerteMortSubite}>⚡ MORT SUBITE — 3 secondes, aucune justification</Text>}

      <View ref={carteRef} collapsable={false} style={styles.zoneCapturee}>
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
      </View>

      <Pressable style={styles.boutonPartage} onPress={partagerCarte}>
        <Text style={styles.textePartage}>📤 Partager cette carte</Text>
      </Pressable>

      {reglages.mortSubiteActive && palierActuel === "palier4" && !enMortSubite && (
        <Pressable style={styles.boutonMortSubite} onPress={lancerMortSubite}>
          <Text style={styles.texteMortSubite}>⚡ Manche Mort Subite</Text>
        </Pressable>
      )}

      <View style={styles.ligneBoutons}>
        <Pressable style={styles.boutonSecondaire} onPress={terminerSoiree}>
          <Text style={styles.texteSecondaire}>Terminer la soirée</Text>
        </Pressable>
        <Pressable style={[styles.bouton, styles.boutonFlex]} onPress={suivant}>
          <Text style={styles.texteBouton}>Tour suivant ({tour + 1})</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  conteneur: { flex: 1, backgroundColor: couleurs.fond, padding: 20, gap: 18 },
  alerte: { color: couleurs.accent, textAlign: "center", fontWeight: "700" },
  alerteMortSubite: { color: couleurs.danger, textAlign: "center", fontWeight: "800" },
  zoneCapturee: { backgroundColor: couleurs.fond, gap: 10, padding: 4 },
  carte: { backgroundColor: couleurs.fondCarte, borderRadius: 18, padding: 22, minHeight: 120, justifyContent: "center" },
  question: { color: couleurs.texte, fontSize: 18, textAlign: "center", lineHeight: 26 },
  choixConteneur: { gap: 10 },
  choix: { borderRadius: 16, padding: 18, minHeight: 72, justifyContent: "center" },
  choixA: { backgroundColor: "#FF5F6D" },
  choixB: { backgroundColor: "#4A90E2" },
  choixSelectionne: { borderWidth: 3, borderColor: couleurs.accent },
  ou: { color: couleurs.texteAttenue, textAlign: "center", fontWeight: "800" },
  texteChoix: { color: "#fff", fontSize: 15, textAlign: "center", fontWeight: "600" },
  boutonMortSubite: { borderWidth: 1, borderColor: couleurs.danger, borderRadius: 12, paddingVertical: 10, alignItems: "center" },
  texteMortSubite: { color: couleurs.danger, fontWeight: "700", fontSize: 13 },
  boutonPartage: { alignItems: "center", paddingVertical: 6 },
  textePartage: { color: couleurs.texteAttenue, fontSize: 13 },
  ligneBoutons: { flexDirection: "row", gap: 10, marginTop: "auto" },
  boutonFlex: { flex: 1, marginTop: 0 },
  boutonSecondaire: { borderWidth: 1, borderColor: couleurs.texteAttenue, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 14, justifyContent: "center" },
  texteSecondaire: { color: couleurs.texteAttenue, fontSize: 12, fontWeight: "700" },
  bouton: { backgroundColor: couleurs.accent, borderRadius: 14, paddingVertical: 14, alignItems: "center" },
  texteBouton: { color: "#0E0E14", fontWeight: "800", fontSize: 15 },
});
