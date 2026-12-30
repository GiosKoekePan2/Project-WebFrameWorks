import Header from "@/components/Header";
import { SettingsContext } from "@/context/settingsContext";
import * as Calendar from "expo-calendar";
import { router } from "expo-router";
import { useContext, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";

const days = [
  { value: 1, label: "Ma" },
  { value: 2, label: "Di" },
  { value: 3, label: "Wo" },
  { value: 4, label: "Do" },
  { value: 5, label: "Vr" },
  { value: 6, label: "Za" },
  { value: 0, label: "Zo" },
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
        console.log("Oude afspraak bestond niet meer.");
      }
    }
  };

  const handleAddToCalendar = async () => {
    setCalendarMessage("");
    if (settings.trainingDays.length === 0) {
      setCalendarMessage("Kies eerst je trainingsdagen.");
      return;
    }

    const { status } = await Calendar.requestCalendarPermissions();
    if (status !== "granted") {
      setCalendarMessage("Geen toegang tot je agenda.");
      return;
    }

    const calendars = await Calendar.getCalendars();

    const calendar =
      calendars.find((c) => c.isPrimary && c.allowsModifications) ??
      calendars.find((c) => c.allowsModifications);

    if (!calendar) {
      setCalendarMessage("Geen agenda gevonden.");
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
      setCalendarMessage("✓ Je trainingsdagen staan in je agenda!");
    } catch (error) {
      console.log("Agenda mislukt", error);
      setCalendarMessage("Er ging iets mis, probeer opnieuw.");
    }
  };

  const handleRemoveFromCalendar = async () => {
    setCalendarMessage("");

    if (settings.calendarEventIds.length === 0) {
      setCalendarMessage("Er staan geen trainingen in je agenda.");
      return;
    }

    const { status } = await Calendar.requestCalendarPermissions();
    if (status !== "granted") {
      setCalendarMessage("Geen toegang tot je agenda.");
      return;
    }

    try {
      await removeOldEvents();
      updateSettings({ calendarEventIds: [] });
      setCalendarMessage("Je trainingen zijn uit je agenda verwijderd.");
    } catch (error) {
      console.log("Verwijderen mislukt", error);
      setCalendarMessage("Er ging iets mis, probeer opnieuw.");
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
      <View>
        <Text>Spraakcoach</Text>
        <Switch
          value={settings.voiceCoach}
          onValueChange={(value) => updateSettings({ voiceCoach: value })}
        />
      </View>
      <View>
        <Text>Stappendoel</Text>
        <TextInput
          value={stepGoalInput}
          onChangeText={setStepGoalInput}
          keyboardType="number-pad"
        />
        <Pressable onPress={handleSaveStepGoal}>
          <Text>Opslaan</Text>
        </Pressable>
      </View>
      <View>
        <Text>Trainingsdagen</Text>
        {days.map((day) => (
          <Pressable key={day.value} onPress={() => toggleDay(day.value)}>
            <Text>
              {settings.trainingDays.includes(day.value) ? "✓ " : ""}
              {day.label}
            </Text>
          </Pressable>
        ))}
        <Pressable onPress={handleAddToCalendar}>
          <Text>Zet in agenda</Text>
        </Pressable>
        <Pressable onPress={handleRemoveFromCalendar}>
          <Text>Verwijder uit agenda</Text>
        </Pressable>
        {calendarMessage !== "" && <Text>{calendarMessage}</Text>}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default Settings;
