import Header from "@/components/Header";
import { colors, fontSize, radius, spacing } from "@/constants/theme";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Link } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

const Feed = () => {
  return (
    <View style={styles.container}>
      <Header
        title="Feed"
        action={
          <Link href="/scan" asChild>
            <Pressable style={styles.button}>
              <Ionicons name="person-add" size={16} color={colors.text} />
              <Text style={styles.buttonText}>Friend</Text>
            </Pressable>
          </Link>
        }
      />
      <View style={styles.empty}>
        <Ionicons name="people-outline" size={48} color={colors.textDim} />
        <Text style={styles.emptyTitle}>No activity yet</Text>
        <Text style={styles.mutedText}>
          Add friends to see their workouts here.
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
  },
  buttonText: {
    color: colors.text,
    fontWeight: "700",
  },
  pressed: {
    opacity: 0.7,
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    padding: spacing.xl,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: fontSize.large,
    fontWeight: "700",
  },
  mutedText: {
    color: colors.textMuted,
    fontSize: fontSize.body,
    textAlign: "center",
  },
});

export default Feed;
