export const colors = {
  bg: "#f4f7f5",
  surface: "#ffffff",
  text: "#14231a",
  muted: "#5f6f66",
  primary: "#1a7f4b",
  primaryLight: "#e8f5ec",
  danger: "#c0392b",
  border: "#dce7df",
};

export const shared = {
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: "700" as const,
    color: colors.text,
    marginBottom: 8,
  },
  muted: {
    color: colors.muted,
    fontSize: 14,
  },
  btn: {
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: "center" as const,
  },
  btnText: {
    color: "#fff",
    fontWeight: "700" as const,
    fontSize: 16,
  },
};
