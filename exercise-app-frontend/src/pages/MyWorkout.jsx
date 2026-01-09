import axios from "axios";
import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL;

const MyWorkout = () => {
  const [workout, setWorkout] = useState([]);

  useEffect(() => {
    axios
      .get(`${API}/user/me`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      })
      .then((res) => setWorkout(res.data.workout));
  }, []);

  const completeExercise = async (id) => {
    const res = await axios.post(
      `${API}/user/complete/${id}`,
      {},
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );

    alert(`New count: ${res.data.count}`);
  };

  return (
    <div>
      <h2>My Workout</h2>

      {workout.map((w) => (
        <div key={w.exercise._id}>
          <h3>{w.exercise.name}</h3>
          <p>Count: {w.count}</p>
          <button onClick={() => completeExercise(w.exercise._id)}>
            Complete
          </button>
        </div>
      ))}
    </div>
  );
};

export default MyWorkout;
