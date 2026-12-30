import Header from "@/components/Header";
import { WorkoutContext } from "@/context/workoutContext";
import { ensureSession, getRoutineById, getRoutineExercises } from "@/lib/api";
import type { Routine, RoutineExercise } from "@/types";
import {
  Link,
  router,
  useFocusEffect,
  useLocalSearchParams,
} from "expo-router";
import { useCallback, useContext, useState } from "react";
import {
  ActivityIndicator,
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
      console.log("Laden mislukt", error);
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
      <View style={styles.container}>
        <ActivityIndicator />
      </View>
    );
  }

  if (!routine) {
    return (
      <View style={styles.container}>
        <Header title="Routine" onBack={() => router.back()} />
        <Text>Routine not found.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header title={routine.name} onBack={() => router.back()} />
      {!activeWorkout ? (
        <Link href={`/workout/${routineId}`} asChild>
          <Pressable>
            <Text>Start Workout</Text>
          </Pressable>
        </Link>
      ) : (
        <View>
          {activeWorkout.routineId !== routineId && (
            <Text>Je bent al bezig met: {activeWorkout.routineName}</Text>
          )}
          <Link href={`/workout/${activeWorkout.routineId}`} asChild>
            <Pressable>
              <Text>Resume</Text>
            </Pressable>
          </Link>
        </View>
      )}
      <Link
        href={{ pathname: "/add-exercise", params: { routineId: routineId } }}
        asChild
      >
        <Pressable>
          <Text>Add Exercise</Text>
        </Pressable>
      </Link>

      <FlatList
        data={routineExercises}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <Link href={`/exercises/${item.exercise_id}`} asChild>
            <Pressable>
              <Text>{item.exercise.name}</Text>
              <Text>
                {item.sets} sets x {item.reps} reps · {item.start_weight} kg
              </Text>
            </Pressable>
          </Link>
        )}
        ListEmptyComponent={<Text>No exercise yet.</Text>}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default RoutineDetail;
