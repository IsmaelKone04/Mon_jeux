import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn, FadeOut, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { captureRef } from "react-native-view-shot";
import * as Sharing from "expo-sharing";
import type { Categorie, PalierKey } from "@/types/questions";
import type { Reglages } from "@/types/reglages";
import { donneesCategorie, mortSubite } from "@/data/questions";
import { couleurs, police } from "@/theme/theme";
import { useProgressionPalier } from "@/hooks/useProgressionPalier";
import { useDemarragePartie, piocherSansRepetition } from "@/hooks/useHistoriqueSoiree";
import { useQuestionsPersonnelles } from "@/hooks/useQuestionsPersonnelles";
import { SelecteurPalier } from "@/components/SelecteurPalier";

const DEGRADE_A = ["#FF5F6D", "#FF9966"] as const;
const DEGRADE_B = ["#3AA0FF", "#6C63FF"] as const;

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
  const insets = useSafeAreaInsets();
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
  const opaciteA = useSharedValue(1);
  const opaciteB = useSharedValue(1);
  const styleAnimeA = useAnimatedStyle(() => ({ opacity: opaciteA.value }));
  const styleAnimeB = useAnimatedStyle(() => ({ opacity: opaciteB.value }));

  const selectionner = useCallback((cote: "A" | "B") => {
    setChoix(cote);
    // Mutation intentionnelle de SharedValues Reanimated (hors état React) :
    // le lint react-compiler les signale à tort comme immuables.
    // eslint-disable-next-line react-hooks/immutability
    opaciteA.value = withTiming(cote === "A" ? 1 : 0.45, { duration: 220 });
    // eslint-disable-next-line react-hooks/immutability
    opaciteB.value = withTiming(cote === "B" ? 1 : 0.45, { duration: 220 });
  }, [opaciteA, opaciteB]);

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
      // eslint-disable-next-line react-hooks/immutability
      opaciteA.value = withTiming(1, { duration: 180 });
      // eslint-disable-next-line react-hooks/immutability
      opaciteB.value = withTiming(1, { duration: 180 });
      if (mortSubiteActive) {
        setDilemme(mortSubite[Math.floor(Math.random() * mortSubite.length)] ?? null);
      } else {
        setDilemme(piocherSansRepetition(cat, palierActuel, "tuPreferes", banqueTuPreferes(palierActuel)));
      }
    },
    [cat, palierActuel, enMortSubite, banqueTuPreferes, opaciteA, opaciteB],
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

  const texteA = useMemo(() => dilemme?.choixA ?? dilemme?.texte ?? "…", [dilemme]);
  const texteB = useMemo(() => dilemme?.choixB ?? "…", [dilemme]);

  return (
    <View style={styles.conteneur}>
      <View ref={carteRef} collapsable={false} style={styles.scene}>
        <LinearGradient colors={DEGRADE_B} style={StyleSheet.absoluteFill} />
        <LinearGradient
          colors={DEGRADE_A}
          style={styles.formeDiagonale}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />

        <Pressable
          style={styles.zoneChoix}
          onPress={() => selectionner("A")}
        >
          <Text style={[styles.titreEcran, { top: insets.top + 68 }]}>Tu préfères</Text>
          <Animated.Text style={[styles.texteChoix, styleAnimeA]}>{texteA}</Animated.Text>
        </Pressable>

        <Pressable style={[styles.zoneChoix, styles.zoneChoixBas]} onPress={() => selectionner("B")}>
          <Animated.Text style={[styles.texteChoix, styleAnimeB]}>{texteB}</Animated.Text>
        </Pressable>

        <View style={styles.pastilleOu}>
          <Text style={styles.texteOu}>OU</Text>
        </View>
      </View>

      <View style={[styles.barreHaut, { top: insets.top + 10 }]} pointerEvents="box-none">
        <View style={styles.pilulePalier}>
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
        </View>
        {vientDeChangerDePalier && <Text style={styles.alerte}>⬆ Changement de palier !</Text>}
        {enMortSubite && <Text style={styles.alerteMortSubite}>⚡ MORT SUBITE — 3 secondes, aucune justification</Text>}
      </View>

      <View style={[styles.barreBas, { paddingBottom: insets.bottom + 14 }]}>
        {reglages.mortSubiteActive && palierActuel === "palier4" && !enMortSubite && (
          <Pressable style={styles.boutonMortSubite} onPress={lancerMortSubite}>
            <Text style={styles.texteMortSubite}>⚡ Manche Mort Subite</Text>
          </Pressable>
        )}
        <View style={styles.ligneBoutons}>
          <Pressable style={styles.boutonRond} onPress={() => router.back()}>
            <Text style={styles.iconeBoutonRond}>←</Text>
          </Pressable>
          <Pressable style={styles.boutonSecondaire} onPress={terminerSoiree}>
            <Text style={styles.texteSecondaire}>Terminer</Text>
          </Pressable>
          {choix ? (
            <Animated.View entering={FadeIn.duration(220)} exiting={FadeOut.duration(120)} style={styles.boutonFlex}>
              <Pressable style={styles.bouton} onPress={suivant}>
                <Text style={styles.texteBouton}>Suivant ({tour + 1})</Text>
              </Pressable>
            </Animated.View>
          ) : (
            <View style={[styles.boutonFlex, styles.boutonEnAttente]}>
              <Text style={styles.texteEnAttente}>Fais ton choix ⤴</Text>
            </View>
          )}
          <Pressable style={styles.boutonRond} onPress={partagerCarte}>
            <Text style={styles.iconeBoutonRond}>⇧</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  conteneur: { flex: 1, backgroundColor: couleurs.fond },
  scene: { flex: 1, overflow: "hidden" },
  formeDiagonale: {
    position: "absolute",
    top: -80,
    left: -60,
    right: -60,
    height: "72%",
    transform: [{ rotate: "-6deg" }],
  },
  zoneChoix: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "56%",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 36,
    gap: 18,
  },
  zoneChoixBas: { top: "56%", height: "44%" },
  titreEcran: {
    position: "absolute",
    color: "rgba(255,255,255,0.85)",
    fontFamily: police.semiBold,
    fontSize: 17,
    letterSpacing: 0.5,
  },
  texteChoix: {
    color: "#fff",
    fontSize: 24,
    fontFamily: police.bold,
    textAlign: "center",
    lineHeight: 32,
  },
  texteEstompe: { opacity: 0.45 },
  pastilleOu: {
    position: "absolute",
    top: "50%",
    left: "50%",
    marginLeft: -32,
    marginTop: -22,
    width: 64,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },
  texteOu: { color: "#14141C", fontFamily: police.bold, fontSize: 15 },
  barreHaut: { position: "absolute", left: 0, right: 0, alignItems: "center", gap: 8 },
  pilulePalier: {
    backgroundColor: "rgba(10,10,15,0.55)",
    borderRadius: 24,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  alerte: {
    color: "#fff",
    fontFamily: police.semiBold,
    fontSize: 13,
    backgroundColor: "rgba(10,10,15,0.55)",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  alerteMortSubite: {
    color: couleurs.danger,
    fontFamily: police.bold,
    fontSize: 13,
    backgroundColor: "rgba(10,10,15,0.7)",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  barreBas: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 20,
    paddingTop: 14,
    gap: 10,
    backgroundColor: "rgba(10,10,15,0.35)",
  },
  boutonMortSubite: {
    borderWidth: 1,
    borderColor: couleurs.danger,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: "center",
  },
  texteMortSubite: { color: couleurs.danger, fontFamily: police.bold, fontSize: 13 },
  ligneBoutons: { flexDirection: "row", gap: 10, alignItems: "center" },
  boutonFlex: { flex: 1 },
  boutonRond: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  iconeBoutonRond: { color: "#fff", fontSize: 18, fontFamily: police.bold },
  boutonSecondaire: {
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.5)",
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 14,
    justifyContent: "center",
  },
  texteSecondaire: { color: "#fff", fontSize: 12, fontFamily: police.semiBold },
  bouton: { backgroundColor: "#fff", borderRadius: 14, paddingVertical: 14, alignItems: "center" },
  texteBouton: { color: "#14141C", fontFamily: police.bold, fontSize: 15 },
  boutonEnAttente: {
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
    borderStyle: "dashed",
  },
  texteEnAttente: { color: "rgba(255,255,255,0.7)", fontFamily: police.medium, fontSize: 13 },
});
