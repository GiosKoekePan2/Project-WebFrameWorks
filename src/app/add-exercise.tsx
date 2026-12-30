import Header from "@/components/Header";
import {
  addExerciseToRoutine,
  createExercise,
  ensureSession,
  getExercises,
} from "@/lib/api";
import type { Exercise } from "@/types";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

const muscleGroups = ["Chest", "Legs", "Back", "Shoulders", "Arms", "Core"];

const AddExercise = () => {
  const { routineId } = useLocalSearchParams<{ routineId: string }>();
  const targetRoutineId = Number(routineId);

  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(
    null,
  );

  const [sets, setSets] = useState<string>("3");
  const [reps, setReps] = useState<string>("10");
  const [startWeight, setStartWeight] = useState<string>("0");
  const [restTime, setRestTime] = useState<string>("90");

  const [search, setSearch] = useState<string>("");

  const [newMuscleGroup, setNewMuscleGroup] = useState<string>("");
  const [message, setMessage] = useState<string>("");

  useEffect(() => {
    const loadExercises = async () => {
      try {
        await ensureSession();
        const data = await getExercises();
        setExercises(data);
      } catch (error) {
        console.log("Loading Failed", error);
      }
    };
    loadExercises();
  }, []);

  const handleAddExercise = async () => {
    setMessage("");
    if (!selectedExercise) {
      setMessage("Kies eerst een oefening.");
      return;
    }
    if (
      isNaN(Number(sets)) ||
      isNaN(Number(reps)) ||
      isNaN(Number(startWeight)) ||
      isNaN(Number(restTime)) ||
      Number(sets) <= 0 ||
      Number(reps) <= 0 ||
      Number(startWeight) < 0 ||
      Number(restTime) < 0
    ) {
      setMessage("Controleer je invoer.");
      return;
    }

    try {
      await addExerciseToRoutine({
        routine_id: targetRoutineId,
        exercise_id: selectedExercise.id,
        sets: Number(sets),
        reps: Number(reps),
        start_weight: Number(startWeight),
        rest_seconds: Number(restTime),
      });
      router.back();
    } catch (error) {
      console.log("Adding failed", error);
    }
  };

  const handleCreateExercise = async () => {
    if (search.trim() === "" || newMuscleGroup === "") return;

    try {
      const newExercise = await createExercise(search.trim(), newMuscleGroup);
      setExercises([...exercises, newExercise]);
      setSelectedExercise(newExercise);
      setSearch("");
      setNewMuscleGroup("");
    } catch (error) {
      console.log("Creating failed", error);
    }
  };

  const filteredList = exercises.filter((exercise) =>
    exercise.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <View style={styles.container}>
      <Header title="Add Exercise" onBack={() => router.back()} />

      <TextInput
        value={search}
        onChangeText={(text) => setSearch(text)}
        placeholder="Search exercise"
        style={{ height: 40, width: 200, borderColor: "gray", borderWidth: 1 }}
      />

      {search.trim() !== "" && filteredList.length === 0 && (
        <View>
          <Text>No exercise found. Create "{search}"?</Text>
          {muscleGroups.map((group) => (
            <Pressable key={group} onPress={() => setNewMuscleGroup(group)}>
              <Text>
                {group} {newMuscleGroup === group ? "✓" : ""}
              </Text>
            </Pressable>
          ))}
          <Pressable onPress={handleCreateExercise}>
            <Text>Create exercise</Text>
          </Pressable>
        </View>
      )}

      {search.trim() !== "" && (
        <FlatList
          data={filteredList}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => {
                setSelectedExercise(item);
                setSearch("");
              }}
            >
              <Text>
                {item.name} · {item.muscle_group}{" "}
                {selectedExercise?.id === item.id ? "✓" : ""}
              </Text>
            </Pressable>
          )}
        />
      )}

      {selectedExercise && <Text>Selected: {selectedExercise.name}</Text>}
      <Text>Sets</Text>
      <TextInput
        keyboardType="number-pad"
        value={sets}
        onChangeText={(text) => setSets(text)}
        style={{ height: 40, width: 200, borderColor: "gray", borderWidth: 1 }}
      />
      <Text>Reps</Text>
      <TextInput
        keyboardType="number-pad"
        value={reps}
        onChangeText={(text) => setReps(text)}
        style={{ height: 40, width: 200, borderColor: "gray", borderWidth: 1 }}
      />
      <Text>Start weight (kg)</Text>
      <TextInput
        keyboardType="decimal-pad"
        value={startWeight}
        onChangeText={(text) => setStartWeight(text)}
        style={{ height: 40, width: 200, borderColor: "gray", borderWidth: 1 }}
      />
      <Text>Rest Time (sec)</Text>
      <TextInput
        keyboardType="number-pad"
        value={restTime}
        onChangeText={(text) => setRestTime(text)}
        style={{ height: 40, width: 200, borderColor: "gray", borderWidth: 1 }}
      />
      {message !== "" && <Text>{message}</Text>}
      <Pressable onPress={handleAddExercise}>
        <Text>Add to routine</Text>
      </Pressable>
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

export default AddExercise;
