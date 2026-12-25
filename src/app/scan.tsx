import Header from "@/components/Header";
import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

const Scan = () => {
  return (
    <View style={styles.container}>
      <Header title="Scan" onBack={() => router.back()} />
      <Text>scan</Text>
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

export default Scan;
