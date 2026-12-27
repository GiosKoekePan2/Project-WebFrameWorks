import Header from "@/components/Header";
import { SettingsContext } from "@/context/settingsContext";
import { WorkoutContext } from "@/context/workoutContext";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Link } from "expo-router";
import { Pedometer } from "expo-sensors";
import { useContext, useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

const Index = () => {
  const { activeWorkout } = useContext(WorkoutContext);
  const { settings } = useContext(SettingsContext);

  const [stepsAvailable, setStepsAvailable] = useState<boolean>(false);
  const [steps, setSteps] = useState<number>(0);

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

  return (
    <View style={styles.container}>
      <Header
        title="PRogress"
        action={
          <Link href="/settings" asChild>
            <Pressable>
              <Ionicons name="settings-outline" size={24} color="#333" />
            </Pressable>
          </Link>
        }
      />

      {activeWorkout && (
        <Link href={`/workout/${activeWorkout.routineId}`} asChild>
          <Pressable>
            <Text>Resume: {activeWorkout.routineName}</Text>
          </Pressable>
        </Link>
      )}

      {stepsAvailable && (
        <View>
          <Text>Stappen deze sessie</Text>
          <Text>
            {steps} / {settings.stepGoal} stappen
          </Text>
          <Text>
            {steps >= settings.stepGoal
              ? "Doel bereikt!"
              : `Nog ${settings.stepGoal - steps} stappen`}
          </Text>
        </View>
      )}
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

export default Index;
