import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import {
  api,
  MEAL_TYPE_LABELS,
  type DailyLog,
  type Meal,
  type UserGoals,
} from "../api/client";
import { useUser } from "../context/UserContext";
import { colors, shared } from "../theme";

function ProgressRow({
  label,
  value,
  goal,
  unit,
}: {
  label: string;
  value: number;
  goal: number | null | undefined;
  unit: string;
}) {
  const pct = goal && goal > 0 ? Math.min(100, (value / goal) * 100) : 0;
  return (
    <View style={styles.progressBlock}>
      <View style={styles.progressHead}>
        <Text style={styles.progressLabel}>{label}</Text>
        <Text style={styles.progressValue}>
          {Math.round(value)}
          {goal ? ` / ${Math.round(goal)}` : ""} {unit}
        </Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${pct}%` }]} />
      </View>
    </View>
  );
}

export function HomeScreen() {
  const { user, loading: userLoading, error: userError } = useUser();
  const [dailyLog, setDailyLog] = useState<DailyLog | null>(null);
  const [goals, setGoals] = useState<UserGoals | null>(null);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const [nutrition, mealsRes] = await Promise.all([
        api.getDailyNutrition(user.id),
        api.getMeals(user.id),
      ]);
      setDailyLog(nutrition.dailyLog);
      setGoals(nutrition.goals);
      setMeals(mealsRes.meals);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kunde inte ladda");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  if (userLoading || (loading && !dailyLog)) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  if (userError || error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{userError ?? error}</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void load()} />}
    >
      {dailyLog && (
        <View style={shared.card}>
          <Text style={shared.title}>Dagens intag</Text>
          <Text style={styles.kcal}>{Math.round(dailyLog.totalCalories)} kcal</Text>
          <Text style={shared.muted}>{dailyLog.mealCount} måltider</Text>
          <ProgressRow label="Kalorier" value={dailyLog.totalCalories} goal={goals?.calorieGoal} unit="kcal" />
          <ProgressRow label="Protein" value={dailyLog.totalProteinG} goal={goals?.proteinGoalG} unit="g" />
          <ProgressRow label="Kolhydrater" value={dailyLog.totalCarbsG} goal={goals?.carbsGoalG} unit="g" />
          <ProgressRow label="Fett" value={dailyLog.totalFatG} goal={goals?.fatGoalG} unit="g" />
        </View>
      )}

      <Text style={styles.sectionTitle}>Dagens måltider</Text>
      {meals.length === 0 ? (
        <View style={shared.card}>
          <Text style={shared.muted}>Inga måltider ännu. Skanna en barkod under Skanna.</Text>
        </View>
      ) : (
        meals.map((meal) => {
          const total = meal.items.reduce((s, i) => s + i.caloriesKcal, 0);
          return (
            <View key={meal.id} style={shared.card}>
              <View style={styles.mealHead}>
                <Text style={styles.mealType}>{MEAL_TYPE_LABELS[meal.mealType]}</Text>
                <Text style={styles.mealKcal}>{Math.round(total)} kcal</Text>
              </View>
              {meal.items.map((item) => (
                <Text key={item.id} style={shared.muted}>
                  {item.product?.name ?? item.customName} · {item.quantityG} g
                </Text>
              ))}
            </View>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 32 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24, backgroundColor: colors.bg },
  error: { color: colors.danger, textAlign: "center" },
  kcal: { fontSize: 36, fontWeight: "800", color: colors.primary, marginVertical: 4 },
  progressBlock: { marginTop: 12 },
  progressHead: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  progressLabel: { color: colors.text },
  progressValue: { color: colors.muted, fontSize: 13 },
  track: { height: 8, backgroundColor: "#e8efe9", borderRadius: 999, overflow: "hidden" },
  fill: { height: "100%", backgroundColor: colors.primary },
  sectionTitle: { fontSize: 18, fontWeight: "700", marginBottom: 8, color: colors.text },
  mealHead: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  mealType: { fontWeight: "700", color: colors.text },
  mealKcal: { color: colors.primary, fontWeight: "600" },
});
