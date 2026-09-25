import { useState } from "react";
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import type { Categorie, PalierKey } from "@/types/questions";
import type { ModeQuestionPerso } from "@/types/questionsPerso";
import { LABELS_MODE, LONGUEUR_MAX_CHOIX, LONGUEUR_MAX_TEXTE } from "@/types/questionsPerso";
import { couleurs, categories, paliers, police } from "@/theme/theme";
import { useQuestionsPersonnelles } from "@/hooks/useQuestionsPersonnelles";

const MODES: ModeQuestionPerso[] = ["tuPreferes", "tribunal", "action", "verite"];
const PALIERS: PalierKey[] = ["palier1", "palier2", "palier3", "palier4"];
const CATEGORIES: Categorie[] = ["couple", "amis", "famille", "global"];

export default function EcranMesQuestions() {
  const [cat, setCat] = useState<Categorie>("famille");
  const [mode, setMode] = useState<ModeQuestionPerso>("tuPreferes");
  const [palier, setPalier] = useState<PalierKey>("palier1");
  const [texte, setTexte] = useState("");
  const [choixA, setChoixA] = useState("");
  const [choixB, setChoixB] = useState("");

  const { liste, ajouter, supprimer } = useQuestionsPersonnelles(cat);

  const avecChoix = mode === "tuPreferes" || mode === "tribunal";
  const pretAAjouter = texte.trim().length > 0 && (!avecChoix || (choixA.trim().length > 0 && choixB.trim().length > 0));

  const valider = () => {
    if (!pretAAjouter) return;
    ajouter({
      mode,
      palier,
      texte: texte.trim(),
      ...(avecChoix ? { choixA: choixA.trim(), choixB: choixB.trim() } : {}),
    });
    setTexte("");
    setChoixA("");
    setChoixB("");
  };

  return (
    <ScrollView style={styles.conteneur} contentContainerStyle={styles.contenu}>
      <Text style={styles.explication}>
        Ajoute tes propres questions : elles restent sur ton téléphone et se mélangent aux questions officielles
        pendant la partie.
      </Text>

      <Text style={styles.label}>Catégorie</Text>
      <View style={styles.ligneChoix}>
        {CATEGORIES.map((c) => (
          <Pressable
            key={c}
            style={[styles.puce, cat === c && styles.puceActive]}
            onPress={() => setCat(c)}
          >
            <Text style={styles.textePuce}>
              <Ionicons name={categories[c].icone} size={12} color={couleurs.texte} /> {categories[c].label}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Mode de jeu</Text>
      <View style={styles.ligneChoix}>
        {MODES.map((m) => (
          <Pressable key={m} style={[styles.puce, mode === m && styles.puceActive]} onPress={() => setMode(m)}>
            <Text style={styles.textePuce}>{LABELS_MODE[m]}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Palier</Text>
      <View style={styles.ligneChoix}>
        {PALIERS.map((p) => (
          <Pressable
            key={p}
            style={[styles.puce, palier === p && styles.puceActive, { borderColor: paliers[p].couleur }]}
            onPress={() => setPalier(p)}
          >
            <Text style={[styles.textePuce, { color: paliers[p].couleur }]}>{paliers[p].label}</Text>
          </Pressable>
        ))}
      </View>

      <TextInput
        style={styles.champMultiligne}
        placeholder={avecChoix ? "Le dilemme (ex : Tu préfères...)" : "Ton défi ou ta question"}
        placeholderTextColor={couleurs.texteAttenue}
        value={texte}
        onChangeText={setTexte}
        maxLength={LONGUEUR_MAX_TEXTE}
        multiline
      />

      {avecChoix && (
        <>
          <TextInput
            style={styles.champ}
            placeholder="Choix A"
            placeholderTextColor={couleurs.texteAttenue}
            value={choixA}
            onChangeText={setChoixA}
            maxLength={LONGUEUR_MAX_CHOIX}
          />
          <TextInput
            style={styles.champ}
            placeholder="Choix B"
            placeholderTextColor={couleurs.texteAttenue}
            value={choixB}
            onChangeText={setChoixB}
            maxLength={LONGUEUR_MAX_CHOIX}
          />
        </>
      )}

      <Pressable style={[styles.bouton, !pretAAjouter && styles.boutonDesactive]} onPress={valider} disabled={!pretAAjouter}>
        <Text style={styles.texteBouton}>+ Ajouter</Text>
      </Pressable>

      <Text style={styles.label}>
        Mes questions — {categories[cat].label} ({liste.length})
      </Text>
      <FlatList
        data={liste}
        keyExtractor={(q) => q.id}
        scrollEnabled={false}
        contentContainerStyle={styles.liste}
        ListEmptyComponent={<Text style={styles.vide}>Aucune question personnelle pour cette catégorie.</Text>}
        renderItem={({ item }) => (
          <View style={styles.carteQuestion}>
            <View style={styles.carteTexte}>
              <Text style={styles.carteEtiquette}>
                {LABELS_MODE[item.mode]} · {paliers[item.palier].label}
              </Text>
              <Text style={styles.carteContenu}>{item.texte}</Text>
              {item.choixA && item.choixB && (
                <Text style={styles.carteChoix}>
                  {item.choixA} — {item.choixB}
                </Text>
              )}
            </View>
            <Pressable onPress={() => supprimer(item.id)}>
              <Text style={styles.supprimer}>✕</Text>
            </Pressable>
          </View>
        )}
      />

      <Pressable style={styles.boutonSecondaire} onPress={() => router.back()}>
        <Text style={styles.texteSecondaire}>Retour</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  conteneur: { flex: 1, backgroundColor: couleurs.fond },
  contenu: { padding: 20, gap: 12, paddingBottom: 40 },
  explication: { color: couleurs.texteAttenue, fontSize: 13, marginBottom: 4, fontFamily: police.medium },
  label: { color: couleurs.texte, fontFamily: police.semiBold, fontSize: 14, marginTop: 8 },
  ligneChoix: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  puce: { borderWidth: 1, borderColor: couleurs.texteAttenue, borderRadius: 20, paddingVertical: 8, paddingHorizontal: 12 },
  puceActive: { borderColor: couleurs.accent, backgroundColor: "#2A2A38" },
  textePuce: { color: couleurs.texte, fontSize: 12, fontFamily: police.medium },
  champ: {
    backgroundColor: couleurs.fondCarte,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: couleurs.texte,
    fontFamily: police.medium,
  },
  champMultiligne: {
    backgroundColor: couleurs.fondCarte,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: couleurs.texte,
    minHeight: 70,
    textAlignVertical: "top",
    fontFamily: police.medium,
  },
  bouton: { backgroundColor: couleurs.accent, borderRadius: 14, paddingVertical: 14, alignItems: "center", marginTop: 4 },
  boutonDesactive: { opacity: 0.4 },
  texteBouton: { color: "#0E0E14", fontFamily: police.bold, fontSize: 15 },
  liste: { gap: 8 },
  vide: { color: couleurs.texteAttenue, fontSize: 13, fontFamily: police.medium, fontStyle: "italic" },
  carteQuestion: { flexDirection: "row", backgroundColor: couleurs.fondCarte, borderRadius: 12, padding: 12, gap: 10, alignItems: "flex-start" },
  carteTexte: { flex: 1, gap: 4 },
  carteEtiquette: { color: couleurs.accent, fontSize: 11, fontFamily: police.semiBold },
  carteContenu: { color: couleurs.texte, fontSize: 14, fontFamily: police.medium },
  carteChoix: { color: couleurs.texteAttenue, fontSize: 12, fontFamily: police.medium },
  supprimer: { color: couleurs.danger, fontSize: 18, paddingHorizontal: 4 },
  boutonSecondaire: { borderWidth: 1, borderColor: couleurs.texteAttenue, borderRadius: 14, paddingVertical: 14, alignItems: "center", marginTop: 16 },
  texteSecondaire: { color: couleurs.texteAttenue, fontFamily: police.semiBold },
});
