import Header from "@/components/Header";
import { SettingsContext } from "@/context/settingsContext";
import { router } from "expo-router";
import { useContext, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";

const Settings = () => {
  const { settings, updateSettings } = useContext(SettingsContext);

  const [stepGoalInput, setStepGoalInput] = useState<string>(
    String(settings.stepGoal),
  );

  const handleSaveStepGoal = () => {
    const goal = Number(stepGoalInput);
    if (isNaN(goal) || goal <= 0) return;
    updateSettings({ stepGoal: goal });
  };

  return (
    <View style={styles.container}>
      <Header title="Settings" onBack={() => router.back()} />
      <View>
        <Text>Spraakcoach</Text>
        <Switch
          value={settings.voiceCoach}
          onValueChange={(value) => updateSettings({ voiceCoach: value })}
        />
      </View>
      <View>
        <Text>Stappendoel</Text>
        <TextInput
          value={stepGoalInput}
          onChangeText={setStepGoalInput}
          keyboardType="number-pad"
        />
        <Pressable onPress={handleSaveStepGoal}>
          <Text>Opslaan</Text>
        </Pressable>
      </View>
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
