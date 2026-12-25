import Header from "@/components/Header";
import { Link } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

const Feed = () => {
  return (
    <View style={styles.container}>
      <Header
        title="Feed"
        action={
          <Link href="/scan" asChild>
            <Pressable>
              <Text>+ Friend</Text>
            </Pressable>
          </Link>
        }
      />
      <Text>Feed screen</Text>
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

export default Feed;
