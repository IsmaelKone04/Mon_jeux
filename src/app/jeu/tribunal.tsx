import { useEffect, useMemo, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import type { Categorie } from "@/types/questions";
import { donneesCategorie } from "@/data/questions";
import { couleurs } from "@/theme/theme";
import { useProgressionPalier } from "@/hooks/useProgressionPalier";
import { SelecteurPalier } from "@/components/SelecteurPalier";

const DUREE_PLAIDOIRIE = 30;

function piocher<T>(liste: T[]): T | null {
  if (liste.length === 0) return null;
  return liste[Math.floor(Math.random() * liste.length)];
}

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
  const joueurs = useMemo<string[]>(() => JSON.parse(joueursJson ?? "[]"), [joueursJson]);

  const { palierActuel, tour, mode, tourSuivant, choisirPalierManuel, passerEnAuto, vientDeChangerDePalier } =
    useProgressionPalier();

  const [roles, setRoles] = useState<Roles>(() => distribuerRoles(joueurs));
  const [dilemme, setDilemme] = useState(() => piocher(donneesCategorie(cat).tribunal[palierActuel]));
  const [avocatActif, setAvocatActif] = useState<"A" | "B" | null>(null);
  const [tempsRestant, setTempsRestant] = useState(DUREE_PLAIDOIRIE);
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
    setTempsRestant(DUREE_PLAIDOIRIE);
    intervalRef.current = setInterval(() => {
      setTempsRestant((t) => {
        if (t <= 1) {
          arreterTimer();
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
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

  const nouveauTour = () => {
    arreterTimer();
    tourSuivant();
    setRoles(distribuerRoles(joueurs));
    setDilemme(piocher(donneesCategorie(cat).tribunal[palierActuel]));
    setAvocatActif(null);
    setTempsRestant(DUREE_PLAIDOIRIE);
  };

  return (
    <View style={styles.conteneur}>
      <SelecteurPalier
        palierActuel={palierActuel}
        mode={mode}
        onChoisir={(p) => {
          choisirPalierManuel(p);
          setDilemme(piocher(donneesCategorie(cat).tribunal[p]));
        }}
        onRepasserAuto={passerEnAuto}
      />
      {vientDeChangerDePalier && <Text style={styles.alerte}>⬆ Changement de palier !</Text>}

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
            <Text style={styles.texteBouton}>Lancer les plaidoiries (30s + 30s)</Text>
          </Pressable>
        )}
      </View>

      <Pressable style={styles.bouton} onPress={nouveauTour}>
        <Text style={styles.texteBouton}>Tour suivant ({tour + 1})</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  conteneur: { flex: 1, backgroundColor: couleurs.fond, padding: 20, gap: 14 },
  alerte: { color: couleurs.accent, textAlign: "center", fontWeight: "700" },
  roles: { backgroundColor: couleurs.fondCarte, borderRadius: 14, padding: 14, gap: 4 },
  role: { color: couleurs.texte, fontSize: 13 },
  carte: { backgroundColor: couleurs.fondCarte, borderRadius: 18, padding: 20, minHeight: 100, justifyContent: "center" },
  question: { color: couleurs.texte, fontSize: 16, textAlign: "center", lineHeight: 22 },
  timerZone: { alignItems: "center", justifyContent: "center", minHeight: 60 },
  timer: { color: couleurs.accent, fontSize: 26, fontWeight: "800" },
  timerUrgent: { color: couleurs.danger },
  boutonDemarrer: { backgroundColor: couleurs.fondCarte, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 20 },
  bouton: { backgroundColor: couleurs.accent, borderRadius: 14, paddingVertical: 14, alignItems: "center", marginTop: "auto" },
  texteBouton: { color: "#0E0E14", fontWeight: "800", fontSize: 14, textAlign: "center" },
});
