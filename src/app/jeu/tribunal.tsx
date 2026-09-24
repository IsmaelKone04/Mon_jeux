import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import type { Categorie, PalierKey } from "@/types/questions";
import type { Reglages } from "@/types/reglages";
import { donneesCategorie, mortSubite } from "@/data/questions";
import { couleurs, police } from "@/theme/theme";
import { useProgressionPalier } from "@/hooks/useProgressionPalier";
import { useDemarragePartie, piocherSansRepetition } from "@/hooks/useHistoriqueSoiree";
import { useQuestionsPersonnelles } from "@/hooks/useQuestionsPersonnelles";
import { SelecteurPalier } from "@/components/SelecteurPalier";
import { jouerAlerteTimer } from "@/lib/sons";

function melanger<T>(liste: T[]): T[] {
  const copie = [...liste];
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copie[i], copie[j]] = [copie[j], copie[i]];
  }
  return copie;
}

interface Roles {
  accuse: string;
  avocatA: string;
  avocatB: string;
  juges: string[];
}

function distribuerRoles(joueurs: string[]): Roles {
  const [accuse, avocatA, avocatB, ...juges] = melanger(joueurs);
  return { accuse, avocatA, avocatB, juges };
}

export default function EcranTribunal() {
  const { cat, joueurs: joueursJson } = useLocalSearchParams<{ cat: Categorie; joueurs: string }>();
  const { pret, reglages, palierInitial, memoriserPalier } = useDemarragePartie(cat);
  const { charge: questionsPersoChargees, parCase: parCasePersonnelle } = useQuestionsPersonnelles(cat);

  if (!pret || !questionsPersoChargees) return <View style={styles.conteneur} />;

  return (
    <PartieTribunal
      cat={cat}
      joueursJson={joueursJson}
      reglages={reglages}
      palierInitial={palierInitial}
      memoriserPalier={memoriserPalier}
      parCasePersonnelle={parCasePersonnelle}
    />
  );
}

function PartieTribunal({
  cat,
  joueursJson,
  reglages,
  palierInitial,
  memoriserPalier,
  parCasePersonnelle,
}: {
  cat: Categorie;
  joueursJson: string;
  reglages: Reglages;
  palierInitial?: PalierKey;
  memoriserPalier: (p: PalierKey) => void;
  parCasePersonnelle: ReturnType<typeof useQuestionsPersonnelles>["parCase"];
}) {
  const joueurs = useMemo<string[]>(() => {
    try {
      const valeur = JSON.parse(joueursJson ?? "[]");
      return Array.isArray(valeur) ? valeur : [];
    } catch {
      return [];
    }
  }, [joueursJson]);
  const dureePlaidoirie = reglages.dureePlaidoirie;

  const { palierActuel, tour, mode, tourSuivant, choisirPalierManuel, passerEnAuto, vientDeChangerDePalier } =
    useProgressionPalier(reglages.toursParPalier, palierInitial);

  useEffect(() => memoriserPalier(palierActuel), [palierActuel, memoriserPalier]);

  const [roles, setRoles] = useState<Roles>(() => distribuerRoles(joueurs));
  const [enMortSubite, setEnMortSubite] = useState(false);
  const banqueTribunal = useCallback(
    (p: PalierKey) => [...donneesCategorie(cat).tribunal[p], ...parCasePersonnelle("tribunal", p)],
    [cat, parCasePersonnelle],
  );

  const [dilemme, setDilemme] = useState(() => piocherSansRepetition(cat, palierActuel, "tribunal", banqueTribunal(palierActuel)));
  const [avocatActif, setAvocatActif] = useState<"A" | "B" | null>(null);
  const [tempsRestant, setTempsRestant] = useState(dureePlaidoirie);
  const [score, setScore] = useState<Record<string, number>>({});
  const [voteFaitCeTour, setVoteFaitCeTour] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const arreterTimer = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = null;
  };

  const demarrerTimer = (avocat: "A" | "B") => {
    arreterTimer();
    setAvocatActif(avocat);
    setTempsRestant(dureePlaidoirie);
    intervalRef.current = setInterval(() => {
      setTempsRestant((t) => {
        if (t === 11) {
          jouerAlerteTimer(reglages.sonActif, "attention");
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        }
        if (t <= 1) {
          arreterTimer();
          jouerAlerteTimer(reglages.sonActif, "fin");
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          if (avocat === "A") {
            setTimeout(() => demarrerTimer("B"), 600);
          } else {
            setAvocatActif(null);
          }
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  };

  const piocherDilemme = useCallback(
    (p: PalierKey, mortSubiteActive = enMortSubite) => {
      if (mortSubiteActive) {
        setDilemme(mortSubite[Math.floor(Math.random() * mortSubite.length)] ?? null);
      } else {
        setDilemme(piocherSansRepetition(cat, p, "tribunal", banqueTribunal(p)));
      }
    },
    [cat, enMortSubite, banqueTribunal],
  );

  const nouveauTour = () => {
    arreterTimer();
    tourSuivant();
    setRoles(distribuerRoles(joueurs));
    piocherDilemme(palierActuel);
    setAvocatActif(null);
    setTempsRestant(dureePlaidoirie);
    setVoteFaitCeTour(false);
  };

  const lancerMortSubite = () => {
    setEnMortSubite(true);
    piocherDilemme(palierActuel, true);
  };

  const voterAvocat = (avocat: "A" | "B") => {
    const gagnant = avocat === "A" ? roles.avocatA : roles.avocatB;
    setScore((prev) => ({ ...prev, [gagnant]: (prev[gagnant] ?? 0) + 1 }));
    setVoteFaitCeTour(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const terminerSoiree = () => {
    arreterTimer();
    router.replace({
      pathname: "/fin-de-soiree",
      params: { tours: String(tour), palier: palierActuel, score: JSON.stringify(score) },
    });
  };

  const classement = Object.entries(score).sort((a, b) => b[1] - a[1]);

  return (
    <View style={styles.conteneur}>
      <SelecteurPalier
        palierActuel={palierActuel}
        mode={mode}
        onChoisir={(p) => {
          setEnMortSubite(false);
          choisirPalierManuel(p);
          piocherDilemme(p, false);
        }}
        onRepasserAuto={passerEnAuto}
      />
      {vientDeChangerDePalier && <Text style={styles.alerte}>⬆ Changement de palier !</Text>}
      {enMortSubite && <Text style={styles.alerteMortSubite}>⚡ MORT SUBITE — 3 secondes, aucune justification</Text>}

      <View style={styles.roles}>
        <Text style={styles.role}>⚖️ Accusé : {roles.accuse}</Text>
        <Text style={styles.role}>🗣️ Avocat A : {roles.avocatA}</Text>
        <Text style={styles.role}>🗣️ Avocat B : {roles.avocatB}</Text>
        {roles.juges.length > 0 && <Text style={styles.role}>👥 Juges : {roles.juges.join(", ")}</Text>}
      </View>

      <View style={styles.carte}>
        <Text style={styles.question}>
          {dilemme ? dilemme.texte : "Aucun dilemme disponible pour ce palier."}
        </Text>
      </View>

      <View style={styles.timerZone}>
        {avocatActif ? (
          <Text style={[styles.timer, tempsRestant <= 5 && styles.timerUrgent]}>
            ⏱ Avocat {avocatActif} — {tempsRestant}s
          </Text>
        ) : (
          <Pressable style={styles.boutonDemarrer} onPress={() => demarrerTimer("A")}>
            <Text style={styles.texteBouton}>
              Lancer les plaidoiries ({dureePlaidoirie}s + {dureePlaidoirie}s)
            </Text>
          </Pressable>
        )}
      </View>

      <View style={styles.vote}>
        <Pressable style={[styles.boutonVote, styles.voteA]} onPress={() => voterAvocat("A")}>
          <Text style={styles.texteVote}>🏆 Avocat A convainc</Text>
        </Pressable>
        <Pressable style={[styles.boutonVote, styles.voteB]} onPress={() => voterAvocat("B")}>
          <Text style={styles.texteVote}>🏆 Avocat B convainc</Text>
        </Pressable>
      </View>

      {classement.length > 0 && (
        <Text style={styles.scoreTexte}>
          {classement.map(([nom, v]) => `${nom} (${v})`).join(" · ")}
        </Text>
      )}

      {reglages.mortSubiteActive && palierActuel === "palier4" && !enMortSubite && (
        <Pressable style={styles.boutonMortSubite} onPress={lancerMortSubite}>
          <Text style={styles.texteMortSubite}>⚡ Manche Mort Subite</Text>
        </Pressable>
      )}

      <View style={styles.ligneBoutons}>
        <Pressable style={styles.boutonSecondaire} onPress={terminerSoiree}>
          <Text style={styles.texteSecondaire}>Terminer la soirée</Text>
        </Pressable>
        {voteFaitCeTour ? (
          <Animated.View entering={FadeIn.duration(220)} exiting={FadeOut.duration(120)} style={styles.boutonFlex}>
            <Pressable style={styles.bouton} onPress={nouveauTour}>
              <Text style={styles.texteBouton}>Tour suivant ({tour + 1})</Text>
            </Pressable>
          </Animated.View>
        ) : (
          <View style={[styles.boutonFlex, styles.boutonEnAttente]}>
            <Text style={styles.texteEnAttente}>Vote pour un avocat ⤴</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  conteneur: { flex: 1, backgroundColor: couleurs.fond, padding: 20, gap: 12 },
  alerte: { color: couleurs.accent, textAlign: "center", fontFamily: police.semiBold },
  alerteMortSubite: { color: couleurs.danger, textAlign: "center", fontFamily: police.bold },
  roles: { backgroundColor: couleurs.fondCarte, borderRadius: 14, padding: 14, gap: 4 },
  role: { color: couleurs.texte, fontSize: 13, fontFamily: police.medium },
  carte: { backgroundColor: couleurs.fondCarte, borderRadius: 18, padding: 20, minHeight: 100, justifyContent: "center" },
  question: { color: couleurs.texte, fontSize: 16, textAlign: "center", lineHeight: 22, fontFamily: police.medium },
  timerZone: { alignItems: "center", justifyContent: "center", minHeight: 50 },
  timer: { color: couleurs.accent, fontSize: 26, fontFamily: police.bold },
  timerUrgent: { color: couleurs.danger },
  boutonDemarrer: { backgroundColor: couleurs.fondCarte, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 20 },
  vote: { flexDirection: "row", gap: 10 },
  boutonVote: { flex: 1, borderRadius: 12, paddingVertical: 10, alignItems: "center" },
  voteA: { backgroundColor: "#FF5F6D" },
  voteB: { backgroundColor: "#4A90E2" },
  texteVote: { color: "#fff", fontFamily: police.semiBold, fontSize: 12 },
  scoreTexte: { color: couleurs.texteAttenue, fontSize: 12, textAlign: "center", fontFamily: police.medium },
  boutonMortSubite: { borderWidth: 1, borderColor: couleurs.danger, borderRadius: 12, paddingVertical: 10, alignItems: "center" },
  texteMortSubite: { color: couleurs.danger, fontFamily: police.semiBold, fontSize: 13 },
  ligneBoutons: { flexDirection: "row", gap: 10, marginTop: "auto" },
  boutonFlex: { flex: 1, marginTop: 0 },
  boutonSecondaire: { borderWidth: 1, borderColor: couleurs.texteAttenue, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 14, justifyContent: "center" },
  texteSecondaire: { color: couleurs.texteAttenue, fontSize: 12, fontFamily: police.semiBold },
  bouton: { backgroundColor: couleurs.accent, borderRadius: 14, paddingVertical: 14, alignItems: "center" },
  texteBouton: { color: "#0E0E14", fontFamily: police.bold, fontSize: 14, textAlign: "center" },
  boutonEnAttente: {
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: couleurs.texteAttenue,
    borderStyle: "dashed",
  },
  texteEnAttente: { color: couleurs.texteAttenue, fontSize: 12, fontFamily: police.medium },
});
