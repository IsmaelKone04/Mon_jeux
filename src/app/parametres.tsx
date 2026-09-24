import { Pressable, StyleSheet, Switch, Text, View } from "react-native";
import { router } from "expo-router";
import { couleurs, police } from "@/theme/theme";
import { useReglages } from "@/hooks/useReglages";
import { BORNES } from "@/types/reglages";

function LigneCompteur({
  label,
  valeur,
  min,
  max,
  pas,
  suffixe,
  onChanger,
}: {
  label: string;
  valeur: number;
  min: number;
  max: number;
  pas: number;
  suffixe: string;
  onChanger: (v: number) => void;
}) {
  return (
    <View style={styles.ligne}>
      <Text style={styles.libelle}>{label}</Text>
      <View style={styles.compteur}>
        <Pressable
          style={styles.boutonCompteur}
          disabled={valeur <= min}
          onPress={() => onChanger(Math.max(min, valeur - pas))}
        >
          <Text style={styles.texteBoutonCompteur}>−</Text>
        </Pressable>
        <Text style={styles.valeurCompteur}>
          {valeur} {suffixe}
        </Text>
        <Pressable
          style={styles.boutonCompteur}
          disabled={valeur >= max}
          onPress={() => onChanger(Math.min(max, valeur + pas))}
        >
          <Text style={styles.texteBoutonCompteur}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function EcranParametres() {
  const { reglages, charge, mettreAJour, reinitialiser } = useReglages();

  if (!charge) return <View style={styles.conteneur} />;

  return (
    <View style={styles.conteneur}>
      <Text style={styles.titre}>⚙️ Paramètres</Text>

      <LigneCompteur
        label="Tours avant changement de palier"
        valeur={reglages.toursParPalier}
        min={BORNES.toursParPalier.min}
        max={BORNES.toursParPalier.max}
        pas={BORNES.toursParPalier.pas}
        suffixe="tours"
        onChanger={(v) => mettreAJour({ toursParPalier: v })}
      />

      <LigneCompteur
        label="Durée de plaidoirie (Tribunal)"
        valeur={reglages.dureePlaidoirie}
        min={BORNES.dureePlaidoirie.min}
        max={BORNES.dureePlaidoirie.max}
        pas={BORNES.dureePlaidoirie.pas}
        suffixe="s"
        onChanger={(v) => mettreAJour({ dureePlaidoirie: v })}
      />

      <View style={styles.ligne}>
        <Text style={styles.libelle}>Manche Mort Subite (palier 4)</Text>
        <Switch
          value={reglages.mortSubiteActive}
          onValueChange={(v) => mettreAJour({ mortSubiteActive: v })}
          trackColor={{ false: couleurs.fondCarte, true: couleurs.accent }}
        />
      </View>

      <View style={styles.ligne}>
        <Text style={styles.libelle}>Son (alertes du timer)</Text>
        <Switch
          value={reglages.sonActif}
          onValueChange={(v) => mettreAJour({ sonActif: v })}
          trackColor={{ false: couleurs.fondCarte, true: couleurs.accent }}
        />
      </View>

      <Pressable style={styles.boutonSecondaire} onPress={reinitialiser}>
        <Text style={styles.texteSecondaire}>Réinitialiser les réglages</Text>
      </Pressable>

      <Pressable style={styles.bouton} onPress={() => router.back()}>
        <Text style={styles.texteBouton}>Retour</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  conteneur: { flex: 1, backgroundColor: couleurs.fond, padding: 20, gap: 18 },
  titre: { color: couleurs.texte, fontSize: 26, fontFamily: police.bold, marginTop: 8 },
  ligne: {
    backgroundColor: couleurs.fondCarte,
    borderRadius: 14,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  libelle: { color: couleurs.texte, fontSize: 14, flex: 1, fontFamily: police.medium },
  compteur: { flexDirection: "row", alignItems: "center", gap: 12 },
  boutonCompteur: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: couleurs.fond,
    alignItems: "center",
    justifyContent: "center",
  },
  texteBoutonCompteur: { color: couleurs.texte, fontSize: 18, fontFamily: police.semiBold },
  valeurCompteur: { color: couleurs.accent, fontSize: 14, fontFamily: police.semiBold, minWidth: 56, textAlign: "center" },
  boutonSecondaire: { borderWidth: 1, borderColor: couleurs.texteAttenue, borderRadius: 12, paddingVertical: 12, alignItems: "center" },
  texteSecondaire: { color: couleurs.texteAttenue, fontFamily: police.semiBold },
  bouton: { backgroundColor: couleurs.accent, borderRadius: 14, paddingVertical: 14, alignItems: "center", marginTop: "auto" },
  texteBouton: { color: "#0E0E14", fontFamily: police.bold, fontSize: 15 },
});
