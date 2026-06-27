import type { DailyLog, UserGoals } from "../api/client";

type Props = {
  dailyLog: DailyLog;
  goals: UserGoals | null;
};

function ProgressBar({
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
    <div className="progress-block">
      <div className="progress-head">
        <span>{label}</span>
        <span>
          {Math.round(value)}
          {goal ? ` / ${Math.round(goal)}` : ""} {unit}
        </span>
      </div>
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function NutritionCard({ dailyLog, goals }: Props) {
  return (
    <section className="card nutrition-card">
      <h2>Dagens intag</h2>
      <p className="big-number">
        {Math.round(dailyLog.totalCalories)}
        <span>kcal</span>
      </p>
      <p className="muted">{dailyLog.mealCount} måltider loggade</p>

      <ProgressBar
        label="Kalorier"
        value={dailyLog.totalCalories}
        goal={goals?.calorieGoal}
        unit="kcal"
      />
      <ProgressBar
        label="Protein"
        value={dailyLog.totalProteinG}
        goal={goals?.proteinGoalG}
        unit="g"
      />
      <ProgressBar
        label="Kolhydrater"
        value={dailyLog.totalCarbsG}
        goal={goals?.carbsGoalG}
        unit="g"
      />
      <ProgressBar
        label="Fett"
        value={dailyLog.totalFatG}
        goal={goals?.fatGoalG}
        unit="g"
      />
    </section>
  );
}
