import SettingsProvider from "@/context/settingsContext";
import WorkoutProvider from "@/context/workoutContext";
import * as Notifications from "expo-notifications";
import { Stack } from "expo-router";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const RootLayout = () => {
  return (
    <SettingsProvider>
      <WorkoutProvider>
        <Stack>
          <Stack.Screen
            name="(tabs)"
            options={{ headerShown: false, title: "Home" }}
          />
          <Stack.Screen
            name="settings"
            options={{ headerShown: false, title: "Settings" }}
          />
          <Stack.Screen
            name="routines/[id]"
            options={{ headerShown: false, title: "Routine" }}
          />
          <Stack.Screen
            name="exercises/[id]"
            options={{ headerShown: false, title: "Exercise" }}
          />
          <Stack.Screen
            name="workout/[routineId]"
            options={{
              presentation: "fullScreenModal",
              title: "Workout",
              headerShown: false,
            }}
          />
          <Stack.Screen
            name="scan"
            options={{
              headerShown: false,
              presentation: "modal",
              title: "Scan",
            }}
          />
          <Stack.Screen
            name="add-exercise"
            options={{
              headerShown: false,
              presentation: "modal",
              title: "Add Exercise",
            }}
          />
        </Stack>
      </WorkoutProvider>
    </SettingsProvider>
  );
};

export default RootLayout;
