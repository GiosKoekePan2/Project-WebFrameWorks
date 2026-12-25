import Ionicons from "@expo/vector-icons/Ionicons";
import { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";

interface HeaderProps {
  title: string;
  onBack?: () => void;
  onFinish?: () => void;
  action?: ReactNode;
}

const Header = ({ title, onBack, onFinish, action }: HeaderProps) => {
  return (
    <View>
      <Text>{title}</Text>
      {onBack && (
        <Pressable onPress={onBack}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </Pressable>
      )}

      {onFinish && (
        <Pressable onPress={onFinish}>
          <Text>Finish Workout</Text>
        </Pressable>
      )}

      {action}
    </View>
  );
};

export default Header;
