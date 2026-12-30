import Header from "@/components/Header";
import { colors, fontSize, spacing } from "@/constants/theme";
import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

const Scan = () => {
  return (
    <View style={styles.container}>
      <Header title="Scan" onBack={() => router.back()} />
      <View style={styles.empty}>
        <Ionicons name="qr-code-outline" size={56} color={colors.textDim} />
        <Text style={styles.mutedText}>Scan a friend's QR code.</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
  },
  mutedText: {
    color: colors.textMuted,
    fontSize: fontSize.body,
  },
});

export default Scan;
