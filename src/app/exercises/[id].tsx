import Header from "@/components/Header";
import { colors, fontSize, radius, spacing } from "@/constants/theme";
import {
  ensureSession,
  getExerciseById,
  getSetLogsForExercise,
} from "@/lib/api";
import type { Exercise, SetLog } from "@/types";
import Ionicons from "@expo/vector-icons/Ionicons";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";

const ExerciseDetail = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const exerciseId = Number(id);

  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [setLogs, setSetLogs] = useState<SetLog[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const loadExercise = async () => {
    try {
      await ensureSession();
      const exerciseData = await getExerciseById(exerciseId);
      const setLogsData = await getSetLogsForExercise(exerciseId);
      setExercise(exerciseData);
      setSetLogs(setLogsData);
    } catch (error) {
      console.log("Loading failed", error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadExercise();
    }, [exerciseId]),
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  if (!exercise) {
    return (
      <View style={styles.container}>
        <Header title="Exercise" onBack={() => router.back()} />
        <Text style={styles.emptyText}>Exercise not found.</Text>
      </View>
    );
  }

  const personalRecord = Math.max(
    0,
    ...setLogs.map((setlog) => setlog.weight_kg),
  );

  return (
    <View style={styles.container}>
      <Header title={exercise.name} onBack={() => router.back()} />

      <View style={styles.prCard}>
        <View style={styles.prIcon}>
          <Ionicons name="trophy" size={26} color={colors.warning} />
        </View>
        <View>
          <Text style={styles.prLabel}>Personal record</Text>
          <Text style={styles.prValue}>
            {personalRecord > 0 ? `${personalRecord} kg` : "No record yet"}
          </Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>All sets</Text>

      <FlatList
        data={setLogs}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.setRow}>
            <Text
              style={[
                styles.setText,
                item.weight_kg === personalRecord && styles.setTextPr,
              ]}
            >
              {item.weight_kg} kg x {item.reps} reps
            </Text>
            {item.weight_kg === personalRecord && personalRecord > 0 && (
              <Ionicons name="trophy" size={16} color={colors.warning} />
            )}
          </View>
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>No sets yet.</Text>}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  center: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
  },
  prCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.lg,
    marginHorizontal: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.warning,
  },
  prIcon: {
    width: 52,
    height: 52,
    borderRadius: radius.full,
    backgroundColor: colors.warningSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  prLabel: {
    color: colors.textMuted,
    fontSize: fontSize.small,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  prValue: {
    color: colors.text,
    fontSize: fontSize.title,
    fontWeight: "800",
  },
  sectionTitle: {
    color: colors.textMuted,
    fontSize: fontSize.small,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginHorizontal: spacing.lg,
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
  },
  list: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.sm,
  },
  setRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  setText: {
    color: colors.text,
    fontSize: fontSize.body,
  },
  setTextPr: {
    color: colors.warning,
    fontWeight: "700",
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: fontSize.body,
    textAlign: "center",
    marginTop: spacing.xl,
  },
});

export default ExerciseDetail;
