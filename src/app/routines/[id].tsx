import Header from "@/components/Header";
import { colors, fontSize, radius, spacing } from "@/constants/theme";
import { WorkoutContext } from "@/context/workoutContext";
import {
  deleteRoutine,
  ensureSession,
  getRoutineById,
  getRoutineExercises,
  removeExerciseFromRoutine,
} from "@/lib/api";
import type { Routine, RoutineExercise } from "@/types";
import Ionicons from "@expo/vector-icons/Ionicons";
import {
  Link,
  router,
  useFocusEffect,
  useLocalSearchParams,
} from "expo-router";
import { useCallback, useContext, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

const RoutineDetail = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const routineId = Number(id);

  const { activeWorkout } = useContext(WorkoutContext);

  const [routine, setRoutine] = useState<Routine | null>(null);
  const [routineExercises, setRoutineExercises] = useState<RoutineExercise[]>(
    [],
  );
  const [loading, setLoading] = useState<boolean>(true);

  const loadExercise = async () => {
    try {
      await ensureSession();
      const routineData = await getRoutineById(routineId);
      const routineExercisesData = await getRoutineExercises(routineId);
      setRoutine(routineData);
      setRoutineExercises(routineExercisesData);
    } catch (error) {
      console.log("Loading failed", error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadExercise();
    }, [routineId]),
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  if (!routine) {
    return (
      <View style={styles.container}>
        <Header title="Routine" onBack={() => router.back()} />
        <Text style={styles.emptyText}>Routine not found.</Text>
      </View>
    );
  }

  const handleRemoveExercise = async (id: number) => {
    try {
      await removeExerciseFromRoutine(id);
      setRoutineExercises(
        routineExercises.filter((routineExercise) => routineExercise.id !== id),
      );
    } catch (error) {
      console.log("Remove failed", error);
    }
  };

  const handleDeleteRoutine = () => {
    Alert.alert("Delete routine?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteRoutine(routineId);
            router.back();
          } catch (error) {
            console.log("Delete failed", error);
          }
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <Header title={routine.name} onBack={() => router.back()} />

      <View style={styles.actions}>
        {!activeWorkout ? (
          <Link href={`/workout/${routineId}`} asChild>
            <Pressable style={styles.primaryButton}>
              <Ionicons name="play" size={18} color={colors.text} />
              <Text style={styles.primaryButtonText}>Start Workout</Text>
            </Pressable>
          </Link>
        ) : (
          <View style={styles.activeBox}>
            {activeWorkout.routineId !== routineId && (
              <View style={styles.warning}>
                <Ionicons
                  name="alert-circle"
                  size={18}
                  color={colors.warning}
                />
                <Text style={styles.warningText}>
                  You are already doing: {activeWorkout.routineName}
                </Text>
              </View>
            )}
            <Link href={`/workout/${activeWorkout.routineId}`} asChild>
              <Pressable style={styles.primaryButton}>
                <Ionicons name="play-forward" size={18} color={colors.text} />
                <Text style={styles.primaryButtonText}>Resume</Text>
              </Pressable>
            </Link>
          </View>
        )}
        <Link
          href={{ pathname: "/add-exercise", params: { routineId: routineId } }}
          asChild
        >
          <Pressable style={styles.secondaryButton}>
            <Ionicons name="add" size={18} color={colors.primary} />
            <Text style={styles.secondaryButtonText}>Add Exercise</Text>
          </Pressable>
        </Link>
      </View>

      <FlatList
        data={routineExercises}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <Link href={`/exercises/${item.exercise_id}`} asChild>
            <Pressable style={styles.card}>
              <View style={styles.cardIcon}>
                <Ionicons name="barbell" size={20} color={colors.primary} />
              </View>
              <View style={styles.flex}>
                <Text style={styles.cardTitle}>{item.exercise.name}</Text>
                <Text style={styles.mutedText}>
                  {item.sets} sets x {item.reps} reps · {item.start_weight} kg
                </Text>
              </View>
              <Pressable
                onPress={() => handleRemoveExercise(item.id)}
                hitSlop={8}
                style={styles.deleteIcon}
              >
                <Ionicons name="trash-outline" size={20} color={colors.danger} />
              </Pressable>
            </Pressable>
          </Link>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No exercises yet.</Text>
        }
      />

      {activeWorkout?.routineId !== routineId && (
        <View style={styles.deleteBox}>
          <Pressable onPress={handleDeleteRoutine} style={styles.dangerButton}>
            <Ionicons name="trash-outline" size={18} color={colors.danger} />
            <Text style={styles.dangerButtonText}>Delete routine</Text>
          </Pressable>
        </View>
      )}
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
  flex: {
    flex: 1,
    gap: 2,
  },
  actions: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  activeBox: {
    gap: spacing.sm,
  },
  primaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
  },
  primaryButtonText: {
    color: colors.text,
    fontSize: fontSize.body,
    fontWeight: "700",
  },
  secondaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
  },
  secondaryButtonText: {
    color: colors.primary,
    fontSize: fontSize.body,
    fontWeight: "700",
  },
  warning: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: colors.warningSoft,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  warningText: {
    flex: 1,
    color: colors.warning,
    fontSize: fontSize.small,
    fontWeight: "600",
  },
  list: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.sm,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  cardIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    color: colors.text,
    fontSize: fontSize.large,
    fontWeight: "700",
  },
  mutedText: {
    color: colors.textMuted,
    fontSize: fontSize.small,
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: fontSize.body,
    textAlign: "center",
    marginTop: spacing.xl,
  },
  deleteIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  deleteBox: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  dangerButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
  },
  dangerButtonText: {
    color: colors.danger,
    fontSize: fontSize.body,
    fontWeight: "700",
  },
  pressed: {
    opacity: 0.7,
  },
});

export default RoutineDetail;
