import Header from "@/components/Header";
import { ensureSession, getWorkoutSessions } from "@/lib/api";
import type { WorkoutSession } from "@/types";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";

const History = () => {
  const [workouts, setWorkouts] = useState<WorkoutSession[]>([]);

  useFocusEffect(
    useCallback(() => {
      const loadWorkouts = async () => {
        try {
          await ensureSession();
          setWorkouts(await getWorkoutSessions());
        } catch (error) {
          console.log("Loading failed", error);
        }
      };
      loadWorkouts();
    }, []),
  );

  return (
    <View style={styles.container}>
      <Header title="History" />
      <FlatList
        data={workouts}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => {
          const minutes = Math.round(
            (new Date(item.ended_at).getTime() -
              new Date(item.started_at).getTime()) /
              60000,
          );
          return (
            <View>
              <Text>{item.routine?.name ?? "Unknown workout"}</Text>
              <Text>{new Date(item.started_at).toLocaleDateString()}</Text>
              <Text>{minutes} min</Text>
            </View>
          );
        }}
        ListEmptyComponent={<Text>No workouts yet</Text>}
      />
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

export default History;
