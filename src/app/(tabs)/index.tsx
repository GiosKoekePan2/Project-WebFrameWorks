import Header from "@/components/Header";
import { colors, fontSize, radius, spacing } from "@/constants/theme";
import { SettingsContext } from "@/context/settingsContext";
import { WorkoutContext } from "@/context/workoutContext";
import { ensureSession, getRoutines, getWorkoutSessions } from "@/lib/api";
import { Routine, WorkoutSession } from "@/types";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Link, useFocusEffect } from "expo-router";
import { Pedometer } from "expo-sensors";
import { useCallback, useContext, useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

const getStartOfWeek = () => {
  const date = new Date();
  const daysSinceMonday = (date.getDay() + 6) % 7;
  date.setDate(date.getDate() - daysSinceMonday);
  date.setHours(0, 0, 0, 0);
  return date;
};

const getMinutes = (start: string, end: string) => {
  return Math.round(
    (new Date(end).getTime() - new Date(start).getTime()) / 60000,
  );
};

const Index = () => {
  const { activeWorkout } = useContext(WorkoutContext);
  const { settings } = useContext(SettingsContext);

  const [stepsAvailable, setStepsAvailable] = useState<boolean>(false);
  const [steps, setSteps] = useState<number>(0);
  const [workouts, setWorkouts] = useState<WorkoutSession[]>([]);
  const [routines, setRoutines] = useState<Routine[]>([]);

  useEffect(() => {
    let subscription: { remove: () => void } | null = null;

    const startSteps = async () => {
      const available = await Pedometer.isAvailableAsync();
      if (!available) return;

      const { granted } = await Pedometer.requestPermissionsAsync();
      if (!granted) return;

      setStepsAvailable(true);

      subscription = Pedometer.watchStepCount((result) => {
        setSteps(result.steps);
      });
    };
    startSteps();
    return () => subscription?.remove();
  }, []);

  useFocusEffect(
    useCallback(() => {
      const loadWorkouts = async () => {
        try {
          await ensureSession();
          setWorkouts(await getWorkoutSessions());
          setRoutines(await getRoutines());
        } catch (error) {
          console.log("Loading failed", error);
        }
      };
      loadWorkouts();
    }, []),
  );

  const startOfWeek = getStartOfWeek();
  const workoutsThisWeek = workouts.filter(
    (workout) => new Date(workout.started_at) >= startOfWeek,
  ).length;

  const lastWorkout = workouts[0];

  const lastIndex = routines.findIndex(
    (routine) => routine.id === lastWorkout?.routine_id,
  );
  const nextRoutine = routines[(lastIndex + 1) % routines.length];

  // breedte van de voortgangsbalk (styling): max 100%
  const stepProgress = Math.min(steps / settings.stepGoal, 1) * 100;

  return (
    <View style={styles.container}>
      <Header
        title="PRogress"
        action={
          <Link href="/settings" asChild>
            <Pressable hitSlop={8} style={styles.iconButton}>
              <Ionicons name="settings-outline" size={22} color={colors.text} />
            </Pressable>
          </Link>
        }
      />

      <ScrollView contentContainerStyle={styles.content}>
        {activeWorkout && (
          <Link href={`/workout/${activeWorkout.routineId}`} asChild>
            <Pressable style={styles.resumeCard}>
              <View style={styles.resumeIcon}>
                <Ionicons name="play" size={22} color={colors.primary} />
              </View>
              <View style={styles.flex}>
                <Text style={styles.resumeLabel}>Workout in progress</Text>
                <Text style={styles.resumeTitle}>
                  Resume: {activeWorkout.routineName}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={22} color={colors.text} />
            </Pressable>
          </Link>
        )}

        {!stepsAvailable && (
          <View style={[styles.card, styles.row]}>
            <Ionicons name="walk-outline" size={22} color={colors.textDim} />
            <Text style={[styles.mutedText, styles.flex]}>
              Step counter not available or no permission.
            </Text>
          </View>
        )}

        {stepsAvailable && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="walk" size={20} color={colors.primary} />
              <Text style={styles.cardLabel}>Steps this session</Text>
            </View>
            <Text style={styles.bigNumber}>
              {steps}
              <Text style={styles.bigNumberUnit}>
                {" "}
                / {settings.stepGoal} steps
              </Text>
            </Text>
            <View style={styles.progressTrack}>
              <View
                style={[styles.progressFill, { width: `${stepProgress}%` }]}
              />
            </View>
            <Text
              style={
                steps >= settings.stepGoal
                  ? styles.successText
                  : styles.mutedText
              }
            >
              {steps >= settings.stepGoal
                ? "Goal reached! 🎉"
                : `${settings.stepGoal - steps} steps to go`}
            </Text>
          </View>
        )}

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="flame" size={20} color={colors.warning} />
            <Text style={styles.cardLabel}>This week</Text>
          </View>
          <Text style={styles.bigNumber}>
            {workoutsThisWeek}
            <Text style={styles.bigNumberUnit}>
              {" "}
              {workoutsThisWeek === 1 ? "workout" : "workouts"}
            </Text>
          </Text>
        </View>

        {lastWorkout && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons
                name="time-outline"
                size={20}
                color={colors.textMuted}
              />
              <Text style={styles.cardLabel}>Last workout</Text>
            </View>
            <Text style={styles.cardTitle}>
              {lastWorkout.routine?.name ?? "Unknown workout"}
            </Text>
            <View style={styles.row}>
              <Text style={styles.mutedText}>
                {new Date(lastWorkout.started_at).toLocaleDateString("en-GB")}
              </Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {getMinutes(lastWorkout.started_at, lastWorkout.ended_at)} min
                </Text>
              </View>
            </View>
          </View>
        )}

        {!lastWorkout && (
          <View style={[styles.card, styles.row]}>
            <Ionicons name="barbell-outline" size={22} color={colors.textDim} />
            <Text style={[styles.mutedText, styles.flex]}>
              No workouts yet. Time to start!
            </Text>
          </View>
        )}

        {nextRoutine && !activeWorkout && (
          <View style={[styles.card, styles.nextCard]}>
            <View style={styles.cardHeader}>
              <Ionicons
                name="arrow-forward-circle"
                size={20}
                color={colors.primary}
              />
              <Text style={styles.cardLabel}>Next workout</Text>
            </View>
            <Text style={styles.cardTitle}>{nextRoutine.name}</Text>
            <Link href={`/workout/${nextRoutine.id}`} asChild>
              <Pressable style={styles.primaryButton}>
                <Ionicons name="play" size={18} color={colors.text} />
                <Text style={styles.primaryButtonText}>Start</Text>
              </Pressable>
            </Link>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  flex: {
    flex: 1,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.7,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  nextCard: {
    borderColor: colors.primary,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  cardLabel: {
    color: colors.textMuted,
    fontSize: fontSize.small,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  cardTitle: {
    color: colors.text,
    fontSize: fontSize.large,
    fontWeight: "700",
  },
  bigNumber: {
    color: colors.text,
    fontSize: fontSize.huge,
    fontWeight: "800",
  },
  bigNumberUnit: {
    color: colors.textMuted,
    fontSize: fontSize.body,
    fontWeight: "500",
  },
  mutedText: {
    color: colors.textMuted,
    fontSize: fontSize.body,
  },
  successText: {
    color: colors.success,
    fontSize: fontSize.body,
    fontWeight: "700",
  },
  progressTrack: {
    height: 8,
    borderRadius: radius.full,
    backgroundColor: colors.cardAlt,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },
  badge: {
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
  },
  badgeText: {
    color: colors.primary,
    fontWeight: "700",
    fontSize: fontSize.small,
  },
  resumeCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  resumeIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.text,
    alignItems: "center",
    justifyContent: "center",
  },
  resumeLabel: {
    color: colors.text,
    opacity: 0.8,
    fontSize: fontSize.small,
  },
  resumeTitle: {
    color: colors.text,
    fontSize: fontSize.large,
    fontWeight: "800",
  },
  primaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    marginTop: spacing.xs,
  },
  primaryButtonText: {
    color: colors.text,
    fontSize: fontSize.body,
    fontWeight: "700",
  },
});

export default Index;
