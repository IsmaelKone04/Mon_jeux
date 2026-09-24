import { Pressable, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import type { PalierKey } from "@/types/questions";
import { couleurs, paliers, police } from "@/theme/theme";

export default function EcranFinDeSoiree() {
  const { tours, palier, score: scoreJson } = useLocalSearchParams<{
    tours: string;
    palier: PalierKey;
    score?: string;
  }>();

  let score: Record<string, number> = {};
  if (scoreJson) {
    try {
      score = JSON.parse(scoreJson);
    } catch {
      // paramètre de route invalide : on ignore le score
    }
  }
  const classement = Object.entries(score).sort((a, b) => b[1] - a[1]);
  const palierInfo = palier ? paliers[palier] : null;

  return (
    <View style={styles.conteneur}>
      <Text style={styles.titre}>🌙 Fin de soirée</Text>

      <View style={styles.carte}>
        <Text style={styles.ligne}>Tours joués : {tours ?? 0}</Text>
        {palierInfo && (
          <Text style={[styles.ligne, { color: palierInfo.couleur }]}>Palier atteint : {palierInfo.label}</Text>
        )}
      </View>

      {classement.length > 0 && (
        <View style={styles.carte}>
          <Text style={styles.sousTitre}>🏆 Score du Tribunal</Text>
          {classement.map(([nom, victoires], i) => (
            <Text key={nom} style={styles.ligne}>
              {i === 0 ? "👑 " : `${i + 1}. `}
              {nom} — {victoires} victoire{victoires > 1 ? "s" : ""}
            </Text>
          ))}
        </View>
      )}

      <Pressable style={styles.bouton} onPress={() => router.replace("/")}>
        <Text style={styles.texteBouton}>Retour à l&apos;accueil</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  conteneur: { flex: 1, backgroundColor: couleurs.fond, padding: 20, gap: 16, justifyContent: "center" },
  titre: { color: couleurs.texte, fontSize: 30, fontFamily: police.bold, textAlign: "center", marginBottom: 8 },
  carte: { backgroundColor: couleurs.fondCarte, borderRadius: 16, padding: 18, gap: 8 },
  sousTitre: { color: couleurs.accent, fontFamily: police.bold, fontSize: 15, marginBottom: 4 },
  ligne: { color: couleurs.texte, fontSize: 15, fontFamily: police.medium },
  bouton: { backgroundColor: couleurs.accent, borderRadius: 14, paddingVertical: 16, alignItems: "center", marginTop: 12 },
  texteBouton: { color: "#0E0E14", fontFamily: police.bold, fontSize: 15 },
});
