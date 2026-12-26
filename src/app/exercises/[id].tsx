import Header from "@/components/Header";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";

const ExerciseDetail = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const exerciseId = Number(id);

  const [routine, setRoutine] = useState<Routine | null>(null);
  const [routineExercises, setRoutineExercises] = useState<RoutineExercise[]>(
    [],
  );
  const [loading, setLoading] = useState<boolean>(true);

  const loadExercise = async () => {
    try {
      await ensureSession();
      const routineData = await getRoutineById(exerciseId);
      const routineExercisesData = await getRoutineExercises(exerciseId);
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
    }, [exerciseId]),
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
      <Link href={`/workout/${exerciseId}`} asChild>
        <Pressable>
          <Text>Start Workout</Text>
        </Pressable>
      </Link>
      <Link
        href={{ pathname: "/add-exercise", params: { routineId: exerciseId } }}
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

export default ExerciseDetail;
