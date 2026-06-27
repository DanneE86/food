import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, type DailyLog, type Meal, type UserGoals } from "../api/client";
import { MealList } from "../components/MealList";
import { NutritionCard } from "../components/NutritionCard";
import { useUser } from "../hooks/useUser";

export function HomePage() {
  const { user } = useUser();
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
      setError(err instanceof Error ? err.message : "Kunde inte ladda data");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void load();
  }, [load]);

  if (!user) {
    return <p className="muted center">Ingen användare vald.</p>;
  }

  if (loading) {
    return <p className="muted center">Laddar dagens mat…</p>;
  }

  if (error) {
    return (
      <div className="card banner-error">
        <p>{error}</p>
        <button type="button" className="btn" onClick={() => void load()}>
          Försök igen
        </button>
      </div>
    );
  }

  return (
    <div className="stack">
      {dailyLog && <NutritionCard dailyLog={dailyLog} goals={goals} />}

      <div className="quick-actions">
        <Link to="/skanna" className="action-tile">
          <span>📷</span>
          <strong>Skanna barkod</strong>
        </Link>
        <Link to="/lagg-till" className="action-tile">
          <span>➕</span>
          <strong>Lägg till mat</strong>
        </Link>
        <Link to="/foto" className="action-tile">
          <span>🖼️</span>
          <strong>Ta foto</strong>
        </Link>
      </div>

      <MealList meals={meals} />

      <button type="button" className="btn btn-ghost" onClick={() => void load()}>
        Uppdatera
      </button>
    </div>
  );
}
