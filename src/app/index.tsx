import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Categorie } from "@/types/questions";
import { categories, couleurs, police } from "@/theme/theme";
import { BoutonProposerQuestion } from "@/components/BoutonProposerQuestion";
import { HaloCarte } from "@/components/HaloCarte";

const LISTE_CATEGORIES = Object.keys(categories) as Categorie[];
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function CarteCategorie({ item }: { item: Categorie }) {
  const echelle = useSharedValue(1);
  const styleAnime = useAnimatedStyle(() => ({ transform: [{ scale: echelle.value }] }));

  const surAppuiDebut = () => {
    // Mutation intentionnelle d'une SharedValue Reanimated (hors état React) :
    // le lint react-compiler la signale à tort comme un état immuable.
    // eslint-disable-next-line react-hooks/immutability
    echelle.value = withSpring(0.96, { damping: 16, stiffness: 220 });
  };
  const surAppuiFin = () => {
    // eslint-disable-next-line react-hooks/immutability
    echelle.value = withSpring(1, { damping: 16, stiffness: 220 });
  };

  return (
    <View style={styles.enveloppeExterne}>
      <HaloCarte couleur={categories[item].degrade[0]} />
      <AnimatedPressable
        style={[styles.carteEnveloppe, styleAnime]}
        onPressIn={surAppuiDebut}
        onPressOut={surAppuiFin}
        onPress={() => router.push(`/categorie/${item}`)}
      >
        <LinearGradient
          colors={categories[item].degrade}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.carte}
        >
          <Ionicons name={categories[item].icone} size={44} color="rgba(255,255,255,0.85)" />
          <Text style={styles.libelle}>{categories[item].label}</Text>
        </LinearGradient>
      </AnimatedPressable>
    </View>
  );
}

export default function Accueil() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.conteneur, { paddingTop: insets.top + 12 }]}>
      <Text style={styles.titre}>Mon Jeu</Text>
      <Text style={styles.sousTitre}>Choisis une catégorie pour commencer</Text>
      <FlatList
        data={LISTE_CATEGORIES}
        keyExtractor={(item) => item}
        numColumns={2}
        columnWrapperStyle={styles.rangee}
        contentContainerStyle={styles.liste}
        renderItem={({ item }) => <CarteCategorie item={item} />}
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
  titre: { color: couleurs.texte, fontSize: 34, fontFamily: police.bold, marginTop: 12 },
  sousTitre: { color: couleurs.texteAttenue, fontSize: 15, fontFamily: police.medium, marginBottom: 8 },
  ligneBoutonsBas: { flexDirection: "row", justifyContent: "center", gap: 20 },
  boutonReglages: { alignItems: "center", paddingVertical: 6 },
  texteReglages: { color: couleurs.texteAttenue, fontSize: 13, fontFamily: police.medium },
  liste: { gap: 16, paddingBottom: 12 },
  rangee: { gap: 16 },
  enveloppeExterne: { flex: 1, aspectRatio: 0.74 },
  carteEnveloppe: { flex: 1, borderRadius: 32 },
  carte: {
    flex: 1,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  libelle: { color: "#fff", fontSize: 23, fontFamily: police.bold },
});
