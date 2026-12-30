import Header from "@/components/Header";
import { colors, fontSize, radius, spacing } from "@/constants/theme";
import { createRoutine, ensureSession, getRoutines } from "@/lib/api";
import type { Routine } from "@/types";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Link, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

const Routines = () => {
  const [routineName, setRoutineName] = useState<string>("");
  const [routines, setRoutines] = useState<Routine[]>([]);

  useFocusEffect(
    useCallback(() => {
      const loadRoutines = async () => {
        try {
          await ensureSession();
          const data = await getRoutines();
          setRoutines(data);
        } catch (error) {
          console.log("Loading failed", error);
        }
      };
      loadRoutines();
    }, []),
  );

  const handleAddRoutine = async () => {
    if (routineName.trim() === "") return;

    try {
      await ensureSession();
      const newRoutine = await createRoutine(routineName.trim());
      setRoutines([...routines, newRoutine]);
      setRoutineName("");
    } catch (error) {
      console.log("Create failed", error);
    }
  };

  return (
    <View style={styles.container}>
      <Header title="Routines" />

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={routineName}
          onChangeText={(text) => setRoutineName(text)}
          placeholder="New routine name"
          placeholderTextColor={colors.textDim}
        />
        <Pressable
          onPress={handleAddRoutine}
          style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
        >
          <Ionicons name="add" size={26} color={colors.text} />
        </Pressable>
      </View>

      <FlatList
        data={routines}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <Link href={`/routines/${item.id}`} asChild>
            <Pressable style={styles.card}>
              <View style={styles.cardIcon}>
                <Ionicons name="barbell" size={20} color={colors.primary} />
              </View>
              <Text style={styles.cardTitle}>{item.name}</Text>
              <Ionicons
                name="chevron-forward"
                size={20}
                color={colors.textDim}
              />
            </Pressable>
          </Link>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  inputRow: {
    flexDirection: "row",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  input: {
    flex: 1,
    height: 48,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    color: colors.text,
    fontSize: fontSize.body,
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  list: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.sm,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  cardIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    flex: 1,
    color: colors.text,
    fontSize: fontSize.large,
    fontWeight: "700",
  },
  pressed: {
    opacity: 0.7,
  },
});

export default Routines;
