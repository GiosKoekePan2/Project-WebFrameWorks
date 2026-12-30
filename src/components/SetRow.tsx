import { colors, fontSize, radius, spacing } from "@/constants/theme";
import { ActiveSet } from "@/types";
import { Pressable, StyleSheet, Text, View } from "react-native";

export interface SetRowProps {
  set: ActiveSet;
  onChange: (changes: Partial<ActiveSet>) => void;
  onToggleDone: () => void;
}

const SetRow = ({ set, onChange, onToggleDone }: SetRowProps) => {
  return (
    <View style={[styles.setRow, set.done && styles.setRowDone]}>
      <View style={styles.setTop}>
        <Text style={styles.setNumber}>Set {set.setNumber}</Text>
        <Pressable
          onPress={onToggleDone}
          style={({ pressed }) => [
            styles.doneButton,
            set.done && styles.doneButtonActive,
            pressed && styles.pressed,
          ]}
        >
          <Text style={[styles.doneText, set.done && styles.doneTextActive]}>
            {set.done ? "✓ Done" : "Complete"}
          </Text>
        </Pressable>
      </View>

      <View style={styles.setBottom}>
        <View style={styles.stepper}>
          <Pressable
            onPress={() =>
              onChange({
                reps: Math.max(0, set.reps - 1),
              })
            }
            hitSlop={6}
            style={({ pressed }) => [
              styles.stepButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.stepText}>-</Text>
          </Pressable>
          <Text style={styles.stepValue}>{set.reps} reps</Text>
          <Pressable
            onPress={() => onChange({ reps: set.reps + 1 })}
            hitSlop={6}
            style={({ pressed }) => [
              styles.stepButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.stepText}>+</Text>
          </Pressable>
        </View>

        <View style={styles.stepper}>
          <Pressable
            onPress={() =>
              onChange({
                weight: Math.max(0, set.weight - 2.5),
              })
            }
            hitSlop={6}
            style={({ pressed }) => [
              styles.stepButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.stepText}>-</Text>
          </Pressable>
          <Text style={styles.stepValue}>{set.weight} kg</Text>
          <Pressable
            onPress={() => {
              onChange({
                weight: set.weight + 2.5,
              });
            }}
            hitSlop={6}
            style={({ pressed }) => [
              styles.stepButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.stepText}>+</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  setRow: {
    gap: spacing.sm,
    backgroundColor: colors.cardAlt,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  setRowDone: {
    backgroundColor: colors.successSoft,
  },
  setTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  setBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  setNumber: {
    color: colors.textMuted,
    fontWeight: "700",
    fontSize: fontSize.body,
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  stepButton: {
    width: 30,
    height: 30,
    borderRadius: radius.sm,
    backgroundColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  stepText: {
    color: colors.text,
    fontSize: fontSize.large,
    fontWeight: "700",
  },
  stepValue: {
    color: colors.text,
    fontWeight: "700",
    minWidth: 54,
    textAlign: "center",
  },
  doneButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  doneButtonActive: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  doneText: {
    color: colors.primary,
    fontWeight: "700",
  },
  doneTextActive: {
    color: colors.text,
  },
  pressed: {
    opacity: 0.7,
  },
});

export default SetRow;
