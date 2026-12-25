import Header from "@/components/Header";
import { Link, router, useLocalSearchParams } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

const Routine = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const routineId = Number(id);

  return (
    <View style={styles.container}>
      <Header title="Routine" onBack={() => router.back()} />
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

export default Routine;
