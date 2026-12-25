import Header from "@/components/Header";
import { Link, router, useLocalSearchParams } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

const Workout = () => {
  const { routineId } = useLocalSearchParams<{ routineId: string }>();
  const targetRoutineId = Number(routineId);

  return (
    <View style={styles.container}>
      <Header
        title="Workout"
        onBack={() => router.back()}
        onFinish={() => router.dismissAll()}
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

export default Workout;
