import { Pressable, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import type { Categorie } from "@/types/questions";
import { categories, couleurs } from "@/theme/theme";

const MODES: { cle: string; route: string; label: string; description: string }[] = [
  { cle: "tuPreferes", route: "jeu/tu-preferes", label: "Tu Préfères", description: "Choisis entre deux options, une carte à la fois." },
  { cle: "actionOuVerite", route: "jeu/action-verite", label: "Action ou Vérité", description: "Relève un défi ou réponds sans filtre." },
  { cle: "tribunal", route: "jeu/tribunal-setup", label: "Le Tribunal des Dilemmes", description: "Un accusé, deux avocats, un jury à convaincre." },
];

export default function ChoixMode() {
  const { cat } = useLocalSearchParams<{ cat: Categorie }>();
  const categorie = categories[cat];

  return (
    <View style={styles.conteneur}>
      <Text style={styles.titre}>
        {categorie.icone} {categorie.label}
      </Text>
      <View style={styles.liste}>
        {MODES.map((mode) => (
          <Pressable
            key={mode.cle}
            style={styles.carte}
            onPress={() => router.push({ pathname: `/${mode.route}` as never, params: { cat } })}
          >
            <Text style={styles.libelle}>{mode.label}</Text>
            <Text style={styles.description}>{mode.description}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  conteneur: { flex: 1, backgroundColor: couleurs.fond, padding: 20, gap: 20 },
  titre: { color: couleurs.texte, fontSize: 26, fontWeight: "800", marginTop: 8 },
  liste: { gap: 14 },
  carte: { backgroundColor: couleurs.fondCarte, borderRadius: 16, padding: 18, gap: 6 },
  libelle: { color: couleurs.texte, fontSize: 18, fontWeight: "700" },
  description: { color: couleurs.texteAttenue, fontSize: 13 },
});
