import WorkoutProvider from "@/context/workoutContext";
import { Stack } from "expo-router";

const RootLayout = () => {
  return (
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
          options={{ headerShown: false, presentation: "modal", title: "Scan" }}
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
  );
};

export default RootLayout;
