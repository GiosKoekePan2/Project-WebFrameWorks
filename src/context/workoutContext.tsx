import { saveWorkout } from "@/lib/api";
import type {
    ActiveSet,
    ActiveWorkout,
    Routine,
    RoutineExercise,
} from "@/types";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, ReactNode, useEffect, useState } from "react";

interface IWorkoutContext {
  activeWorkout: ActiveWorkout | null;
  startWorkout: (routineExercises: RoutineExercise[], routine: Routine) => void;
  updateSet: (
    exerciseIndex: number,
    setIndex: number,
    changes: Partial<ActiveSet>,
  ) => void;
  finishWorkout: () => Promise<void>;
}

export const WorkoutContext = createContext<IWorkoutContext>({
  activeWorkout: null,
  startWorkout: (routineExercises: RoutineExercise[], routine: Routine) => {},
  updateSet: (
    exerciseIndex: number,
    setIndex: number,
    changes: Partial<ActiveSet>,
  ) => {},
  finishWorkout: async () => {},
});

const WorkoutProvider = ({ children }: { children: ReactNode }) => {
  const [activeWorkout, setActiveWorkout] = useState<ActiveWorkout | null>(
    null,
  );
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const value: string | null =
          await AsyncStorage.getItem("activeWorkout");
        if (value !== null) {
          setActiveWorkout(JSON.parse(value));
        }
      } catch (error) {
        console.log("The activeworkout could not be loaded", error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    if (loading) {
      return;
    }
    const storeData = async () => {
      try {
        if (activeWorkout === null) {
          await AsyncStorage.removeItem("activeWorkout");
        } else {
          await AsyncStorage.setItem(
            "activeWorkout",
            JSON.stringify(activeWorkout),
          );
        }
      } catch (error) {
        console.log("The activeworkout could not be saved", error);
      }
    };
    storeData();
  }, [activeWorkout, loading]);

  const startWorkout = (
    routineExercises: RoutineExercise[],
    routine: Routine,
  ) => {
    setActiveWorkout({
      routineId: routine.id,
      routineName: routine.name,
      startedAt: new Date().toISOString(),
      exercises: routineExercises.map((routineExercise) => ({
        exerciseId: routineExercise.exercise_id,
        name: routineExercise.exercise.name,
        restSeconds: routineExercise.rest_seconds,
        sets: Array.from({ length: routineExercise.sets }, (_, index) => ({
          setNumber: index + 1,
          weight: routineExercise.start_weight,
          reps: routineExercise.reps,
          done: false,
        })),
      })),
    });
  };

  const updateSet = (
    exerciseIndex: number,
    setIndex: number,
    changes: Partial<ActiveSet>,
  ) => {
    setActiveWorkout((previous) => {
      if (!previous) return previous;

      return {
        ...previous,
        exercises: previous.exercises.map((exercise, currentExerciseIndex) => {
          if (currentExerciseIndex !== exerciseIndex) return exercise;

          return {
            ...exercise,
            sets: exercise.sets.map((set, currentSetIndex) =>
              currentSetIndex === setIndex ? { ...set, ...changes } : set,
            ),
          };
        }),
      };
    });
  };

  const finishWorkout = async () => {
    if (!activeWorkout) return;

    const completedSets = activeWorkout.exercises.flatMap((exercise) =>
      exercise.sets
        .filter((set) => set.done)
        .map((set) => ({
          exercise_id: exercise.exerciseId,
          set_number: set.setNumber,
          weight_kg: set.weight,
          reps: set.reps,
          to_failure: false,
        })),
    );
    await saveWorkout(
      activeWorkout.routineId,
      activeWorkout.startedAt,
      new Date().toISOString(),
      completedSets,
    );
    setActiveWorkout(null);
  };

  return (
    <WorkoutContext
      value={{
        activeWorkout: activeWorkout,
        startWorkout: startWorkout,
        updateSet: updateSet,
        finishWorkout: finishWorkout,
      }}
    >
      {children}
    </WorkoutContext>
  );
};

export default WorkoutProvider;
