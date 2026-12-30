import Header from "@/components/Header";
import { colors, fontSize, radius, spacing } from "@/constants/theme";
import { SettingsContext } from "@/context/settingsContext";
import Ionicons from "@expo/vector-icons/Ionicons";
import * as Calendar from "expo-calendar";
import { router } from "expo-router";
import { useContext, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";

const days = [
  { value: 1, label: "Mo" },
  { value: 2, label: "Tu" },
  { value: 3, label: "We" },
  { value: 4, label: "Th" },
  { value: 5, label: "Fr" },
  { value: 6, label: "Sa" },
  { value: 0, label: "Su" },
];

const getNextDate = (weekDay: number) => {
  const date = new Date();
  const daysUntil = (weekDay - date.getDay() + 7) % 7;
  date.setDate(date.getDate() + daysUntil);
  date.setHours(18, 0, 0, 0);
  if (date < new Date()) date.setDate(date.getDate() + 7);
  return date;
};

const Settings = () => {
  const { settings, updateSettings } = useContext(SettingsContext);

  const [stepGoalInput, setStepGoalInput] = useState<string>(
    String(settings.stepGoal),
  );

  const [calendarMessage, setCalendarMessage] = useState<string>("");

  const handleSaveStepGoal = () => {
    const goal = Number(stepGoalInput);
    if (isNaN(goal) || goal <= 0) return;
    updateSettings({ stepGoal: goal });
  };

  const removeOldEvents = async () => {
    for (const id of settings.calendarEventIds) {
      try {
        const oldEvent = await Calendar.ExpoCalendarEvent.get(id);
        await oldEvent.delete();
      } catch (error) {
        console.log("Old calendar event no longer exists.");
      }
    }
  };

  const handleAddToCalendar = async () => {
    setCalendarMessage("");
    if (settings.trainingDays.length === 0) {
      setCalendarMessage("Choose your training days first.");
      return;
    }

    const { status } = await Calendar.requestCalendarPermissions();
    if (status !== "granted") {
      setCalendarMessage("No access to your calendar.");
      return;
    }

    const calendars = await Calendar.getCalendars();

    const calendar =
      calendars.find((c) => c.isPrimary && c.allowsModifications) ??
      calendars.find((c) => c.allowsModifications);

    if (!calendar) {
      setCalendarMessage("No calendar found.");
      return;
    }

    try {
      await removeOldEvents();

      const newIds: string[] = [];
      for (const day of settings.trainingDays) {
        const startDate = getNextDate(day);
        const endDate = new Date(startDate.getTime() + 60 * 60 * 1000);

        const event = await calendar.createEvent({
          title: "PRogress training",
          startDate: startDate,
          endDate: endDate,
          recurrenceRule: {
            frequency: Calendar.Frequency.WEEKLY,
          },
          alarms: [{ relativeOffset: -30 }],
        });
        newIds.push(event.id);
      }
      updateSettings({ calendarEventIds: newIds });
      setCalendarMessage("✓ Your training days are in your calendar!");
    } catch (error) {
      console.log("Calendar failed", error);
      setCalendarMessage("Something went wrong, please try again.");
    }
  };

  const handleRemoveFromCalendar = async () => {
    setCalendarMessage("");

    if (settings.calendarEventIds.length === 0) {
      setCalendarMessage("There are no workouts in your calendar.");
      return;
    }

    const { status } = await Calendar.requestCalendarPermissions();
    if (status !== "granted") {
      setCalendarMessage("No access to your calendar.");
      return;
    }

    try {
      await removeOldEvents();
      updateSettings({ calendarEventIds: [] });
      setCalendarMessage("Your workouts were removed from your calendar.");
    } catch (error) {
      console.log("Remove from calendar failed", error);
      setCalendarMessage("Something went wrong, please try again.");
    }
  };

  const toggleDay = (day: number) => {
    setCalendarMessage("");
    const newDays = settings.trainingDays.includes(day)
      ? settings.trainingDays.filter((d) => d !== day)
      : [...settings.trainingDays, day];
    updateSettings({ trainingDays: newDays });
  };

  return (
    <View style={styles.container}>
      <Header title="Settings" onBack={() => router.back()} />

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={[styles.card, styles.row]}>
          <View style={styles.iconBox}>
            <Ionicons name="mic" size={20} color={colors.primary} />
          </View>
          <View style={styles.flex}>
            <Text style={styles.cardTitle}>Voice coach</Text>
            <Text style={styles.mutedText}>Speaks your rest time out loud</Text>
          </View>
          <Switch
            value={settings.voiceCoach}
            onValueChange={(value) => updateSettings({ voiceCoach: value })}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={colors.text}
          />
        </View>

        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.iconBox}>
              <Ionicons name="walk" size={20} color={colors.primary} />
            </View>
            <Text style={[styles.cardTitle, styles.flex]}>Step goal</Text>
          </View>
          <View style={styles.row}>
            <TextInput
              value={stepGoalInput}
              onChangeText={setStepGoalInput}
              keyboardType="number-pad"
              style={[styles.input, styles.flex]}
            />
            <Pressable
              onPress={handleSaveStepGoal}
              style={({ pressed }) => [
                styles.smallButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.smallButtonText}>Save</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.iconBox}>
              <Ionicons name="calendar" size={20} color={colors.primary} />
            </View>
            <View style={styles.flex}>
              <Text style={styles.cardTitle}>Training days</Text>
              <Text style={styles.mutedText}>
                Weekly at 18:00 in your calendar
              </Text>
            </View>
          </View>

          <View style={styles.days}>
            {days.map((day) => (
              <Pressable
                key={day.value}
                onPress={() => toggleDay(day.value)}
                style={[
                  styles.day,
                  settings.trainingDays.includes(day.value) &&
                    styles.daySelected,
                ]}
              >
                <Text
                  style={[
                    styles.dayText,
                    settings.trainingDays.includes(day.value) &&
                      styles.dayTextSelected,
                  ]}
                >
                  {day.label}
                </Text>
              </Pressable>
            ))}
          </View>

          <Pressable
            onPress={handleAddToCalendar}
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="calendar-outline" size={18} color={colors.text} />
            <Text style={styles.primaryButtonText}>Add to calendar</Text>
          </Pressable>
          <Pressable
            onPress={handleRemoveFromCalendar}
            style={({ pressed }) => [
              styles.dangerButton,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="trash-outline" size={18} color={colors.danger} />
            <Text style={styles.dangerButtonText}>Remove from calendar</Text>
          </Pressable>
          {calendarMessage !== "" && (
            <Text style={styles.message}>{calendarMessage}</Text>
          )}
        </View>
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
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
  },
  iconBox: {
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
  input: {
    height: 48,
    backgroundColor: colors.cardAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    color: colors.text,
    fontSize: fontSize.large,
    fontWeight: "700",
  },
  smallButton: {
    height: 48,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  smallButtonText: {
    color: colors.text,
    fontWeight: "700",
    fontSize: fontSize.body,
  },
  days: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  day: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cardAlt,
    alignItems: "center",
    justifyContent: "center",
  },
  daySelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  dayText: {
    color: colors.textMuted,
    fontWeight: "700",
    fontSize: fontSize.small,
  },
  dayTextSelected: {
    color: colors.text,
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
  message: {
    color: colors.textMuted,
    fontSize: fontSize.small,
    textAlign: "center",
  },
  pressed: {
    opacity: 0.7,
  },
});

export default Settings;
