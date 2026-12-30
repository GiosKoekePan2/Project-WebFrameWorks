import Header from "@/components/Header";
import { createRoutine, ensureSession, getRoutines } from "@/lib/api";
import type { Routine } from "@/types";
import { Link } from "expo-router";
import { useEffect, useState } from "react";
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

  useEffect(() => {
    const loadRoutines = async () => {
      try {
        await ensureSession();
        const data = await getRoutines();
        setRoutines(data);
      } catch (error) {
        console.log("Laden mislukt", error);
      }
    };
    loadRoutines();
  }, []);

  const handleAddRoutine = async () => {
    if (routineName.trim() === "") return;

    try {
      await ensureSession();
      const newRoutine = await createRoutine(routineName.trim());
      setRoutines([newRoutine, ...routines]);
      setRoutineName("");
    } catch (error) {
      console.log("Create Failed", error);
    }
  };

  return (
    <View style={styles.container}>
      <Header title="Routines" />
      <TextInput
        style={{ height: 40, width: 200, borderColor: "gray", borderWidth: 1 }}
        value={routineName}
        onChangeText={(text) => setRoutineName(text)}
        placeholder="New routine name"
      />
      <Pressable onPress={handleAddRoutine}>
        <Text>Add Routine</Text>
      </Pressable>
      <FlatList
        data={routines}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <Link href={`/routines/${item.id}`} asChild>
            <Pressable>
              <Text>{item.name}</Text>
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
    alignItems: "center",
    justifyContent: "center",
  },
});

export default Routines;
