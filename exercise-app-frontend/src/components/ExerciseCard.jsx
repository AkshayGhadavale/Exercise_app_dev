import { useEffect, useState } from "react";
import axios from "axios";

const API = import.meta.env.VITE_API_URL;

const ExerciseCard = ({ exercise, count, onComplete }) => {
  const [timeLeft, setTimeLeft] = useState(exercise.defaultTime || 0);

  // ⏱ Timer logic
  useEffect(() => {
    if (exercise.type !== "time") return;

    if (timeLeft === 0) {
      onComplete();
      return;
    }

    const timer = setTimeout(() => {
      setTimeLeft((t) => t - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [timeLeft, exercise.type]);

  return (
    <div style={{ textAlign: "center" }}>
      <h2>{exercise.name}</h2>
      <img src={`${API}${exercise.gifUrl}`} width="200" />
      <p>{exercise.description}</p>

    {ex.type === "count" && (
  <input
    type="number"
    placeholder="Target count"
    value={targetCount}
    onChange={(e) => setTargetCount(e.target.value)}
  />
)}

{ex.type === "time" && (
  <input
    type="number"
    placeholder="Time (seconds)"
    value={targetTime}
    onChange={(e) => setTargetTime(e.target.value)}
  />
)}
    </div>
  );
};

export default ExerciseCard;
