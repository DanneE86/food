import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  api,
  MEAL_TYPE_LABELS,
  type MealType,
  type Product,
} from "../api/client";
import { useUser } from "../hooks/useUser";

function guessMealType(): MealType {
  const hour = new Date().getHours();
  if (hour < 10) return "BREAKFAST";
  if (hour < 14) return "LUNCH";
  if (hour < 17) return "SNACK";
  return "DINNER";
}

export function AddPage() {
  const { user } = useUser();
  const navigate = useNavigate();
  const location = useLocation();
  const prefill = (location.state as { product?: Product } | null)?.product ?? null;

  const [mealType, setMealType] = useState<MealType>(guessMealType());
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [selected, setSelected] = useState<Product | null>(prefill);
  const [quantityG, setQuantityG] = useState(prefill?.servingSizeG ?? 100);
  const [customName, setCustomName] = useState("");
  const [customKcal, setCustomKcal] = useState("");
  const [mode, setMode] = useState<"product" | "custom">(prefill ? "product" : "product");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const timer = setTimeout(() => {
      void api
        .searchProducts(query)
        .then((res) => setResults(res.products))
        .catch(() => setResults([]));
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const estimatedKcal =
    selected && mode === "product"
      ? Math.round((selected.caloriesKcal * quantityG) / 100)
      : Number(customKcal) || 0;

  const submit = async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const items =
        mode === "product" && selected
          ? [{ productId: selected.id, quantityG }]
          : [
              {
                customName: customName.trim(),
                quantityG,
                caloriesKcal: Number(customKcal) || 0,
              },
            ];

      if (mode === "product" && !selected) {
        throw new Error("Välj en produkt först");
      }
      if (mode === "custom" && !customName.trim()) {
        throw new Error("Ange namn på maten");
      }

      const { meal } = await api.createMeal({
        userId: user.id,
        mealType,
        items,
      });

      setMessage("Måltid sparad!");
      setTimeout(() => navigate("/foto", { state: { mealId: meal.id, mealName: selected?.name ?? customName } }), 600);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kunde inte spara");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="stack">
      <section className="card">
        <h2>Lägg till mat</h2>

        <label className="field">
          <span>Måltid</span>
          <select
            className="input"
            value={mealType}
            onChange={(e) => setMealType(e.target.value as MealType)}
          >
            {(Object.keys(MEAL_TYPE_LABELS) as MealType[]).map((type) => (
              <option key={type} value={type}>
                {MEAL_TYPE_LABELS[type]}
              </option>
            ))}
          </select>
        </label>

        <div className="segmented">
          <button
            type="button"
            className={mode === "product" ? "active" : ""}
            onClick={() => setMode("product")}
          >
            Produkt
          </button>
          <button
            type="button"
            className={mode === "custom" ? "active" : ""}
            onClick={() => setMode("custom")}
          >
            Egen mat
          </button>
        </div>
      </section>

      {mode === "product" ? (
        <section className="card stack">
          <label className="field">
            <span>Sök produkt</span>
            <input
              className="input"
              placeholder="Sök namn eller varumärke"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>

          {results.length > 0 && (
            <ul className="search-results">
              {results.map((product) => (
                <li key={product.id}>
                  <button
                    type="button"
                    className={`result-item${selected?.id === product.id ? " selected" : ""}`}
                    onClick={() => setSelected(product)}
                  >
                    <strong>{product.name}</strong>
                    <span className="muted">
                      {product.brand ?? "—"} · {product.caloriesKcal} kcal/100g
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {selected && (
            <div className="selected-product">
              <h3>{selected.name}</h3>
              {selected.brand && <p className="muted">{selected.brand}</p>}
            </div>
          )}
        </section>
      ) : (
        <section className="card stack">
          <label className="field">
            <span>Namn</span>
            <input
              className="input"
              placeholder="t.ex. Husmanskost"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
            />
          </label>
          <label className="field">
            <span>Kalorier (totalt för portionen)</span>
            <input
              className="input"
              inputMode="decimal"
              value={customKcal}
              onChange={(e) => setCustomKcal(e.target.value)}
            />
          </label>
        </section>
      )}

      <section className="card stack">
        <label className="field">
          <span>Mängd (gram)</span>
          <input
            className="input"
            type="number"
            min={1}
            value={quantityG}
            onChange={(e) => setQuantityG(Number(e.target.value))}
          />
        </label>

        {mode === "product" && selected && (
          <p className="estimate">Uppskattat: <strong>{estimatedKcal} kcal</strong></p>
        )}

        {error && <p className="error-text">{error}</p>}
        {message && <p className="success-text">{message}</p>}

        <button type="button" className="btn btn-wide" disabled={loading} onClick={() => void submit()}>
          {loading ? "Sparar…" : "Spara måltid"}
        </button>
      </section>
    </div>
  );
}
