import { Pressable, StyleSheet, Text } from "react-native";
import * as MailComposer from "expo-mail-composer";
import { couleurs, police } from "@/theme/theme";

const EMAIL_DEVELOPPEUR = "ismaelkone171@gmail.com";

export function BoutonProposerQuestion() {
  const proposer = async () => {
    const disponible = await MailComposer.isAvailableAsync();
    if (!disponible) return;
    await MailComposer.composeAsync({
      recipients: [EMAIL_DEVELOPPEUR],
      subject: "Proposition de question — Mon Jeu",
      body: "Voici ma proposition de question :\n\n",
    });
  };

  return (
    <Pressable style={styles.bouton} onPress={proposer}>
      <Text style={styles.texte}>✉️ Proposer une question</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bouton: {
    borderWidth: 1,
    borderColor: couleurs.texteAttenue,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignItems: "center",
  },
  texte: { color: couleurs.texteAttenue, fontSize: 13, fontFamily: police.medium },
});
