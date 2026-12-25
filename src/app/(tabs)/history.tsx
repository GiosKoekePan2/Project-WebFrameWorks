import Header from "@/components/Header";
import { StyleSheet, Text, View } from "react-native";

const History = () => {
  return (
    <View style={styles.container}>
      <Header title="History" />
      <Text>History screen</Text>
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

export default History;
