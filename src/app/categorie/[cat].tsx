import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import type { Categorie } from "@/types/questions";
import { categories, couleurs, police } from "@/theme/theme";

const MODES: { cle: string; route: string; label: string; description: string }[] = [
  { cle: "tuPreferes", route: "jeu/tu-preferes", label: "Tu Préfères", description: "Choisis entre deux options, une carte à la fois." },
  { cle: "actionOuVerite", route: "jeu/action-verite", label: "Action ou Vérité", description: "Relève un défi ou réponds sans filtre." },
  { cle: "tribunal", route: "jeu/tribunal-setup", label: "Le Tribunal des Dilemmes", description: "Un accusé, deux avocats, un jury à convaincre." },
];
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function CarteMode({ mode, cat, degrade }: { mode: (typeof MODES)[number]; cat: Categorie; degrade: readonly string[] }) {
  const echelle = useSharedValue(1);
  const styleAnime = useAnimatedStyle(() => ({ transform: [{ scale: echelle.value }] }));

  const surAppuiDebut = () => {
    // Mutation intentionnelle d'une SharedValue Reanimated (hors état React) :
    // le lint react-compiler la signale à tort comme un état immuable.
    // eslint-disable-next-line react-hooks/immutability
    echelle.value = withSpring(0.97, { damping: 16, stiffness: 220 });
  };
  const surAppuiFin = () => {
    // eslint-disable-next-line react-hooks/immutability
    echelle.value = withSpring(1, { damping: 16, stiffness: 220 });
  };

  return (
    <AnimatedPressable
      style={[{ shadowColor: degrade[0] }, styles.carteEnveloppe, styleAnime]}
      onPressIn={surAppuiDebut}
      onPressOut={surAppuiFin}
      onPress={() => router.push({ pathname: `/${mode.route}` as never, params: { cat } })}
    >
      <LinearGradient
        colors={degrade as [string, string, ...string[]]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.carte}
      >
        <Text style={styles.libelle}>{mode.label}</Text>
        <Text style={styles.description}>{mode.description}</Text>
      </LinearGradient>
    </AnimatedPressable>
  );
}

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
          <CarteMode key={mode.cle} mode={mode} cat={cat} degrade={categorie.degrade} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  conteneur: { flex: 1, backgroundColor: couleurs.fond, padding: 20, gap: 20 },
  titre: { color: couleurs.texte, fontSize: 26, fontFamily: police.bold, marginTop: 8 },
  liste: { gap: 16, flex: 1 },
  carteEnveloppe: {
    flex: 1,
    borderRadius: 28,
    shadowOpacity: 0.4,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  carte: { flex: 1, borderRadius: 28, padding: 24, justifyContent: "center", gap: 8 },
  libelle: { color: "#fff", fontSize: 22, fontFamily: police.bold },
  description: { color: "rgba(255,255,255,0.85)", fontSize: 14, fontFamily: police.medium },
});
