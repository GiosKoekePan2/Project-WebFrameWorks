import Header from "@/components/Header";
import { router, useLocalSearchParams } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

const AddExercise = () => {
  const { routineId } = useLocalSearchParams<{ routineId: string }>();
  const targetRoutineId = Number(routineId);

  return (
    <View style={styles.container}>
      <Header title="Add Exercise" onBack={() => router.back()} />
      <Text>schema id: {targetRoutineId}</Text>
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
