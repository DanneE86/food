import { useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { api, MEAL_TYPE_LABELS, type MealType } from "../api/client";
import { CameraHelp } from "../components/CameraHelp";
import { useUser } from "../hooks/useUser";

export function PhotoPage() {
  const { user } = useUser();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { mealId?: string; mealName?: string } | null;

  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [mealId, setMealId] = useState(state?.mealId ?? "");
  const [mealType, setMealType] = useState<MealType>("LUNCH");
  const [customName, setCustomName] = useState(state?.mealName ?? "");
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onFileChange = (selected: File | null) => {
    if (!selected) return;
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    setMessage(null);
    setError(null);
  };

  const createMealAndUpload = async () => {
    if (!user || !file) return;
    setUploading(true);
    setError(null);
    setMessage(null);

    try {
      let targetMealId = mealId;

      if (!targetMealId) {
        if (!customName.trim()) {
          throw new Error("Ange vad du åt, eller logga maten först under Lägg till");
        }
        const { meal } = await api.createMeal({
          userId: user.id,
          mealType,
          items: [{ customName: customName.trim(), quantityG: 100, caloriesKcal: 0 }],
        });
        targetMealId = meal.id;
        setMealId(meal.id);
      }

      const result = await api.uploadMealPhoto(targetMealId, file);
      setMessage(result.message);
      setTimeout(() => navigate("/"), 1200);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Uppladdning misslyckades");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="stack">
      <section className="card">
        <h2>Ta foto av maten</h2>
        <p className="muted">
          Tryck på knappen och tillåt kamera eller välj bild från galleriet.
        </p>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          onChange={(e) => onFileChange(e.target.files?.[0] ?? null)}
        />

        <button
          type="button"
          className="btn btn-wide camera-btn"
          onClick={() => fileRef.current?.click()}
        >
          📷 Öppna kamera / välj bild
        </button>

        {preview && (
          <img src={preview} alt="Förhandsvisning" className="photo-preview" />
        )}

        <CameraHelp />
      </section>

      {!state?.mealId && (
        <section className="card stack">
          <h3>Koppla till måltid</h3>
          <p className="muted">
            Om du redan loggat mat skickas du hit automatiskt. Annars skapas en enkel måltid.
          </p>
          <label className="field">
            <span>Vad åt du?</span>
            <input
              className="input"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="t.ex. Pasta med köttfärssås"
            />
          </label>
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
        </section>
      )}

      {error && <p className="error-text">{error}</p>}
      {message && <p className="success-text">{message}</p>}

      <button
        type="button"
        className="btn btn-wide"
        disabled={!file || uploading}
        onClick={() => void createMealAndUpload()}
      >
        {uploading ? "Laddar upp…" : "Spara foto"}
      </button>

      <Link to="/" className="btn btn-ghost btn-wide center-link">
        Tillbaka till hem
      </Link>
    </div>
  );
}
