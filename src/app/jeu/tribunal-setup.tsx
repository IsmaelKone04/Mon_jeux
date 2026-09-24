import { useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import type { Categorie } from "@/types/questions";
import { couleurs, police } from "@/theme/theme";

const MIN_JOUEURS = 4;
const MAX_LONGUEUR_PRENOM = 20;

export default function ConfigurationTribunal() {
  const { cat } = useLocalSearchParams<{ cat: Categorie }>();
  const [prenoms, setPrenoms] = useState<string[]>(["", "", "", ""]);

  const ajouterJoueur = () => setPrenoms((p) => [...p, ""]);
  const modifier = (index: number, valeur: string) =>
    setPrenoms((p) => p.map((v, i) => (i === index ? valeur : v)));
  const retirer = (index: number) => setPrenoms((p) => p.filter((_, i) => i !== index));

  const joueursValides = prenoms.map((p) => p.trim()).filter((p) => p.length > 0);
  const pretAJouer = joueursValides.length >= MIN_JOUEURS;

  const demarrer = () => {
    router.push({
      pathname: "/jeu/tribunal",
      params: { cat, joueurs: JSON.stringify(joueursValides) },
    });
  };

  return (
    <View style={styles.conteneur}>
      <Text style={styles.titre}>Joueurs ({joueursValides.length}/{MIN_JOUEURS} min.)</Text>
      <FlatList
        data={prenoms}
        keyExtractor={(_, i) => String(i)}
        contentContainerStyle={styles.liste}
        renderItem={({ item, index }) => (
          <View style={styles.ligne}>
            <TextInput
              style={styles.champ}
              placeholder={`Joueur ${index + 1}`}
              placeholderTextColor={couleurs.texteAttenue}
              value={item}
              onChangeText={(v) => modifier(index, v)}
              maxLength={MAX_LONGUEUR_PRENOM}
            />
            {prenoms.length > MIN_JOUEURS && (
              <Pressable onPress={() => retirer(index)}>
                <Text style={styles.retirer}>✕</Text>
              </Pressable>
            )}
          </View>
        )}
      />
      <Pressable style={styles.boutonSecondaire} onPress={ajouterJoueur}>
        <Text style={styles.texteSecondaire}>+ Ajouter un joueur</Text>
      </Pressable>
      <Pressable style={[styles.bouton, !pretAJouer && styles.boutonDesactive]} onPress={demarrer} disabled={!pretAJouer}>
        <Text style={styles.texteBouton}>Démarrer le procès</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  conteneur: { flex: 1, backgroundColor: couleurs.fond, padding: 20, gap: 16 },
  titre: { color: couleurs.texte, fontSize: 20, fontFamily: police.bold, marginTop: 8 },
  liste: { gap: 10 },
  ligne: { flexDirection: "row", alignItems: "center", gap: 10 },
  champ: {
    flex: 1,
    backgroundColor: couleurs.fondCarte,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: couleurs.texte,
    fontFamily: police.medium,
  },
  retirer: { color: couleurs.danger, fontSize: 18, paddingHorizontal: 6 },
  boutonSecondaire: { borderWidth: 1, borderColor: couleurs.texteAttenue, borderRadius: 12, paddingVertical: 12, alignItems: "center" },
  texteSecondaire: { color: couleurs.texteAttenue, fontFamily: police.semiBold },
  bouton: { backgroundColor: couleurs.accent, borderRadius: 14, paddingVertical: 14, alignItems: "center", marginTop: "auto" },
  boutonDesactive: { opacity: 0.4 },
  texteBouton: { color: "#0E0E14", fontFamily: police.bold, fontSize: 15 },
});
