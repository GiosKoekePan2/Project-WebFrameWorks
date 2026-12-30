export interface Exercise {
  id: number;
  name: string;
  muscle_group: string;
  user_id: string | null;
}

export interface Routine {
  id: number;
  user_id: string;
  name: string;
  created_at: string;
}

export interface RoutineExercise {
  id: number;
  routine_id: number;
  exercise_id: number;
  position: number;
  sets: number;
  reps: number;
  start_weight: number;
  weight_increment: number;
  rest_seconds: number;
  superset_group: number | null;
  exercise: Exercise;
}

export interface NewRoutineExercise {
  routine_id: number;
  exercise_id: number;
  position?: number;
  sets?: number;
  reps?: number;
  start_weight?: number;
  weight_increment?: number;
  rest_seconds?: number;
  superset_group?: number | null;
}

export interface WorkoutSession {
  id: number;
  routine_id: number | null;
  user_id: string;
  started_at: string;
  ended_at: string;
  routine: { name: string } | null;
}

export interface SetLog {
  id: number;
  session_id: number;
  exercise_id: number;
  set_number: number;
  weight_kg: number;
  reps: number;
  to_failure: boolean;
}

export interface NewSetLog {
  exercise_id: number;
  set_number: number;
  weight_kg: number;
  reps: number;
  to_failure: boolean;
}

export interface ActiveSet {
  setNumber: number;
  weight: number;
  reps: number;
  done: boolean;
}

export interface ActiveExercise {
  exerciseId: number;
  name: string;
  restSeconds: number;
  sets: ActiveSet[];
}

export interface ActiveWorkout {
  routineId: number;
  routineName: string;
  startedAt: string;
  exercises: ActiveExercise[];
}
