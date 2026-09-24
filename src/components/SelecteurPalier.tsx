import { Pressable, StyleSheet, Text, View } from "react-native";
import type { PalierKey } from "@/types/questions";
import { couleurs, paliers, police } from "@/theme/theme";

const ORDRE_PALIERS: PalierKey[] = ["palier1", "palier2", "palier3", "palier4"];

interface Props {
  palierActuel: PalierKey;
  mode: "auto" | "manuel";
  onChoisir: (palier: PalierKey) => void;
  onRepasserAuto: () => void;
}

export function SelecteurPalier({ palierActuel, mode, onChoisir, onRepasserAuto }: Props) {
  return (
    <View style={styles.conteneur}>
      <View style={styles.rangee}>
        {ORDRE_PALIERS.map((p) => {
          const actif = p === palierActuel;
          return (
            <Pressable
              key={p}
              onPress={() => onChoisir(p)}
              style={[
                styles.pastille,
                { borderColor: paliers[p].couleur },
                actif && { backgroundColor: paliers[p].couleur },
              ]}
            >
              <Text style={[styles.texte, actif && styles.texteActif]}>{p.replace("palier", "P")}</Text>
            </Pressable>
          );
        })}
      </View>
      {mode === "manuel" && (
        <Pressable onPress={onRepasserAuto}>
          <Text style={styles.lienAuto}>↺ Revenir à la progression automatique</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  conteneur: { alignItems: "center", gap: 6 },
  rangee: { flexDirection: "row", gap: 8 },
  pastille: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  texte: { color: couleurs.texteAttenue, fontSize: 12, fontFamily: police.semiBold },
  texteActif: { color: "#0E0E14" },
  lienAuto: { color: couleurs.texteAttenue, fontSize: 12, fontFamily: police.medium, textDecorationLine: "underline" },
});
