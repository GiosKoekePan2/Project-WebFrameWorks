import Header from "@/components/Header";
import { ensureSession, getExercises } from "@/lib/api";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Link } from "expo-router";
import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

const Index = () => {
  useEffect(() => {
    const fetchFunction = async () => {
      try {
        await ensureSession();
        let result2 = await getExercises();

        console.log("Aantal exercises:", result2.length);
      } catch (error) {
        console.log("Er ging iets mis:", error);
      }
    };
    fetchFunction();
  }, []);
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
