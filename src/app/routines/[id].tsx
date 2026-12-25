import Header from "@/components/Header";
import { ensureSession, getRoutineById, getRoutineExercises } from "@/lib/api";
import type { Routine, RoutineExercise } from "@/type";
import { Link, router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

const RoutineDetail = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const routineId = Number(id);

  const [routine, setRoutine] = useState<Routine | null>(null);
  const [routineExercises, setRoutineExercises] = useState<RoutineExercise[]>(
    [],
  );
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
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
    loadExercise();
  }, [routineId]);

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
      <Link href={`/workout/${routineId}`} asChild>
        <Pressable>
          <Text>Start Workout</Text>
        </Pressable>
      </Link>
      <Link
        href={{ pathname: "/add-exercise", params: { routineId: routineId } }}
        asChild
      >
        <Pressable>
          <Text>Add Exercise</Text>
        </Pressable>
      </Link>
      <Link href={`/exercises/1`} asChild>
        <Pressable>
          <Text>go to exercise</Text>
        </Pressable>
      </Link>
      <Text>Routine id: {routineId}</Text>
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
