import Header from "@/components/Header";
import { Link } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

const Routines = () => {
  return (
    <View style={styles.container}>
      <Header title="Routines" />
      <Link href={`/routines/1`} asChild>
        <Pressable>
          <Text>Routine 1</Text>
        </Pressable>
      </Link>
      <Text>Routine screen</Text>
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
