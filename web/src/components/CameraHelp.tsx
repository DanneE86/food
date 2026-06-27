import type { CameraIssue } from "../utils/camera";

type Props = {
  issue?: CameraIssue | null;
};

export function CameraHelp({ issue }: Props) {
  const showHttps = issue === "insecure" || issue === null;
  const showDenied = issue === "denied" || issue === null;

  return (
    <div className="camera-help">
      <h3>Så tillåter du kameran</h3>

      {showHttps && (
        <div className="help-block">
          <strong>1. Använd HTTPS för kameran (valfritt)</strong>
          <p className="muted">
            Sidan fungerar på <code>http://192.168.1.230:5173</code>. För barkodskanning
            med kamera: stoppa webben och kör <code>npm run dev:https</code>, öppna sedan{" "}
            <code>https://192.168.1.230:5173</code> och godkänn certifikatvarningen.
          </p>
        </div>
      )}

      {showDenied && (
        <>
          <div className="help-block">
            <strong>2. iPhone (Safari)</strong>
            <p className="muted">
              Inställningar → Safari → Kamera → <em>Fråga</em> eller <em>Tillåt</em>.
              Ladda om sidan och tryck <em>Aktivera kamera</em> igen.
            </p>
          </div>
          <div className="help-block">
            <strong>3. Android (Chrome)</strong>
            <p className="muted">
              Tryck lås-ikonen i adressfältet → Behörigheter → Kamera → <em>Tillåt</em>.
            </p>
          </div>
        </>
      )}

      <p className="muted small">
        Tips: Kameran aktiveras först när du trycker på knappen (krävs i de flesta webbläsare).
      </p>
    </div>
  );
}
