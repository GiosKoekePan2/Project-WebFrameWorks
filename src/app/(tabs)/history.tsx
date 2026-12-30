import Header from "@/components/Header";
import { colors, fontSize, radius, spacing } from "@/constants/theme";
import {
  deleteWorkoutSession,
  ensureSession,
  getWorkoutSessions,
} from "@/lib/api";
import type { WorkoutSession } from "@/types";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Calendar } from "react-native-calendars";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

const History = () => {
  const [workouts, setWorkouts] = useState<WorkoutSession[]>([]);

  useFocusEffect(
    useCallback(() => {
      const loadWorkouts = async () => {
        try {
          await ensureSession();
          setWorkouts(await getWorkoutSessions());
        } catch (error) {
          console.log("Loading failed", error);
        }
      };
      loadWorkouts();
    }, []),
  );

  const handleDeleteWorkout = async (id: number) => {
    try {
      await deleteWorkoutSession(id);
      setWorkouts(workouts.filter((workout) => workout.id !== id));
    } catch (error) {
      console.log("Remove failed", error);
    }
  };

  const markedDates: Record<string, { selected: boolean; selectedColor: string }> = {};

  workouts.forEach((workout) => {
    const date = workout.started_at.slice(0, 10);
    markedDates[date] = { selected: true, selectedColor: colors.success };
  });

  return (
    <View style={styles.container}>
      <Header title="History" />
      <FlatList
        data={workouts}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.calendarCard}>
            <View style={styles.calendarTop}>
              <Text style={styles.todayLabel}>Today</Text>
              <Text style={styles.todayText}>
                {new Date().toLocaleDateString("en-GB", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </Text>
              <View style={styles.legend}>
                <View style={styles.legendItem}>
                  <View
                    style={[styles.legendDot, { backgroundColor: colors.success }]}
                  />
                  <Text style={styles.mutedText}>Trained</Text>
                </View>
                <View style={styles.legendItem}>
                  <View
                    style={[styles.legendDot, { backgroundColor: colors.primary }]}
                  />
                  <Text style={styles.mutedText}>Today</Text>
                </View>
              </View>
            </View>
            <Calendar
              markedDates={markedDates}
              firstDay={1}
              enableSwipeMonths
              theme={{
                calendarBackground: colors.card,
                monthTextColor: colors.text,
                textMonthFontWeight: "700",
                textSectionTitleColor: colors.textDim,
                dayTextColor: colors.text,
                textDisabledColor: colors.border,
                todayTextColor: colors.text,
                todayBackgroundColor: colors.primary,
                selectedDayTextColor: colors.text,
                arrowColor: colors.primary,
                dotColor: colors.success,
                todayDotColor: colors.success,
                selectedDotColor: colors.success,
              }}
            />
          </View>
        }
        renderItem={({ item }) => {
          const minutes = Math.round(
            (new Date(item.ended_at).getTime() -
              new Date(item.started_at).getTime()) /
              60000,
          );
          return (
            <View style={styles.card}>
              <View style={styles.cardIcon}>
                <Ionicons
                  name="checkmark-done"
                  size={20}
                  color={colors.success}
                />
              </View>
              <View style={styles.flex}>
                <Text style={styles.cardTitle}>
                  {item.routine?.name ?? "Unknown workout"}
                </Text>
                <Text style={styles.mutedText}>
                  {new Date(item.started_at).toLocaleDateString("en-GB")}
                </Text>
              </View>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{minutes} min</Text>
              </View>
              <Pressable
                onPress={() => handleDeleteWorkout(item.id)}
                hitSlop={8}
                style={styles.deleteIcon}
              >
                <Ionicons
                  name="trash-outline"
                  size={20}
                  color={colors.danger}
                />
              </Pressable>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons
              name="calendar-outline"
              size={40}
              color={colors.textDim}
            />
            <Text style={styles.mutedText}>No workouts yet.</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  calendarTop: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    gap: spacing.xs,
  },
  todayLabel: {
    color: colors.textMuted,
    fontSize: fontSize.small,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  todayText: {
    color: colors.text,
    fontSize: fontSize.large,
    fontWeight: "700",
  },
  legend: {
    flexDirection: "row",
    gap: spacing.lg,
    marginTop: spacing.xs,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: radius.full,
  },
  calendarCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.sm,
    marginBottom: spacing.md,
    overflow: "hidden",
  },
  list: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.sm,
  },
  flex: {
    flex: 1,
    gap: 2,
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
    backgroundColor: colors.successSoft,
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
  deleteIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  empty: {
    alignItems: "center",
    gap: spacing.md,
    paddingTop: spacing.xxl,
  },
});

export default History;
