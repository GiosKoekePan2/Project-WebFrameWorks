import Header from "@/components/Header";
import { SettingsContext } from "@/context/settingsContext";
import { WorkoutContext } from "@/context/workoutContext";
import { ensureSession, getRoutines, getWorkoutSessions } from "@/lib/api";
import { Routine, WorkoutSession } from "@/types";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Link, useFocusEffect } from "expo-router";
import { Pedometer } from "expo-sensors";
import { useCallback, useContext, useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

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

      {!stepsAvailable && (
        <Text>Stappenteller niet beschikbaar of geen toestemming.</Text>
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

      <Text>{`Deze week: ${workoutsThisWeek} ${workoutsThisWeek === 1 ? "training" : "trainingen"}`}</Text>

      {lastWorkout && (
        <View>
          <Text>Vorige training</Text>
          <Text>{lastWorkout.routine?.name ?? "Onbekende workout"}</Text>
          <Text>
            {new Date(lastWorkout.started_at).toLocaleDateString("nl-BE")}
          </Text>
          <Text>
            Duur: {getMinutes(lastWorkout.started_at, lastWorkout.ended_at)} min
          </Text>
        </View>
      )}

      {!lastWorkout && <Text>Nog geen trainingen gedaan.</Text>}

      {nextRoutine && !activeWorkout && (
        <View>
          <Text>Volgende training</Text>
          <Text>{nextRoutine.name}</Text>
          <Link href={`/workout/${nextRoutine.id}`} asChild>
            <Pressable>
              <Text>Start</Text>
            </Pressable>
          </Link>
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
