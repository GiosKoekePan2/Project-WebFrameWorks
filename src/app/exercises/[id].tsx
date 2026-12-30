import Header from "@/components/Header";
import {
  ensureSession,
  getExerciseById,
  getSetLogsForExercise,
} from "@/lib/api";
import type { Exercise, SetLog } from "@/types";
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

  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [setLogs, setSetLogs] = useState<SetLog[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const loadExercise = async () => {
    try {
      await ensureSession();
      const exerciseData = await getExerciseById(exerciseId);
      const setLogsData = await getSetLogsForExercise(exerciseId);
      setExercise(exerciseData);
      setSetLogs(setLogsData);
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

  if (!exercise) {
    return (
      <View style={styles.container}>
        <Header title="Exercise" onBack={() => router.back()} />
        <Text>Exercise not found.</Text>
      </View>
    );
  }

  const personalRecord = Math.max(
    0,
    ...setLogs.map((setlog) => setlog.weight_kg),
  );

  return (
    <View style={styles.container}>
      <Header title={exercise.name} onBack={() => router.back()} />
      <Text>
        {personalRecord > 0
          ? `Personal record: ${personalRecord} kg`
          : "Nog geen record"}
      </Text>

      <FlatList
        data={setLogs}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <Text>
            {item.weight_kg} kg x {item.reps} reps
          </Text>
        )}
        ListEmptyComponent={<Text>No sets yet.</Text>}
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
