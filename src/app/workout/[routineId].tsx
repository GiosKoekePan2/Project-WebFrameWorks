import Header from "@/components/Header";
import SetRow from "@/components/SetRow";
import { colors, fontSize, radius, spacing } from "@/constants/theme";
import { SettingsContext } from "@/context/settingsContext";
import { WorkoutContext } from "@/context/workoutContext";
import { ensureSession, getRoutineById, getRoutineExercises } from "@/lib/api";
import Ionicons from "@expo/vector-icons/Ionicons";
import * as Notifications from "expo-notifications";
import { Link, router, useLocalSearchParams } from "expo-router";
import * as Speech from "expo-speech";
import { useContext, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const Workout = () => {
  const { routineId } = useLocalSearchParams<{ routineId: string }>();
  const targetRoutineId = Number(routineId);

  const { activeWorkout, startWorkout, updateSet, finishWorkout } =
    useContext(WorkoutContext);

  const { settings } = useContext(SettingsContext);

  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [notificationsAllowed, setNotificationsAllowed] =
    useState<boolean>(false);
  const [restNotificationId, setRestNotificationId] = useState<string | null>(
    null,
  );

  useEffect(() => {
    if (activeWorkout?.routineId === targetRoutineId) return;

    const loadWorkout = async () => {
      try {
        await ensureSession();
        const routine = await getRoutineById(targetRoutineId);
        const exercises = await getRoutineExercises(targetRoutineId);
        if (!routine) return;
        startWorkout(exercises, routine);
      } catch (error) {
        console.log("Starting failed", error);
      }
    };
    loadWorkout();
  }, [targetRoutineId]);

  useEffect(() => {
    if (secondsLeft === null || secondsLeft <= 0) return;

    const timeout = setTimeout(() => {
      setSecondsLeft((previous) => (previous === null ? null : previous - 1));
    }, 1000);

    return () => clearTimeout(timeout);
  }, [secondsLeft]);

  useEffect(() => {
    (async () => {
      await Notifications.setNotificationChannelAsync("rest-timer", {
        name: "Rest timer",
        importance: Notifications.AndroidImportance.HIGH,
      });

      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== "granted") {
        setNotificationsAllowed(false);
        return;
      }
      setNotificationsAllowed(true);
    })();
  }, []);

  useEffect(() => {
    if (secondsLeft !== 0 || !settings.voiceCoach) return;

    Speech.speak("Rest is over, next set!", { language: "en-US" });
  }, [secondsLeft, settings.voiceCoach]);

  if (!activeWorkout || activeWorkout.routineId !== targetRoutineId) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  const cancelRestNotification = async () => {
    if (restNotificationId === null) return;

    await Notifications.cancelScheduledNotificationAsync(restNotificationId);
    setRestNotificationId(null);
  };

  const scheduleRestNotification = async (seconds: number) => {
    await cancelRestNotification();
    if (!notificationsAllowed) return;

    const id = await Notifications.scheduleNotificationAsync({
      content: { title: "Rest is over!", body: "Time for your next set 💪" },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: seconds,
        channelId: "rest-timer",
      },
    });
    setRestNotificationId(id);
  };

  const handleFinish = async () => {
    try {
      Speech.stop();
      await cancelRestNotification();
      await finishWorkout();
      router.dismissAll();
    } catch (error) {
      console.log("Finish failed", error);
    }
  };

  return (
    <View style={styles.container}>
      <Header
        title={activeWorkout.routineName}
        onBack={() => router.back()}
        onFinish={handleFinish}
      />

      {!notificationsAllowed && (
        <View style={styles.warning}>
          <Ionicons name="notifications-off" size={18} color={colors.warning} />
          <Text style={styles.warningText}>
            Notifications are off, you won't get a notification after your rest.
          </Text>
        </View>
      )}

      {secondsLeft !== null && (
        <View
          style={[styles.timerCard, secondsLeft <= 0 && styles.timerCardDone]}
        >
          <View>
            <Text style={styles.timerLabel}>
              {secondsLeft > 0 ? "Rest" : "Ready?"}
            </Text>
            <Text style={styles.timerValue}>
              {secondsLeft > 0 ? `${secondsLeft}s` : "Rest done!"}
            </Text>
          </View>
          <Pressable
            onPress={() => {
              setSecondsLeft(null);
              cancelRestNotification();
              Speech.stop();
            }}
            style={({ pressed }) => [
              styles.skipButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.skipText}>
              {secondsLeft > 0 ? "Skip" : "Close"}
            </Text>
          </Pressable>
        </View>
      )}

      <FlatList
        data={activeWorkout.exercises}
        keyExtractor={(item, index) => `${item.exerciseId}-${index}`}
        contentContainerStyle={styles.list}
        renderItem={({ item, index }) => (
          <View style={styles.exerciseCard}>
            <View style={styles.exerciseHeader}>
              <Text style={styles.exerciseName}>{item.name}</Text>
              <Text style={styles.restInfo}>
                <Ionicons name="timer-outline" size={13} /> {item.restSeconds}s
              </Text>
            </View>

            {item.sets.map((set, setIndex) => (
              <SetRow
                key={set.setNumber}
                set={set}
                onChange={(change) => updateSet(index, setIndex, change)}
                onToggleDone={async () => {
                  updateSet(index, setIndex, { done: !set.done });
                  if (!set.done) {
                    setSecondsLeft(item.restSeconds);
                    if (settings.voiceCoach) {
                      Speech.speak(`Rest ${item.restSeconds} seconds`, {
                        language: "en-US",
                      });
                    }
                    await scheduleRestNotification(item.restSeconds);
                  }
                }}
              />
            ))}
          </View>
        )}
      />
      <SafeAreaView edges={["bottom"]} style={styles.footer}>
        <Link
          href={{
            pathname: "/add-exercise",
            params: { routineId: targetRoutineId },
          }}
          asChild
        >
          <Pressable style={styles.secondaryButton}>
            <Ionicons name="add" size={18} color={colors.primary} />
            <Text style={styles.secondaryButtonText}>Add Exercise</Text>
          </Pressable>
        </Link>
      </SafeAreaView>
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
  warning: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: colors.warningSoft,
    borderRadius: radius.md,
    padding: spacing.md,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  warningText: {
    flex: 1,
    color: colors.warning,
    fontSize: fontSize.small,
    fontWeight: "600",
  },
  timerCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  timerCardDone: {
    backgroundColor: colors.success,
  },
  timerLabel: {
    color: colors.text,
    opacity: 0.85,
    fontSize: fontSize.small,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  timerValue: {
    color: colors.text,
    fontSize: fontSize.huge,
    fontWeight: "800",
  },
  skipButton: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
  },
  skipText: {
    color: colors.text,
    fontWeight: "700",
    fontSize: fontSize.body,
  },
  list: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  exerciseCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.sm,
  },
  exerciseHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.xs,
    marginBottom: spacing.xs,
  },
  exerciseName: {
    color: colors.text,
    fontSize: fontSize.large,
    fontWeight: "800",
  },
  restInfo: {
    color: colors.textDim,
    fontSize: fontSize.small,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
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
  pressed: {
    opacity: 0.7,
  },
});

export default Workout;
