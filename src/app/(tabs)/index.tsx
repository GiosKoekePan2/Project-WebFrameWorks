import Header from "@/components/Header";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Link } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

const Index = () => {
  return (
    <View style={styles.container}>
      <Header
        title="PRogress"
        action={
          <Link href="/settings" asChild>
            <Pressable>
              <Ionicons name="settings-outline" size={24} color="#333" />
            </Pressable>
          </Link>
        }
      />
      <Text>HomeScreen</Text>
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

export default Index;
