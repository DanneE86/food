import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import type { ReactNode } from "react";
import { useUser } from "../context/UserContext";
import { colors } from "../theme";

export function AppShell({ children }: { children: ReactNode }) {
  const { loading, error } = useUser();

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Laddar Mat…</Text>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      {error && (
        <View style={styles.banner}>
          <Text style={styles.bannerText}>{error}</Text>
        </View>
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.bg,
    padding: 24,
  },
  loadingText: { marginTop: 12, color: colors.muted, fontSize: 16 },
  banner: {
    backgroundColor: "#fff1f0",
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f5c6c2",
  },
  bannerText: { color: colors.danger, fontSize: 13 },
});
