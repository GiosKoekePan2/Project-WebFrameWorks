import type {
  Exercise,
  NewRoutineExercise,
  NewSetLog,
  Routine,
  RoutineExercise,
  SetLog,
  WorkoutSession,
} from "@/types";
import { supabase } from "./supabase";

// ---------- Login ----------

// Zorgt dat er altijd een (anonieme) gebruiker ingelogd is
export const ensureSession = async () => {
  const { data } = await supabase.auth.getSession();
  if (data.session) return data.session;

  const { data: signInData, error } = await supabase.auth.signInAnonymously();
  if (error) throw error;
  return signInData.session;
};

// ---------- Oefeningen ----------

export const getExercises = async (): Promise<Exercise[]> => {
  const { data, error } = await supabase
    .from("exercises")
    .select("*")
    .order("name");
  if (error) throw error;
  return data;
};

export const createExercise = async (
  name: string,
  muscleGroup: string,
): Promise<Exercise> => {
  const { data, error } = await supabase
    .from("exercises")
    .insert({ name, muscle_group: muscleGroup })
    .select()
    .single();
  if (error) throw error;
  return data;
};

export const getExerciseById = async (id: number): Promise<Exercise | null> => {
  const { data, error } = await supabase
    .from("exercises")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data;
};

// ---------- Schema's ----------

export const getRoutines = async (): Promise<Routine[]> => {
  const { data, error } = await supabase
    .from("routines")
    .select("*")
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data;
};

export const getRoutineById = async (id: number): Promise<Routine | null> => {
  const { data, error } = await supabase
    .from("routines")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data;
};

export const createRoutine = async (name: string): Promise<Routine> => {
  const { data, error } = await supabase
    .from("routines")
    .insert({ name })
    .select()
    .single();
  if (error) throw error;
  return data;
};

export const deleteRoutine = async (id: number): Promise<void> => {
  // eerst de oefeningen van die routine, dan de routine zelf
  const { error: exercisesError } = await supabase
    .from("routine_exercises")
    .delete()
    .eq("routine_id", id);
  if (exercisesError) throw exercisesError;

  const { error } = await supabase.from("routines").delete().eq("id", id);
  if (error) throw error;
};

// ---------- Oefeningen in een schema ----------

export const getRoutineExercises = async (
  routineId: number,
): Promise<RoutineExercise[]> => {
  const { data, error } = await supabase
    .from("routine_exercises")
    .select("*, exercise:exercises(*)")
    .eq("routine_id", routineId)
    .order("position");
  if (error) throw error;
  return data;
};

export const addExerciseToRoutine = async (
  input: NewRoutineExercise,
): Promise<RoutineExercise> => {
  const { data, error } = await supabase
    .from("routine_exercises")
    .insert(input)
    .select("*, exercise:exercises(*)")
    .single();
  if (error) throw error;
  return data;
};

export const removeExerciseFromRoutine = async (id: number): Promise<void> => {
  const { error } = await supabase
    .from("routine_exercises")
    .delete()
    .eq("id", id);
  if (error) throw error;
};

// ---------- Trainingen ----------

// Slaat een afgeronde training op met al haar sets, en geeft het id van de training terug
export const saveWorkout = async (
  routineId: number,
  startedAt: string,
  endedAt: string,
  sets: NewSetLog[],
): Promise<number> => {
  const { data: session, error } = await supabase
    .from("workout_sessions")
    .insert({ routine_id: routineId, started_at: startedAt, ended_at: endedAt })
    .select()
    .single();
  if (error) throw error;

  if (sets.length > 0) {
    const { error: setsError } = await supabase
      .from("set_logs")
      .insert(sets.map((set) => ({ ...set, session_id: session.id })));
    if (setsError) throw setsError;
  }

  return session.id;
};

export const getWorkoutSessions = async (): Promise<WorkoutSession[]> => {
  const { data, error } = await supabase
    .from("workout_sessions")
    .select("*, routine:routines(name)")
    .order("started_at", { ascending: false });
  if (error) throw error;
  return data;
};

export const getSetLogsForSession = async (
  sessionId: number,
): Promise<SetLog[]> => {
  const { data, error } = await supabase
    .from("set_logs")
    .select("*")
    .eq("session_id", sessionId)
    .order("set_number");
  if (error) throw error;
  return data;
};

// Alle sets van één oefening, voor je persoonlijk record en het gewichtsvoorstel
export const getSetLogsForExercise = async (
  exerciseId: number,
): Promise<SetLog[]> => {
  const { data, error } = await supabase
    .from("set_logs")
    .select("*")
    .eq("exercise_id", exerciseId)
    .order("id", { ascending: false });
  if (error) throw error;
  return data;
};

export const deleteWorkoutSession = async (id: number): Promise<void> => {
  // eerst de sets van die workout, dan de workout zelf
  const { error: setsError } = await supabase
    .from("set_logs")
    .delete()
    .eq("session_id", id);
  if (setsError) throw setsError;

  const { error } = await supabase
    .from("workout_sessions")
    .delete()
    .eq("id", id);
  if (error) throw error;
};
