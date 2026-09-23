import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import type { Categorie } from "@/types/questions";
import { categories, couleurs } from "@/theme/theme";
import { BoutonProposerQuestion } from "@/components/BoutonProposerQuestion";

const LISTE_CATEGORIES = Object.keys(categories) as Categorie[];

export default function Accueil() {
  return (
    <View style={styles.conteneur}>
      <Text style={styles.titre}>Mon Jeu</Text>
      <Text style={styles.sousTitre}>Choisis une catégorie pour commencer</Text>
      <FlatList
        data={LISTE_CATEGORIES}
        keyExtractor={(item) => item}
        numColumns={2}
        columnWrapperStyle={styles.rangee}
        contentContainerStyle={styles.liste}
        renderItem={({ item }) => (
          <Pressable style={styles.carte} onPress={() => router.push(`/categorie/${item}`)}>
            <Text style={styles.icone}>{categories[item].icone}</Text>
            <Text style={styles.libelle}>{categories[item].label}</Text>
          </Pressable>
        )}
      />
      <BoutonProposerQuestion />
      <View style={styles.ligneBoutonsBas}>
        <Pressable style={styles.boutonReglages} onPress={() => router.push("/mes-questions")}>
          <Text style={styles.texteReglages}>📝 Mes questions</Text>
        </Pressable>
        <Pressable style={styles.boutonReglages} onPress={() => router.push("/parametres")}>
          <Text style={styles.texteReglages}>⚙️ Paramètres</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  conteneur: { flex: 1, backgroundColor: couleurs.fond, padding: 20, gap: 16 },
  titre: { color: couleurs.texte, fontSize: 32, fontWeight: "800", marginTop: 12 },
  sousTitre: { color: couleurs.texteAttenue, fontSize: 15, marginBottom: 8 },
  ligneBoutonsBas: { flexDirection: "row", justifyContent: "center", gap: 20 },
  boutonReglages: { alignItems: "center", paddingVertical: 6 },
  texteReglages: { color: couleurs.texteAttenue, fontSize: 13 },
  liste: { gap: 14 },
  rangee: { gap: 14 },
  carte: {
    flex: 1,
    backgroundColor: couleurs.fondCarte,
    borderRadius: 18,
    paddingVertical: 28,
    alignItems: "center",
    gap: 8,
  },
  icone: { fontSize: 36 },
  libelle: { color: couleurs.texte, fontSize: 16, fontWeight: "600" },
});
