import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Html5Qrcode } from "html5-qrcode";
import { api, type Product } from "../api/client";
import { CameraHelp } from "../components/CameraHelp";
import {
  describeCameraError,
  getCameraBlockReason,
  requestCameraAccess,
  type CameraIssue,
} from "../utils/camera";

const SCANNER_ID = "barcode-reader";

export function ScanPage() {
  const navigate = useNavigate();
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [status, setStatus] = useState<"ready" | "scanning" | "lookup" | "error">("ready");
  const [message, setMessage] = useState<string | null>(null);
  const [cameraIssue, setCameraIssue] = useState<CameraIssue | null>(null);
  const [product, setProduct] = useState<Product | null>(null);
  const [manualBarcode, setManualBarcode] = useState("");

  const stopScanner = async () => {
    if (scannerRef.current?.isScanning) {
      await scannerRef.current.stop();
    }
    scannerRef.current?.clear();
    scannerRef.current = null;
  };

  const lookup = async (barcode: string) => {
    setStatus("lookup");
    setMessage("Slår upp produkt…");
    try {
      const result = await api.lookupBarcode(barcode);
      setProduct(result.product);
      setMessage(`Hittade: ${result.product.name}`);
      setStatus("ready");
      await stopScanner();
    } catch (err) {
      setProduct(null);
      setMessage(err instanceof Error ? err.message : "Produkten hittades inte");
      setStatus("error");
    }
  };

  const startScanner = async () => {
    setMessage(null);
    setProduct(null);
    setCameraIssue(getCameraBlockReason());

    try {
      await requestCameraAccess();
      setCameraIssue(null);
      setStatus("scanning");

      await stopScanner();
      const scanner = new Html5Qrcode(SCANNER_ID);
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 280, height: 120 }, aspectRatio: 1.5 },
        (decoded) => {
          void lookup(decoded);
        },
        () => {},
      );
    } catch (err) {
      const { message: errMsg, issue } = describeCameraError(err);
      setStatus("error");
      setCameraIssue(issue);
      setMessage(errMsg);
      await stopScanner();
    }
  };

  const goToAdd = () => {
    if (!product) return;
    navigate("/lagg-till", { state: { product } });
  };

  return (
    <div className="stack">
      <section className="card">
        <h2>Skanna barkod</h2>
        <p className="muted">
          Tryck på knappen nedan och tillåt kamera när webbläsaren frågar.
        </p>

        <button
          type="button"
          className="btn btn-wide camera-btn"
          onClick={() => void startScanner()}
          disabled={status === "lookup"}
        >
          {status === "scanning" ? "Kameran är aktiv" : "Aktivera kamera"}
        </button>

        <div id={SCANNER_ID} className="scanner-box" />

        {message && (
          <p className={status === "error" ? "error-text" : "muted"}>{message}</p>
        )}

        {status === "scanning" && (
          <button type="button" className="btn btn-ghost btn-wide" onClick={() => void stopScanner()}>
            Stäng kamera
          </button>
        )}
      </section>

      {(status === "error" || cameraIssue) && <CameraHelp issue={cameraIssue} />}

      <section className="card">
        <h3>Eller skriv in barkod</h3>
        <div className="row">
          <input
            className="input"
            inputMode="numeric"
            placeholder="t.ex. 7310865000000"
            value={manualBarcode}
            onChange={(e) => setManualBarcode(e.target.value)}
          />
          <button
            type="button"
            className="btn"
            onClick={() => void lookup(manualBarcode)}
            disabled={!manualBarcode.trim()}
          >
            Slå upp
          </button>
        </div>
      </section>

      {product && (
        <section className="card product-preview">
          {product.imageUrl && (
            <img src={product.imageUrl} alt={product.name} className="product-image" />
          )}
          <div>
            <h3>{product.name}</h3>
            {product.brand && <p className="muted">{product.brand}</p>}
            <p>{product.caloriesKcal} kcal / 100 g</p>
          </div>
          <button type="button" className="btn btn-wide" onClick={goToAdd}>
            Logga denna produkt
          </button>
        </section>
      )}
    </div>
  );
}
