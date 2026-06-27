import { MEAL_TYPE_LABELS, type Meal } from "../api/client";

type Props = {
  meals: Meal[];
};

export function MealList({ meals }: Props) {
  if (meals.length === 0) {
    return (
      <section className="card empty-card">
        <h2>Inga måltider idag</h2>
        <p className="muted">Skanna en barkod eller lägg till mat manuellt.</p>
      </section>
    );
  }

  return (
    <section className="meal-list">
      <h2>Dagens måltider</h2>
      {meals.map((meal) => {
        const totalKcal = meal.items.reduce((sum, item) => sum + item.caloriesKcal, 0);
        const time = new Date(meal.eatenAt).toLocaleTimeString("sv-SE", {
          hour: "2-digit",
          minute: "2-digit",
        });

        return (
          <article key={meal.id} className="card meal-card">
            <div className="meal-card-head">
              <div>
                <strong>{MEAL_TYPE_LABELS[meal.mealType]}</strong>
                <p className="muted">{time}</p>
              </div>
              <span className="kcal-badge">{Math.round(totalKcal)} kcal</span>
            </div>
            <ul className="meal-items">
              {meal.items.map((item) => (
                <li key={item.id}>
                  <span>{item.product?.name ?? item.customName}</span>
                  <span className="muted">
                    {item.quantityG} g · {Math.round(item.caloriesKcal)} kcal
                  </span>
                </li>
              ))}
            </ul>
            {meal.foodPhoto && <p className="photo-tag">📷 Foto bifogat</p>}
          </article>
        );
      })}
    </section>
  );
}
