import Header from "@/components/Header";
import { colors, fontSize, radius, spacing } from "@/constants/theme";
import {
  addExerciseToRoutine,
  createExercise,
  ensureSession,
  getExercises,
} from "@/lib/api";
import type { Exercise } from "@/types";
import Ionicons from "@expo/vector-icons/Ionicons";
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
        console.log("Loading failed", error);
      }
    };
    loadExercises();
  }, []);

  const handleAddExercise = async () => {
    setMessage("");
    if (!selectedExercise) {
      setMessage("Choose an exercise first.");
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
      setMessage("Check your input.");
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

      <View style={styles.content}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} color={colors.textDim} />
          <TextInput
            value={search}
            onChangeText={(text) => setSearch(text)}
            placeholder="Search exercise"
            placeholderTextColor={colors.textDim}
            style={styles.searchInput}
          />
        </View>

        {search.trim() !== "" && filteredList.length === 0 && (
          <View style={styles.card}>
            <Text style={styles.cardText}>
              No exercise found. Create "{search}"?
            </Text>
            <View style={styles.chips}>
              {muscleGroups.map((group) => (
                <Pressable
                  key={group}
                  onPress={() => setNewMuscleGroup(group)}
                  style={[
                    styles.chip,
                    newMuscleGroup === group && styles.chipSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      newMuscleGroup === group && styles.chipTextSelected,
                    ]}
                  >
                    {group} {newMuscleGroup === group ? "✓" : ""}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Pressable
              onPress={handleCreateExercise}
              style={({ pressed }) => [
                styles.secondaryButton,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons name="add" size={18} color={colors.primary} />
              <Text style={styles.secondaryButtonText}>Create exercise</Text>
            </Pressable>
          </View>
        )}

        {search.trim() !== "" && (
          <FlatList
            data={filteredList}
            keyExtractor={(item) => item.id.toString()}
            style={styles.results}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => (
              <Pressable
                onPress={() => {
                  setSelectedExercise(item);
                  setSearch("");
                }}
                style={({ pressed }) => [
                  styles.resultRow,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.resultText}>
                  {item.name} · {item.muscle_group}{" "}
                  {selectedExercise?.id === item.id ? "✓" : ""}
                </Text>
              </Pressable>
            )}
          />
        )}

        {selectedExercise && (
          <View style={styles.selected}>
            <Ionicons
              name="checkmark-circle"
              size={20}
              color={colors.success}
            />
            <Text style={styles.selectedText}>
              Selected: {selectedExercise.name}
            </Text>
          </View>
        )}

        <View style={styles.grid}>
          <View style={styles.field}>
            <Text style={styles.label}>Sets</Text>
            <TextInput
              keyboardType="number-pad"
              value={sets}
              onChangeText={(text) => setSets(text)}
              style={styles.input}
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Reps</Text>
            <TextInput
              keyboardType="number-pad"
              value={reps}
              onChangeText={(text) => setReps(text)}
              style={styles.input}
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Start weight (kg)</Text>
            <TextInput
              keyboardType="decimal-pad"
              value={startWeight}
              onChangeText={(text) => setStartWeight(text)}
              style={styles.input}
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Rest time (sec)</Text>
            <TextInput
              keyboardType="number-pad"
              value={restTime}
              onChangeText={(text) => setRestTime(text)}
              style={styles.input}
            />
          </View>
        </View>

        {message !== "" && <Text style={styles.errorText}>{message}</Text>}

        <Pressable
          onPress={handleAddExercise}
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons name="add-circle" size={20} color={colors.text} />
          <Text style={styles.primaryButtonText}>Add to routine</Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    height: 48,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
  },
  searchInput: {
    flex: 1,
    color: colors.text,
    fontSize: fontSize.body,
  },
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
  },
  cardText: {
    color: colors.text,
    fontSize: fontSize.body,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cardAlt,
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    color: colors.textMuted,
    fontWeight: "600",
  },
  chipTextSelected: {
    color: colors.text,
  },
  results: {
    maxHeight: 220,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    flexGrow: 0,
  },
  resultRow: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  resultText: {
    color: colors.text,
    fontSize: fontSize.body,
  },
  selected: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: colors.successSoft,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  selectedText: {
    color: colors.success,
    fontWeight: "700",
    fontSize: fontSize.body,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
  },
  field: {
    width: "47%",
    flexGrow: 1,
    gap: spacing.xs,
  },
  label: {
    color: colors.textMuted,
    fontSize: fontSize.small,
    fontWeight: "600",
  },
  input: {
    height: 48,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    color: colors.text,
    fontSize: fontSize.large,
    fontWeight: "700",
  },
  errorText: {
    color: colors.danger,
    fontSize: fontSize.body,
    fontWeight: "600",
  },
  primaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.lg,
    marginTop: spacing.sm,
  },
  primaryButtonText: {
    color: colors.text,
    fontSize: fontSize.body,
    fontWeight: "700",
  },
  secondaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
  },
  secondaryButtonText: {
    color: colors.primary,
    fontSize: fontSize.body,
    fontWeight: "700",
  },
  pressed: {
    opacity: 0.7,
  },
});

export default AddExercise;
