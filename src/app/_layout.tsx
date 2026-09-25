import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import {
  useFonts,
  Fredoka_400Regular,
  Fredoka_500Medium,
  Fredoka_600SemiBold,
  Fredoka_700Bold,
} from "@expo-google-fonts/fredoka";
import { couleurs } from "@/theme/theme";

export default function RacineLayout() {
  const [policesChargees] = useFonts({
    Fredoka_400Regular,
    Fredoka_500Medium,
    Fredoka_600SemiBold,
    Fredoka_700Bold,
  });

  if (!policesChargees) {
    return <View style={{ flex: 1, backgroundColor: couleurs.fond }} />;
  }

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: couleurs.fond },
          headerTintColor: couleurs.texte,
          headerTitleStyle: { fontFamily: "Fredoka_600SemiBold" },
          contentStyle: { backgroundColor: couleurs.fond },
          headerShadowVisible: false,
        }}
      >
        <Stack.Screen name="index" options={{ title: "Mon Jeu", headerShown: false }} />
        <Stack.Screen name="parametres" options={{ title: "Paramètres" }} />
        <Stack.Screen name="mes-questions" options={{ title: "Mes questions" }} />
        <Stack.Screen name="categorie/[cat]" options={{ title: "Choisir un mode" }} />
        <Stack.Screen name="jeu/tu-preferes" options={{ title: "Tu Préfères", headerShown: false }} />
        <Stack.Screen name="jeu/action-verite" options={{ title: "Action ou Vérité" }} />
        <Stack.Screen name="jeu/tribunal-setup" options={{ title: "Le Tribunal des Dilemmes" }} />
        <Stack.Screen name="jeu/tribunal" options={{ title: "Le Tribunal des Dilemmes", headerBackVisible: false }} />
        <Stack.Screen name="fin-de-soiree" options={{ title: "Fin de soirée", headerBackVisible: false }} />
      </Stack>
    </>
  );
}
