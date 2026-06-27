import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import {
  api,
  MEAL_TYPE_LABELS,
  type MealType,
  type Product,
} from "../api/client";
import { useUser } from "../context/UserContext";
import type { RootTabParamList } from "../navigation/types";
import { colors, shared } from "../theme";

type Props = BottomTabScreenProps<RootTabParamList, "Add">;

function guessMealType(): MealType {
  const hour = new Date().getHours();
  if (hour < 10) return "BREAKFAST";
  if (hour < 14) return "LUNCH";
  if (hour < 17) return "SNACK";
  return "DINNER";
}

export function AddScreen({ navigation, route }: Props) {
  const { user } = useUser();
  const prefill = route.params?.product ?? null;

  const [mealType, setMealType] = useState<MealType>(guessMealType());
  const [mode, setMode] = useState<"product" | "custom">(prefill ? "product" : "product");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [selected, setSelected] = useState<Product | null>(prefill);
  const [quantityG, setQuantityG] = useState(String(prefill?.servingSizeG ?? 100));
  const [customName, setCustomName] = useState("");
  const [customKcal, setCustomKcal] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (prefill) setSelected(prefill);
  }, [prefill]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    const timer = setTimeout(() => {
      void api.searchProducts(query).then((r) => setResults(r.products)).catch(() => setResults([]));
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const submit = async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const qty = Number(quantityG) || 100;
      const items =
        mode === "product" && selected
          ? [{ productId: selected.id, quantityG: qty }]
          : [
              {
                customName: customName.trim(),
                quantityG: qty,
                caloriesKcal: Number(customKcal) || 0,
              },
            ];

      if (mode === "product" && !selected) throw new Error("Välj en produkt");
      if (mode === "custom" && !customName.trim()) throw new Error("Ange namn");

      const { meal } = await api.createMeal({ userId: user.id, mealType, items });
      navigation.navigate("Photo", {
        mealId: meal.id,
        mealName: selected?.name ?? customName,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kunde inte spara");
    } finally {
      setLoading(false);
    }
  };

  const mealTypes = Object.keys(MEAL_TYPE_LABELS) as MealType[];
  const estimated =
    selected && mode === "product"
      ? Math.round((selected.caloriesKcal * (Number(quantityG) || 0)) / 100)
      : 0;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={shared.card}>
        <Text style={shared.title}>Lägg till mat</Text>
        <View style={styles.segmented}>
          {mealTypes.map((type) => (
            <Pressable
              key={type}
              style={[styles.segBtn, mealType === type && styles.segActive]}
              onPress={() => setMealType(type)}
            >
              <Text style={[styles.segText, mealType === type && styles.segTextActive]}>
                {MEAL_TYPE_LABELS[type]}
              </Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.modeRow}>
          <Pressable style={[styles.modeBtn, mode === "product" && styles.modeActive]} onPress={() => setMode("product")}>
            <Text style={mode === "product" ? styles.modeTextActive : styles.modeText}>Produkt</Text>
          </Pressable>
          <Pressable style={[styles.modeBtn, mode === "custom" && styles.modeActive]} onPress={() => setMode("custom")}>
            <Text style={mode === "custom" ? styles.modeTextActive : styles.modeText}>Egen mat</Text>
          </Pressable>
        </View>
      </View>

      {mode === "product" ? (
        <View style={shared.card}>
          <TextInput
            style={styles.input}
            placeholder="Sök produkt"
            value={query}
            onChangeText={setQuery}
          />
          {results.map((item) => (
            <Pressable
              key={item.id}
              style={[styles.result, selected?.id === item.id && styles.resultSelected]}
              onPress={() => setSelected(item)}
            >
              <Text style={styles.resultTitle}>{item.name}</Text>
              <Text style={shared.muted}>{item.brand ?? "—"} · {item.caloriesKcal} kcal</Text>
            </Pressable>
          ))}
          {selected && <Text style={styles.selected}>Vald: {selected.name}</Text>}
        </View>
      ) : (
        <View style={shared.card}>
          <TextInput style={styles.input} placeholder="Namn på maten" value={customName} onChangeText={setCustomName} />
          <TextInput
            style={[styles.input, { marginTop: 8 }]}
            placeholder="Kalorier (totalt)"
            keyboardType="numeric"
            value={customKcal}
            onChangeText={setCustomKcal}
          />
        </View>
      )}

      <View style={shared.card}>
        <Text style={styles.label}>Mängd (gram)</Text>
        <TextInput style={styles.input} keyboardType="numeric" value={quantityG} onChangeText={setQuantityG} />
        {mode === "product" && selected && (
          <Text style={[shared.muted, { marginTop: 8 }]}>Uppskattat: {estimated} kcal</Text>
        )}
        {error && <Text style={styles.error}>{error}</Text>}
        <Pressable style={[shared.btn, { marginTop: 12 }]} onPress={() => void submit()} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={shared.btnText}>Spara måltid</Text>}
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 32 },
  segmented: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 8 },
  segBtn: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: 10, backgroundColor: "#f0f4f1" },
  segActive: { backgroundColor: colors.primaryLight },
  segText: { color: colors.muted, fontSize: 13 },
  segTextActive: { color: colors.primary, fontWeight: "700" },
  modeRow: { flexDirection: "row", gap: 8, marginTop: 12 },
  modeBtn: { flex: 1, padding: 10, borderRadius: 10, borderWidth: 1, borderColor: colors.border, alignItems: "center" },
  modeActive: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  modeText: { color: colors.muted },
  modeTextActive: { color: colors.primary, fontWeight: "700" },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 12, backgroundColor: "#fbfcfb" },
  label: { marginBottom: 6, color: colors.muted },
  result: { padding: 12, borderRadius: 12, borderWidth: 1, borderColor: colors.border, marginTop: 8 },
  resultSelected: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  resultTitle: { fontWeight: "600", color: colors.text },
  selected: { marginTop: 10, fontWeight: "600", color: colors.primary },
  error: { color: colors.danger, marginTop: 8 },
});
