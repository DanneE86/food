import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import { api, MEAL_TYPE_LABELS, type MealType } from "../api/client";
import { useUser } from "../context/UserContext";
import type { RootTabParamList } from "../navigation/types";
import { colors, shared } from "../theme";

type Props = BottomTabScreenProps<RootTabParamList, "Photo">;

export function PhotoScreen({ navigation, route }: Props) {
  const { user } = useUser();
  const params = route.params;
  const [mealId, setMealId] = useState(params?.mealId ?? "");
  const [mealType, setMealType] = useState<MealType>("LUNCH");
  const [customName, setCustomName] = useState(params?.mealName ?? "");
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      setError("Kamera nekad. Tillåt kamera i Android-inställningar.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
      allowsEditing: true,
    });

    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
      setError(null);
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      quality: 0.8,
      allowsEditing: true,
    });
    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
      setError(null);
    }
  };

  const upload = async () => {
    if (!user || !imageUri) return;
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      let targetMealId = mealId;
      if (!targetMealId) {
        if (!customName.trim()) throw new Error("Ange vad du åt");
        const { meal } = await api.createMeal({
          userId: user.id,
          mealType,
          items: [{ customName: customName.trim(), quantityG: 100, caloriesKcal: 0 }],
        });
        targetMealId = meal.id;
        setMealId(meal.id);
      }

      await api.uploadMealPhoto(targetMealId, imageUri);
      setMessage("Foto sparat!");
      setTimeout(() => navigation.navigate("Home"), 800);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Uppladdning misslyckades");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={shared.card}>
        <Text style={shared.title}>Foto av maten</Text>
        <Pressable style={shared.btn} onPress={() => void takePhoto()}>
          <Text style={shared.btnText}>Ta foto med kamera</Text>
        </Pressable>
        <Pressable style={[styles.btnGhost, { marginTop: 8 }]} onPress={() => void pickImage()}>
          <Text style={styles.btnGhostText}>Välj från galleri</Text>
        </Pressable>
        {imageUri && <Image source={{ uri: imageUri }} style={styles.preview} />}
      </View>

      {!params?.mealId && (
        <View style={shared.card}>
          <Text style={styles.label}>Vad åt du?</Text>
          <TextInput style={styles.input} value={customName} onChangeText={setCustomName} placeholder="t.ex. Pasta" />
          <Text style={[styles.label, { marginTop: 12 }]}>Måltid</Text>
          {(Object.keys(MEAL_TYPE_LABELS) as MealType[]).map((type) => (
            <Pressable
              key={type}
              style={[styles.mealChip, mealType === type && styles.mealChipActive]}
              onPress={() => setMealType(type)}
            >
              <Text style={mealType === type ? styles.mealChipTextActive : styles.mealChipText}>
                {MEAL_TYPE_LABELS[type]}
              </Text>
            </Pressable>
          ))}
        </View>
      )}

      {error && <Text style={styles.error}>{error}</Text>}
      {message && <Text style={styles.success}>{message}</Text>}

      <Pressable style={shared.btn} onPress={() => void upload()} disabled={!imageUri || loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={shared.btnText}>Spara foto</Text>}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 32 },
  preview: { width: "100%", height: 220, borderRadius: 16, marginTop: 12 },
  label: { color: colors.muted, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 12, backgroundColor: "#fbfcfb" },
  mealChip: { padding: 10, borderRadius: 10, borderWidth: 1, borderColor: colors.border, marginTop: 8 },
  mealChipActive: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  mealChipText: { color: colors.muted },
  mealChipTextActive: { color: colors.primary, fontWeight: "700" },
  btnGhost: { borderWidth: 1, borderColor: colors.border, borderRadius: 14, paddingVertical: 14, alignItems: "center" },
  btnGhostText: { color: colors.primary, fontWeight: "700" },
  error: { color: colors.danger, marginBottom: 8 },
  success: { color: colors.primary, marginBottom: 8 },
});
