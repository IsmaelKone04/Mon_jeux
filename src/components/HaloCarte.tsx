import { StyleSheet, View } from "react-native";

/**
 * Halo lumineux derrière une carte, dans la couleur dominante de son dégradé.
 * shadowColor + elevation ne suffit pas : Android ignore shadowColor sur les
 * vues avec elevation (l'ombre reste grise), donc le halo est simulé par des
 * anneaux translucides empilés plutôt que par une vraie ombre portée.
 */
export function HaloCarte({ couleur }: { couleur: string }) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={[styles.anneau, styles.anneauLointain, { backgroundColor: couleur }]} />
      <View style={[styles.anneau, styles.anneauExterieur, { backgroundColor: couleur }]} />
      <View style={[styles.anneau, styles.anneauInterieur, { backgroundColor: couleur }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  anneau: { position: "absolute", borderRadius: 48 },
  anneauLointain: { top: -30, left: -30, right: -30, bottom: -30, opacity: 0.18 },
  anneauExterieur: { top: -18, left: -18, right: -18, bottom: -18, opacity: 0.32 },
  anneauInterieur: { top: -8, left: -8, right: -8, bottom: -8, opacity: 0.45 },
});
