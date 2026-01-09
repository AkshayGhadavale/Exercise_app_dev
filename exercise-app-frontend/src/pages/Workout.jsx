import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API = import.meta.env.VITE_API_URL;

const Workout = () => {
  const navigate = useNavigate();

  const [workout, setWorkout] = useState([]);
  const [index, setIndex] = useState(0);

  const [mode, setMode] = useState("exercise");
  const [isRunning, setIsRunning] = useState(false);

  const [timeLeft, setTimeLeft] = useState(0);
  const [restLeft, setRestLeft] = useState(0);
  const [restTime, setRestTime] = useState(10);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const todayProgress = useRef([]);

  /* ---------------- LOAD DATA ---------------- */
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }

    loadWorkout();
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const res = await axios.get(`${API}/user/settings`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setRestTime(res.data.restTime || 10);
    } catch {}
  };

  // 🔧 FIXED: use workoutHistory instead of non-existing progress
  const loadWorkout = async () => {
    try {
      const res = await axios.get(`${API}/user/me`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });

      const today = new Date().toISOString().split("T")[0];

      const alreadyDone = res.data.workoutHistory?.some(
        (h) => h.date === today
      );

      if (alreadyDone) {
        alert("You already completed today’s workout 💪");
        navigate("/dashboard");
        return;
      }

      const valid = res.data.workout.filter((w) => w.exercise);
      if (valid.length === 0) {
        setError("No exercises added");
        return;
      }

      setWorkout(valid);

      if (valid[0].exercise.type === "time") {
        setTimeLeft(valid[0].targetTime || 0);
      }
    } catch {
      setError("Failed to load workout");
    } finally {
      setLoading(false);
    }
  };

  const current = workout[index];

  /* ---------------- EXERCISE TIMER ---------------- */
  useEffect(() => {
    if (mode !== "exercise") return;
    if (!isRunning) return;
    if (current?.exercise.type !== "time") return;

    if (timeLeft <= 0) {
      completeExercise();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((t) => Math.max(t - 1, 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning, timeLeft, mode]);

  /* ---------------- REST TIMER ---------------- */
  useEffect(() => {
    if (mode !== "rest") return;

    if (restLeft <= 0) {
      nextExercise();
      return;
    }

    const timer = setInterval(() => {
      setRestLeft((t) => t - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [restLeft, mode]);

  /* ---------------- ACTIONS ---------------- */
  const startExercise = () => setIsRunning(true);
  const pauseExercise = () => setIsRunning(false);

  const completeExercise = () => {
    setIsRunning(false);

    todayProgress.current.push({
      exercise: current.exercise._id,
      completed: true,
    });

    if (index < workout.length - 1) {
      setMode("rest");
      setRestLeft(restTime);
    } else {
      finishWorkout();
    }
  };

  const skipRest = () => nextExercise();

  const nextExercise = () => {
    setMode("exercise");
    setIsRunning(false);

    const nextIndex = index + 1;
    setIndex(nextIndex);

    const next = workout[nextIndex];
    if (next.exercise.type === "time") {
      setTimeLeft(next.targetTime || 0);
    } else {
      setTimeLeft(0);
    }
  };

  // 🔧 FIXED: handle already-completed case safely
  const finishWorkout = async () => {
    try {
      await axios.post(
        `${API}/user/save-workout`,
        { exercises: todayProgress.current },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      alert("Workout Completed 🎉");
      navigate("/dashboard");
    } catch (err) {
      if (
        err.response?.data?.message ===
        "Workout already saved today"
      ) {
        alert("You already completed today’s workout ✅");
        navigate("/dashboard");
      } else {
        alert("Failed to save workout");
      }
    }
  };

  /* ---------------- STATES ---------------- */
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading workout...
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <p className="text-red-500">{error}</p>
        <button
          onClick={() => navigate("/dashboard")}
          className="mt-4 bg-gray-800 text-white px-4 py-2 rounded"
        >
          Back
        </button>
      </div>
    );
  }

  /* ---------------- UI ---------------- */
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* HEADER */}
      <div className="bg-white p-4 shadow flex items-center gap-3">
        <button onClick={() => navigate("/dashboard")}>←</button>
        <h2 className="font-bold">
          {index + 1}/{workout.length}
        </h2>
      </div>

      {/* BODY */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        {mode === "rest" ? (
          <>
            <h1 className="text-3xl font-bold mb-2">Rest ⏸</h1>
            <div className="text-6xl font-bold">{restLeft}s</div>
            <button
              onClick={skipRest}
              className="mt-6 bg-gray-800 text-white px-6 py-2 rounded"
            >
              Skip Rest ⏭
            </button>
          </>
        ) : (
          <>
            <h2 className="text-xl font-bold mb-2">
              {current.exercise.name}
            </h2>

            <img
              src={`${API}${current.exercise.gifUrl}`}
              className="max-h-60 my-4 rounded"
            />

            {current.exercise.type === "count" ? (
              <p className="text-3xl font-bold">
                🎯 {current.targetCount} reps
              </p>
            ) : (
              <p className="text-5xl font-bold">{timeLeft}s</p>
            )}
          </>
        )}
      </div>

      {/* ACTION BAR */}
      {mode === "exercise" && (
        <div className="bg-white p-4 border-t space-y-2">
          {current.exercise.type === "time" && (
            <button
              onClick={isRunning ? pauseExercise : startExercise}
              className="w-full bg-blue-600 text-white py-3 rounded"
            >
              {isRunning ? "Pause ⏸" : "Start ▶️"}
            </button>
          )}

          <button
            onClick={completeExercise}
            className="w-full bg-green-600 text-white py-3 rounded"
          >
            Completed ✅
          </button>
        </div>
      )}
    </div>
  );
};

export default Workout;
