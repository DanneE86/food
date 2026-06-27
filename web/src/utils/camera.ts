export type CameraIssue = "insecure" | "unsupported" | "denied" | "unknown";

export function isSecureForCamera(): boolean {
  return window.isSecureContext;
}

export function getCameraBlockReason(): CameraIssue | null {
  if (!navigator.mediaDevices?.getUserMedia) return "unsupported";
  if (!isSecureForCamera()) return "insecure";
  return null;
}

export async function requestCameraAccess(): Promise<void> {
  const block = getCameraBlockReason();
  if (block === "unsupported") {
    throw new Error("Din webbläsare stöder inte kamera.");
  }
  if (block === "insecure") {
    throw new Error(
      "Kameran kräver HTTPS. Öppna sidan med https:// i adressen (inte http://).",
    );
  }

  const stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: { ideal: "environment" } },
  });
  stream.getTracks().forEach((track) => track.stop());
}

export function describeCameraError(error: unknown): { message: string; issue: CameraIssue } {
  if (error instanceof DOMException) {
    if (error.name === "NotAllowedError" || error.name === "PermissionDeniedError") {
      return {
        issue: "denied",
        message: "Kameraåtkomst nekades. Tillåt kamera för den här sidan i webbläsaren.",
      };
    }
    if (error.name === "NotFoundError") {
      return {
        issue: "unknown",
        message: "Ingen kamera hittades på enheten.",
      };
    }
  }

  if (error instanceof Error) {
    if (error.message.includes("HTTPS")) {
      return { issue: "insecure", message: error.message };
    }
    return { issue: "unknown", message: error.message };
  }

  return { issue: "unknown", message: "Kameran kunde inte startas." };
}
