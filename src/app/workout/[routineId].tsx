import Header from "@/components/Header";
import { WorkoutContext } from "@/context/workoutContext";
import { ensureSession, getRoutineById, getRoutineExercises } from "@/lib/api";
import { Link, router, useLocalSearchParams } from "expo-router";
import { useContext, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

const Workout = () => {
  const { routineId } = useLocalSearchParams<{ routineId: string }>();
  const targetRoutineId = Number(routineId);

  const { activeWorkout, startWorkout, updateSet, finishWorkout } =
    useContext(WorkoutContext);

  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);

  useEffect(() => {
    if (activeWorkout?.routineId === targetRoutineId) return;

    const loadWorkout = async () => {
      try {
        await ensureSession();
        const routine = await getRoutineById(targetRoutineId);
        const exercises = await getRoutineExercises(targetRoutineId);
        if (!routine) return;
        startWorkout(exercises, routine);
      } catch (error) {
        console.log("Starting failed", error);
      }
    };
    loadWorkout();
  }, [targetRoutineId]);

  useEffect(() => {
    if (secondsLeft === null || secondsLeft <= 0) return;

    const timeout = setTimeout(() => {
      setSecondsLeft((previous) => (previous === null ? null : previous - 1));
    }, 1000);

    return () => clearTimeout(timeout);
  }, [secondsLeft]);

  if (!activeWorkout) {
    return (
      <View style={styles.container}>
        <ActivityIndicator />
      </View>
    );
  }

  const handleFinish = async () => {
    try {
      await finishWorkout();
      router.dismissAll();
    } catch (error) {
      console.log("Finish failed", error);
    }
  };

  return (
    <View style={styles.container}>
      <Header
        title={activeWorkout.routineName}
        onBack={() => router.back()}
        onFinish={handleFinish}
      />

      {secondsLeft !== null && (
        <View>
          <Text>
            {secondsLeft > 0 ? `Rest: ${secondsLeft}s` : "Rest done!"}
          </Text>
          <Pressable onPress={() => setSecondsLeft(null)}>
            <Text>Skip</Text>
          </Pressable>
        </View>
      )}

      <FlatList
        data={activeWorkout.exercises}
        keyExtractor={(item, index) => `${item.exerciseId}-${index}`}
        renderItem={({ item, index }) => (
          <View>
            <Text>{item.name}</Text>
            {item.sets.map((set, setIndex) => (
              <View key={set.setNumber}>
                <Text>Set {set.setNumber}</Text>
                <Pressable
                  onPress={() =>
                    updateSet(index, setIndex, {
                      reps: Math.max(0, set.reps - 1),
                    })
                  }
                >
                  <Text>-</Text>
                </Pressable>
                <Text>reps {set.reps}</Text>
                <Pressable
                  onPress={() =>
                    updateSet(index, setIndex, { reps: set.reps + 1 })
                  }
                >
                  <Text>+</Text>
                </Pressable>

                <Pressable
                  onPress={() =>
                    updateSet(index, setIndex, {
                      weight: Math.max(0, set.weight - 2.5),
                    })
                  }
                >
                  <Text>-</Text>
                </Pressable>
                <Text>{set.weight} kg</Text>
                <Pressable
                  onPress={() => {
                    updateSet(index, setIndex, { weight: set.weight + 2.5 });
                  }}
                >
                  <Text>+</Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    updateSet(index, setIndex, { done: !set.done });
                    if (!set.done) setSecondsLeft(item.restSeconds);
                  }}
                >
                  <Text>{set.done ? "✓ Done" : "Complete"}</Text>
                </Pressable>
              </View>
            ))}
          </View>
        )}
      />
      <Link
        href={{
          pathname: "/add-exercise",
          params: { routineId: targetRoutineId },
        }}
        asChild
      >
        <Pressable>
          <Text>Add Exercise</Text>
        </Pressable>
      </Link>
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

export default Workout;
