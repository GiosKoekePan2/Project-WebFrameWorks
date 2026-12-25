import Header from "@/components/Header";
import { router } from "expo-router";
import { StyleSheet, View } from "react-native";

const Settings = () => {
  return (
    <View style={styles.container}>
      <Header title="Settings" onBack={() => router.back()} />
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

export default Settings;
