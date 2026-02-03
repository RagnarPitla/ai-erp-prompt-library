export interface Exercise {
  id: string;
  name: string;
  lastSetIntensityTechnique: string;
  warmupSets: string;
  workingSets: number;
  repRange: string;
  targetRIR: {
    set1: number;
    set2: number;
  };
  rest: string;
  substitutionOption1: string;
  substitutionOption1Url?: string; // YouTube link for substitution 1
  substitutionOption2: string;
  substitutionOption2Url?: string; // YouTube link for substitution 2
  notes: string;
  youtubeUrl?: string; // Optional YouTube tutorial link
  imageUrl?: string; // Optional exercise image
}

export interface WorkoutDay {
  id: string;
  name: string;
  shortName: string;
  dayOfWeek: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday";
  exercises: Exercise[];
}

export interface WorkoutWeek {
  weekNumber: number;
  days: WorkoutDay[];
}

export interface TrackingData {
  date: string;
  weekNumber: number;
  dayId: string;
  exerciseId: string;
  sets: {
    setNumber: number;
    load: number;
    reps: number;
    rir: number;
  }[];
  notes?: string;
}

export interface SetData {
  setNumber: number;
  load: number;
  reps: number;
  rir: number;
  completed: boolean;
  isWarmup?: boolean;
}

export interface WorkoutSession {
  id: string;
  date: string;
  weekNumber: number;
  dayId: string;
  completed: boolean;
  tracking: {
    exerciseId: string;
    sets: SetData[];
    notes?: string;
  }[];
}
