import Header from "@/components/Header";
import { router, useLocalSearchParams } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

const Exercise = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const exerciseId = Number(id);

  return (
    <View style={styles.container}>
      <Header title="Exercise" onBack={() => router.back()} />
      <Text>Exercise id: {exerciseId}</Text>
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

export default Exercise;
