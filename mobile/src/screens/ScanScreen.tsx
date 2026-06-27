import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import { api, type Product } from "../api/client";
import type { RootTabParamList } from "../navigation/types";
import { colors, shared } from "../theme";

type Props = BottomTabScreenProps<RootTabParamList, "Scan">;

export function ScanScreen({ navigation }: Props) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [loading, setLoading] = useState(false);
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [manualBarcode, setManualBarcode] = useState("");

  const lookup = async (barcode: string) => {
    setLoading(true);
    setError(null);
    setProduct(null);
    try {
      const result = await api.lookupBarcode(barcode.replace(/\D/g, ""));
      setProduct(result.product);
      setScanned(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Produkten hittades inte");
      setScanned(false);
    } finally {
      setLoading(false);
    }
  };

  if (!permission) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.permissionTitle}>Kamera behövs för barkod</Text>
        <Text style={[shared.muted, styles.permissionText]}>
          Tryck nedan för att tillåta kameran i Android-appen.
        </Text>
        <Pressable style={shared.btn} onPress={requestPermission}>
          <Text style={shared.btnText}>Tillåt kamera</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {!scanned && (
        <CameraView
          style={styles.camera}
          facing="back"
          barcodeScannerSettings={{
            barcodeTypes: ["ean13", "ean8", "upc_a", "upc_e", "code128"],
          }}
          onBarcodeScanned={loading ? undefined : ({ data }) => void lookup(data)}
        />
      )}

      <View style={styles.panel}>
        {loading && <ActivityIndicator color={colors.primary} style={{ marginBottom: 8 }} />}

        {product ? (
          <>
            <Text style={styles.productName}>{product.name}</Text>
            {product.brand && <Text style={shared.muted}>{product.brand}</Text>}
            <Text style={shared.muted}>{product.caloriesKcal} kcal / 100 g</Text>
            <Pressable
              style={[shared.btn, { marginTop: 12 }]}
              onPress={() => navigation.navigate("Add", { product })}
            >
              <Text style={shared.btnText}>Logga denna produkt</Text>
            </Pressable>
            <Pressable
              style={styles.btnGhost}
              onPress={() => {
                setScanned(false);
                setProduct(null);
                setError(null);
              }}
            >
              <Text style={styles.btnGhostText}>Skanna igen</Text>
            </Pressable>
          </>
        ) : (
          <>
            <Text style={styles.hint}>Rikta kameran mot streckkoden</Text>
            {error && <Text style={styles.error}>{error}</Text>}
            <TextInput
              style={styles.input}
              placeholder="Eller skriv barkod"
              keyboardType="number-pad"
              value={manualBarcode}
              onChangeText={setManualBarcode}
            />
            <Pressable
              style={[shared.btn, { marginTop: 8 }]}
              onPress={() => void lookup(manualBarcode)}
              disabled={!manualBarcode.trim()}
            >
              <Text style={shared.btnText}>Slå upp</Text>
            </Pressable>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  camera: { flex: 1 },
  panel: {
    backgroundColor: colors.surface,
    padding: 16,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: colors.bg,
  },
  permissionTitle: { fontSize: 20, fontWeight: "700", marginBottom: 8, color: colors.text },
  permissionText: { textAlign: "center", marginBottom: 16 },
  hint: { fontSize: 16, fontWeight: "600", color: colors.text, marginBottom: 8 },
  productName: { fontSize: 18, fontWeight: "700", color: colors.text },
  error: { color: colors.danger, marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 12,
    backgroundColor: "#fbfcfb",
  },
  btnGhost: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
  },
  btnGhostText: {
    color: colors.primary,
    fontWeight: "700",
  },
});
