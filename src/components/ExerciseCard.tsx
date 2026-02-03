import React, { useState, useEffect, useCallback } from "react";
import { Exercise, SetData } from "../types/workout";

interface ExerciseCardProps {
  exercise: Exercise;
  tracking?: {
    exerciseId: string;
    sets: SetData[];
    notes?: string;
  };
  onUpdateTracking: (
    exerciseId: string,
    sets: SetData[],
    notes?: string
  ) => void;
}

const ExerciseCard: React.FC<ExerciseCardProps> = ({
  exercise,
  tracking,
  onUpdateTracking,
}) => {
  const [sets, setSets] = useState<SetData[]>(
    tracking?.sets || [
      // Warmup set
      {
        setNumber: 0,
        load: 0,
        reps: 0,
        rir: 3,
        completed: false,
        isWarmup: true,
      },
      // Working sets
      ...Array.from({ length: exercise.workingSets }, (_, i) => ({
        setNumber: i + 1,
        load: 0,
        reps: 0,
        rir: i === 0 ? exercise.targetRIR.set1 : exercise.targetRIR.set2,
        completed: false,
        isWarmup: false,
      })),
    ]
  );
  const [notes, setNotes] = useState(tracking?.notes || "");
  const [restTimer, setRestTimer] = useState<number | null>(null);
  const [restTimeLeft, setRestTimeLeft] = useState(0);

  // Parse rest time from exercise
  const getRestSeconds = useCallback(() => {
    const restStr = exercise.rest;
    const match = restStr.match(/(\d+)-?(\d+)?/);
    if (match) {
      const minTime = parseInt(match[1]) * 60;
      return minTime;
    }
    return 120; // default 2 minutes
  }, [exercise.rest]);

  // Rest timer effect
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (restTimer !== null && restTimeLeft > 0) {
      interval = setInterval(() => {
        setRestTimeLeft((prev) => {
          if (prev <= 1) {
            setRestTimer(null);
            // Play notification sound or vibrate
            if ("vibrate" in navigator) {
              navigator.vibrate(200);
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [restTimer, restTimeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}min ${secs.toString().padStart(2, "0")}s`;
  };

  const handleSetChange = (
    setIndex: number,
    field: "load" | "reps" | "rir",
    value: number
  ) => {
    const newSets = [...sets];
    newSets[setIndex] = { ...newSets[setIndex], [field]: value };
    setSets(newSets);
    onUpdateTracking(exercise.id, newSets, notes);
  };

  const handleToggleComplete = (setIndex: number) => {
    const newSets = [...sets];
    const set = newSets[setIndex];

    if (!set.completed && set.load > 0 && set.reps > 0) {
      newSets[setIndex] = { ...set, completed: true };
      setSets(newSets);
      onUpdateTracking(exercise.id, newSets, notes);

      // Start rest timer
      setRestTimeLeft(getRestSeconds());
      setRestTimer(setIndex);
    } else if (set.completed) {
      newSets[setIndex] = { ...set, completed: false };
      setSets(newSets);
      onUpdateTracking(exercise.id, newSets, notes);
    }
  };

  const handleAddSet = () => {
    const lastSet = sets[sets.length - 1];
    const newSet: SetData = {
      setNumber: sets.filter((s) => !s.isWarmup).length + 1,
      load: lastSet?.load || 0,
      reps: 0,
      rir: exercise.targetRIR.set2,
      completed: false,
      isWarmup: false,
    };
    const newSets = [...sets, newSet];
    setSets(newSets);
    onUpdateTracking(exercise.id, newSets, notes);
  };

  const handleNotesChange = (newNotes: string) => {
    setNotes(newNotes);
    onUpdateTracking(exercise.id, sets, newNotes);
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
      {/* Exercise Header */}
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center gap-3">
          {/* Exercise Icon/Image */}
          <div className="w-14 h-14 bg-gray-100 rounded-xl flex items-center justify-center overflow-hidden flex-shrink-0">
            {exercise.imageUrl ? (
              <img
                src={exercise.imageUrl}
                alt={exercise.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-2xl">🏋️</span>
            )}
          </div>

          {/* Exercise Name & YouTube Link */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-lg text-blue-600 truncate">
                {exercise.name}
              </h3>
              {exercise.youtubeUrl && (
                <a
                  href={exercise.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-red-500 hover:text-red-600 transition-colors flex-shrink-0"
                  onClick={(e) => e.stopPropagation()}
                  title="Watch tutorial on YouTube"
                >
                  <svg
                    className="w-6 h-6"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                </a>
              )}
            </div>
            <p className="text-sm text-gray-500">
              {exercise.repRange} reps • Rest {exercise.rest}
            </p>
          </div>

          {/* Menu */}
          <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0">
            <svg
              className="w-5 h-5 text-gray-400"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
            </svg>
          </button>
        </div>

        {/* Notes Input */}
        <input
          type="text"
          value={notes}
          onChange={(e) => handleNotesChange(e.target.value)}
          placeholder="Add notes here..."
          className="w-full mt-3 px-3 py-2 text-sm text-gray-600 bg-gray-50 rounded-lg border-0 focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
        />

        {/* Rest Timer */}
        {restTimer !== null && restTimeLeft > 0 && (
          <div className="mt-3 flex items-center gap-2 text-blue-600 bg-blue-50 px-3 py-2 rounded-lg">
            <svg
              className="w-5 h-5 animate-pulse"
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
            <span className="text-sm font-medium">
              Rest Timer: {formatTime(restTimeLeft)}
            </span>
            <button
              onClick={() => {
                setRestTimer(null);
                setRestTimeLeft(0);
              }}
              className="ml-auto text-xs bg-blue-100 hover:bg-blue-200 px-2 py-1 rounded-md transition-colors"
            >
              Skip
            </button>
          </div>
        )}
      </div>

      {/* Sets Table Header */}
      <div className="grid grid-cols-5 gap-2 px-4 py-2 bg-gray-50 text-xs font-medium text-gray-500 uppercase tracking-wide">
        <div className="text-center">Set</div>
        <div className="text-center">Previous</div>
        <div className="text-center">kg</div>
        <div className="text-center">Reps</div>
        <div className="text-center">✓</div>
      </div>

      {/* Sets */}
      <div className="divide-y divide-gray-100">
        {sets.map((set, index) => (
          <div
            key={index}
            className={`grid grid-cols-5 gap-2 px-4 py-3 items-center transition-all ${
              set.completed
                ? "bg-green-50"
                : set.isWarmup
                ? "bg-amber-50"
                : "bg-white"
            }`}
          >
            {/* Set Number */}
            <div className="text-center">
              <span
                className={`font-bold text-lg ${
                  set.isWarmup
                    ? "text-amber-500"
                    : set.completed
                    ? "text-green-600"
                    : "text-gray-700"
                }`}
              >
                {set.isWarmup ? "W" : set.setNumber}
              </span>
            </div>

            {/* Previous */}
            <div className="text-center text-sm text-gray-400">
              {set.load > 0 && set.completed
                ? `${set.load}kg × ${set.reps}`
                : "--"}
            </div>

            {/* Load Input */}
            <div className="text-center">
              <input
                type="number"
                value={set.load || ""}
                onChange={(e) =>
                  handleSetChange(index, "load", Number(e.target.value))
                }
                className={`w-full text-center py-2 rounded-lg border-0 font-semibold text-lg ${
                  set.completed
                    ? "bg-green-100 text-green-700"
                    : "bg-gray-100 text-gray-700"
                } focus:ring-2 focus:ring-blue-500`}
                placeholder="0"
              />
            </div>

            {/* Reps Input */}
            <div className="text-center">
              <input
                type="number"
                value={set.reps || ""}
                onChange={(e) =>
                  handleSetChange(index, "reps", Number(e.target.value))
                }
                className={`w-full text-center py-2 rounded-lg border-0 font-semibold text-lg ${
                  set.completed
                    ? "bg-green-100 text-green-700"
                    : "bg-gray-100 text-gray-700"
                } focus:ring-2 focus:ring-blue-500`}
                placeholder="0"
              />
            </div>

            {/* Complete Checkbox */}
            <div className="text-center flex justify-center">
              <button
                onClick={() => handleToggleComplete(index)}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                  set.completed
                    ? "bg-green-500 text-white shadow-md"
                    : set.load > 0 && set.reps > 0
                    ? "bg-gray-200 hover:bg-green-200 text-gray-400 hover:text-green-600"
                    : "bg-gray-100 text-gray-300"
                }`}
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={3}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Set Button */}
      <button
        onClick={handleAddSet}
        className="w-full py-3 text-gray-500 hover:text-gray-700 hover:bg-gray-50 transition-colors flex items-center justify-center gap-2 border-t border-gray-100"
      >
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
        <span className="font-medium">Add Set</span>
      </button>

      {/* Substitutions & Tips */}
      <div className="px-4 py-3 bg-gray-50 border-t border-gray-100">
        <details className="group">
          <summary className="flex items-center justify-between cursor-pointer text-sm font-medium text-gray-600 hover:text-gray-800 list-none">
            <span>💡 Tips & Substitutions</span>
            <svg
              className="w-4 h-4 transition-transform group-open:rotate-180"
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
          </summary>
          <div className="mt-3 space-y-2">
            <p className="text-sm text-gray-600 bg-amber-50 p-3 rounded-lg">
              <span className="font-medium">Tip:</span> {exercise.notes}
            </p>
            <div className="text-sm text-gray-600 bg-blue-50 p-3 rounded-lg">
              <p>
                <span className="font-medium">Sub 1:</span>{" "}
                {exercise.substitutionOption1}
              </p>
              <p className="mt-1">
                <span className="font-medium">Sub 2:</span>{" "}
                {exercise.substitutionOption2}
              </p>
            </div>
            <div className="text-sm text-gray-500">
              <span>🔥 Warm-up: {exercise.warmupSets} sets</span>
              <span className="mx-2">•</span>
              <span>
                Target RIR: {exercise.targetRIR.set1}-{exercise.targetRIR.set2}
              </span>
            </div>
          </div>
        </details>
      </div>
    </div>
  );
};

export default ExerciseCard;
