import React, { useState, useEffect } from "react";
import { allWeeks, getWorkoutDay } from "../data/workouts";
import { WorkoutSession, SetData } from "../types/workout";
import ExerciseCard from "../components/ExerciseCard";

const WorkoutPage: React.FC = () => {
  const [currentWeek, setCurrentWeek] = useState(1);
  const [selectedDayId, setSelectedDayId] = useState<string>("upper-1");
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  const [currentSession, setCurrentSession] = useState<WorkoutSession | null>(
    null
  );
  const [workoutStartTime, setWorkoutStartTime] = useState<Date | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isWorkoutActive, setIsWorkoutActive] = useState(false);

  const week = allWeeks.find((w) => w.weekNumber === currentWeek);
  const selectedDay = getWorkoutDay(currentWeek, selectedDayId);

  // Timer effect
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isWorkoutActive && workoutStartTime) {
      interval = setInterval(() => {
        setElapsedTime(
          Math.floor((Date.now() - workoutStartTime.getTime()) / 1000)
        );
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isWorkoutActive, workoutStartTime]);

  useEffect(() => {
    const savedSessions = localStorage.getItem("workoutSessions");
    if (savedSessions) {
      setSessions(JSON.parse(savedSessions));
    }
  }, []);

  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    const existingSession = sessions.find(
      (s) =>
        s.date === today &&
        s.weekNumber === currentWeek &&
        s.dayId === selectedDayId
    );

    if (existingSession) {
      setCurrentSession(existingSession);
    } else {
      setCurrentSession({
        id: `${today}-${currentWeek}-${selectedDayId}`,
        date: today,
        weekNumber: currentWeek,
        dayId: selectedDayId,
        completed: false,
        tracking: [],
      });
    }
  }, [currentWeek, selectedDayId, sessions]);

  const handleStartWorkout = () => {
    setWorkoutStartTime(new Date());
    setIsWorkoutActive(true);
  };

  const handleUpdateTracking = (
    exerciseId: string,
    sets: SetData[],
    notes?: string
  ) => {
    if (!currentSession) return;

    // Start workout if not started
    if (!isWorkoutActive) {
      handleStartWorkout();
    }

    const updatedTracking = currentSession.tracking.filter(
      (t) => t.exerciseId !== exerciseId
    );
    updatedTracking.push({ exerciseId, sets, notes });

    const updatedSession = { ...currentSession, tracking: updatedTracking };
    setCurrentSession(updatedSession);

    const updatedSessions = sessions.filter((s) => s.id !== updatedSession.id);
    updatedSessions.push(updatedSession);
    setSessions(updatedSessions);
    localStorage.setItem("workoutSessions", JSON.stringify(updatedSessions));
  };

  const handleFinishWorkout = () => {
    if (!currentSession) return;

    const updatedSession = { ...currentSession, completed: true };
    const updatedSessions = sessions.filter((s) => s.id !== updatedSession.id);
    updatedSessions.push(updatedSession);
    setSessions(updatedSessions);
    localStorage.setItem("workoutSessions", JSON.stringify(updatedSessions));
    setCurrentSession(updatedSession);
    setIsWorkoutActive(false);
  };

  const formatElapsedTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    return `${mins}min`;
  };

  const getTotalVolume = () => {
    if (!currentSession) return 0;
    return currentSession.tracking.reduce((total, exercise) => {
      return (
        total +
        exercise.sets
          .filter((s: any) => s.completed)
          .reduce((setTotal: number, s: any) => setTotal + s.load * s.reps, 0)
      );
    }, 0);
  };

  const getCompletedSets = () => {
    if (!currentSession) return 0;
    return currentSession.tracking.reduce((total, exercise) => {
      return (
        total +
        exercise.sets.filter((s: any) => s.completed && !s.isWarmup).length
      );
    }, 0);
  };

  const getCompletedExercises = () => {
    if (!currentSession || !selectedDay) return 0;
    return currentSession.tracking.filter((t) =>
      t.sets.filter((s: any) => !s.isWarmup).some((s: any) => s.completed)
    ).length;
  };

  const dayColors: Record<string, { bg: string; gradient: string }> = {
    "upper-1": { bg: "bg-blue-500", gradient: "from-blue-500 to-blue-600" },
    "lower-1": { bg: "bg-green-500", gradient: "from-green-500 to-green-600" },
    "upper-2": {
      bg: "bg-purple-500",
      gradient: "from-purple-500 to-purple-600",
    },
    "lower-2": {
      bg: "bg-orange-500",
      gradient: "from-orange-500 to-orange-600",
    },
    "full-body": { bg: "bg-red-500", gradient: "from-red-500 to-red-600" },
  };

  const currentColors = dayColors[selectedDayId] || {
    bg: "bg-gray-500",
    gradient: "from-gray-500 to-gray-600",
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Sticky Header */}
      <div className="sticky top-0 z-50 bg-white shadow-md">
        {/* Top Bar */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <button className="p-1 hover:bg-gray-100 rounded-lg transition-colors">
              <svg
                className="w-5 h-5 text-gray-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>
            <h1 className="font-semibold text-gray-900">Log Workout</h1>
          </div>

          <div className="flex items-center gap-3">
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <svg
                className="w-5 h-5 text-gray-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </button>
            <button
              onClick={handleFinishWorkout}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                currentSession?.completed
                  ? "bg-green-500 text-white"
                  : `bg-gradient-to-r ${currentColors.gradient} text-white hover:opacity-90`
              }`}
            >
              {currentSession?.completed ? "✓ Done" : "Finish"}
            </button>
          </div>
        </div>

        {/* Stats Bar */}
        <div className="flex items-center justify-around py-3 border-b border-gray-100">
          <div className="text-center">
            <div className="text-xs text-gray-500 uppercase tracking-wide">
              Time
            </div>
            <div className="text-lg font-semibold text-blue-600">
              {isWorkoutActive ? formatElapsedTime(elapsedTime) : "0min"}
            </div>
          </div>
          <div className="text-center">
            <div className="text-xs text-gray-500 uppercase tracking-wide">
              Volume
            </div>
            <div className="text-lg font-semibold text-gray-900">
              {getTotalVolume()} kg
            </div>
          </div>
          <div className="text-center">
            <div className="text-xs text-gray-500 uppercase tracking-wide">
              Sets
            </div>
            <div className="text-lg font-semibold text-gray-900">
              {getCompletedSets()}
            </div>
          </div>
        </div>

        {/* Week & Day Selector */}
        <div className="px-4 py-3">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-sm font-medium text-gray-600">Week</span>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((w) => (
                <button
                  key={w}
                  onClick={() => setCurrentWeek(w)}
                  className={`w-8 h-8 rounded-lg text-sm font-medium transition-all ${
                    currentWeek === w
                      ? `${currentColors.bg} text-white shadow-md`
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>

          {/* Day Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
            {week?.days.map((day) => {
              const daySession = sessions.find(
                (s) =>
                  s.weekNumber === currentWeek &&
                  s.dayId === day.id &&
                  s.completed
              );
              return (
                <button
                  key={day.id}
                  onClick={() => setSelectedDayId(day.id)}
                  className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    selectedDayId === day.id
                      ? `bg-gradient-to-r ${currentColors.gradient} text-white shadow-lg`
                      : daySession?.completed
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  <div className="text-xs opacity-80">
                    {day.dayOfWeek.slice(0, 3)}
                  </div>
                  <div className="flex items-center gap-1">
                    {day.name}
                    {daySession?.completed && selectedDayId !== day.id && (
                      <span className="text-green-600">✓</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      {selectedDay && (
        <div className="px-4 py-3 bg-white border-b border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">
              {getCompletedExercises()} of {selectedDay.exercises.length}{" "}
              exercises
            </span>
            <span className="text-sm text-gray-500">
              {Math.round(
                (getCompletedExercises() / selectedDay.exercises.length) * 100
              )}
              %
            </span>
          </div>
          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className={`h-full bg-gradient-to-r ${currentColors.gradient} transition-all duration-500`}
              style={{
                width: `${
                  (getCompletedExercises() / selectedDay.exercises.length) * 100
                }%`,
              }}
            />
          </div>
        </div>
      )}

      {/* Exercise List */}
      <div className="px-4 py-4 space-y-4 pb-24">
        {selectedDay?.exercises.map((exercise) => (
          <ExerciseCard
            key={exercise.id}
            exercise={exercise}
            tracking={currentSession?.tracking.find(
              (t) => t.exerciseId === exercise.id
            )}
            onUpdateTracking={handleUpdateTracking}
          />
        ))}

        {/* Add Exercise Button */}
        <button className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2">
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
          </svg>
          Add Exercise
        </button>
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3 safe-area-inset-bottom">
        <div className="max-w-4xl mx-auto flex items-center justify-around">
          <button className="flex flex-col items-center gap-1 text-gray-400 hover:text-gray-600 transition-colors">
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
              />
            </svg>
            <span className="text-xs">Home</span>
          </button>
          <button className="flex flex-col items-center gap-1 text-blue-600">
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M20.57 14.86L22 13.43 20.57 12 17 15.57 8.43 7 12 3.43 10.57 2 9.14 3.43 7.71 2 5.57 4.14 4.14 2.71 2.71 4.14l1.43 1.43L2 7.71l1.43 1.43L2 10.57 3.43 12 7 8.43 15.57 17 12 20.57 13.43 22l1.43-1.43L16.29 22l2.14-2.14 1.43 1.43 1.43-1.43-1.43-1.43L22 16.29z" />
            </svg>
            <span className="text-xs font-medium">Workout</span>
          </button>
          <button className="flex flex-col items-center gap-1 text-gray-400 hover:text-gray-600 transition-colors">
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
            <span className="text-xs">Stats</span>
          </button>
          <button className="flex flex-col items-center gap-1 text-gray-400 hover:text-gray-600 transition-colors">
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              />
            </svg>
            <span className="text-xs">Profile</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default WorkoutPage;
