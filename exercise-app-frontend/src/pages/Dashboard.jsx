import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import fitlogo from "../assets/circle-cropped.png";
import axios from "axios";
import {
  DragDropContext,
  Droppable,
  Draggable,
} from "@hello-pangea/dnd";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const API = import.meta.env.VITE_API_URL;
const COLORS = ["#22c55e", "#ef4444"];

const Dashboard = () => {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  

  const [exercises, setExercises] = useState([]);
  const [myWorkout, setMyWorkout] = useState([]);
  const [myExerciseIds, setMyExerciseIds] = useState([]);

  const [search, setSearch] = useState("");
  const [progressData, setProgressData] = useState([]);
  const [autoIncrement, setAutoIncrement] = useState(false);

  const [progressView, setProgressView] = useState("weekly"); // weekly | monthly


  /* 🔐 AUTH */
  useEffect(() => {
    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (!token || !storedUser) {
      navigate("/");
      return;
    }

    setUser(JSON.parse(storedUser));
    fetchExercises("");
    fetchMyWorkout();
    fetchProgressByView();
    fetchSettings();
  }, []);

  /* 📡 API */
  const fetchExercises = async (q = "") => {
    const res = await axios.get(`${API}/exercises?search=${q}`);
    setExercises(res.data);
  };

  const fetchMyWorkout = async () => {
    const res = await axios.get(`${API}/user/me`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });

    const valid = res.data.workout.filter((w) => w.exercise);
    setMyWorkout(valid);
    setMyExerciseIds(valid.map((w) => w.exercise._id));
  };

  const fetchSettings = async () => {
    const res = await axios.get(`${API}/user/settings`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });
    setAutoIncrement(res.data.autoIncrement);
  };

  const fetchProgress = async () => {
    const res = await axios.get(`${API}/user/progress`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });

    const completed = res.data.reduce(
      (s, d) => s + d.exercises.filter((e) => e.completed).length,
      0
    );
    const missed = res.data.reduce(
      (s, d) => s + d.exercises.filter((e) => !e.completed).length,
      0
    );

    setProgressData([
      { name: "Completed", value: completed },
      { name: "Missed", value: missed },
    ]);
  };

  /* ➕ ADD */
  const addToWorkout = async (ex) => {
    await axios.post(
      `${API}/user/add-exercise`,
      { exerciseId: ex._id },
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );
    fetchMyWorkout();
  };

  /* ❌ REMOVE */
  const removeFromWorkout = async (id) => {
    const updated = myWorkout.filter((w) => w.exercise._id !== id);

    await axios.put(
      `${API}/user/workout`,
      { workout: updated },
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );

    setMyWorkout(updated);
    setMyExerciseIds(updated.map((w) => w.exercise._id));
  };

const updateCount = async (index, delta) => {
  const updated = [...myWorkout];
  const item = updated[index];

  if (item.exercise.type === "count") {
    item.targetCount = Math.max(
      0,
      (item.targetCount || 0) + delta
    );
  } else {
    item.targetTime = Math.max(
      0,
      (item.targetTime || 0) + delta
    );
  }

  setMyWorkout(updated);

  try {
    await syncWorkoutToBackend(updated);
  } catch (err) {
    console.error("Failed to sync workout", err);
  }
};


const updateManualValue = (index, value) => {
  setMyWorkout((prev) =>
    prev.map((item, i) => {
      if (i !== index) return item;

      if (item.exercise.type === "count") {
        return {
          ...item,
          targetCount: value < 0 ? 0 : value
        };
      } else {
        return {
          ...item,
          targetTime: value < 0 ? 0 : value
        };
      }
    })
  );
};

const syncWorkoutToBackend = async (updatedWorkout) => {
  const payload = updatedWorkout.map((w) => ({
    exercise: w.exercise._id, // ✅ ONLY ID
    targetCount: w.targetCount || 0,
    targetTime: w.targetTime || 0,
  }));

  await axios.put(
    `${API}/user/workout`,
    { workout: payload },
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    }
  );
};

const updateManualValueLocal = (index, value) => {
  const updated = [...myWorkout];
  const item = updated[index];

  const safeValue = Math.max(0, Number(value) || 0);

  if (item.exercise.type === "count") {
    item.targetCount = safeValue;
  } else {
    item.targetTime = safeValue;
  }

  setMyWorkout(updated);
};
const saveWorkoutToBackend = async () => {
  const payload = myWorkout.map((w) => ({
    exercise: w.exercise._id,
    targetCount: w.targetCount || 0,
    targetTime: w.targetTime || 0,
  }));

  try {
    await axios.put(
      `${API}/user/workout`,
      { workout: payload },
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );
  } catch (err) {
    console.error("Failed to save workout", err);
  }
};


  /* 🔁 DRAG */
  const onDragEnd = async (result) => {
    if (!result.destination) return;

    const items = Array.from(myWorkout);
    const [moved] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, moved);

    setMyWorkout(items);

    await axios.put(
      `${API}/user/workout`,
      { workout: items },
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );
  };

  useEffect(() => {
  fetchProgress(progressView);
}, [progressView]);

  const logout = () => {
    localStorage.clear();
    navigate("/");
  };

  const fetchProgressByView = async (view = progressView) => {
  const res = await axios.get(`${API}/user/progress`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });

  const now = new Date();

  const filtered = res.data.filter((day) => {
    const d = new Date(day.date);

    if (view === "weekly") {
      const diff = (now - d) / (1000 * 60 * 60 * 24);
      return diff <= 7;
    }

    if (view === "monthly") {
      return (
        d.getMonth() === now.getMonth() &&
        d.getFullYear() === now.getFullYear()
      );
    }

    return true;
  });

  let completed = 0;
  let missed = 0;

  filtered.forEach((day) => {
    day.exercises.forEach((ex) => {
      ex.completed ? completed++ : missed++;
    });
  });

  setProgressData([
    { name: "Completed", value: completed },
    { name: "Missed", value: missed },
  ]);
};


  return (
    <div className="min-h-screen bg-gray-100 p-3 pb-24">

      {/* HEADER */}
      <div className="bg-white rounded-xl shadow p-3 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <img src={fitlogo} className="w-10 h-10 object-contain" />
          <div>
            <h2 className="text-sm font-bold text-emerald-600">
              FiTrack
            </h2>
            <p className="text-xs text-gray-500">
              Hi, {user?.name}
            </p>
          </div>
        </div>

        <button onClick={() => setMenuOpen(!menuOpen)} className="text-2xl">
          ☰
        </button>
      </div>

      {menuOpen && (
        <div className="bg-white p-3 rounded-xl shadow mt-2 space-y-2">
          <button
            onClick={() => navigate("/settings")}
            className="w-full bg-gray-800 text-white py-2 rounded-lg"
          >
            ⚙ Settings
          </button>
          <button
            onClick={logout}
            className="w-full bg-red-500 text-white py-2 rounded-lg"
          >
            Logout
          </button>
        </div>
      )}

      {autoIncrement && (
        <div className="mt-3 bg-emerald-100 text-emerald-700 text-sm font-semibold p-2 rounded-xl text-center">
          🚀 Push Your Limit ON
        </div>
      )}

      <button
        onClick={() => navigate("/progress")}
        className="w-full mt-4 bg-emerald-600 text-white py-3 rounded-xl font-semibold"
      >
        📊 View Progress
      </button>

      {/* 🔍 SEARCH */}
      <input
        className="w-full mt-4 p-3 rounded-xl border"
        placeholder="Search exercises..."
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          fetchExercises(e.target.value);
        }}
      />

    {/* 🏋 AVAILABLE EXERCISES */}
<h3 className="text-sm font-semibold mt-6 mb-2">
  Exercises
</h3>

<div className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory scrollbar-hide">
  {exercises.map((ex) => (
    <div
      key={ex._id}
      className="bg-white rounded-xl shadow p-2 min-w-[48%] snap-start"
    >
      <img
        src={`${API}${ex.gifUrl}`}
        alt={ex.name}
        className="w-full h-24 object-cover rounded"
      />

      <p className="text-xs font-semibold mt-1 truncate">
        {ex.name}
      </p>

      <button
        disabled={myExerciseIds.includes(ex._id)}
        onClick={() => addToWorkout(ex)}
        className={`w-full mt-1 text-xs py-1 rounded ${
          myExerciseIds.includes(ex._id)
            ? "bg-gray-300 text-gray-600"
            : "bg-emerald-600 text-white"
        }`}
      >
        {myExerciseIds.includes(ex._id) ? "Added" : "Add"}
      </button>
    </div>
  ))}
</div>


      {/* MY WORKOUT */}
      <h3 className="text-sm font-semibold mt-6 mb-2">
        My Workout
      </h3>
<DragDropContext onDragEnd={onDragEnd}>
  <Droppable droppableId="workout">
    {(provided) => (
      <div
        ref={provided.innerRef}
        {...provided.droppableProps}
        className="space-y-4"
      >
        {myWorkout.map((w, i) => (
          <Draggable
            key={w.exercise._id}
            draggableId={w.exercise._id}
            index={i}
          >
            {(provided) => (
              <div
                ref={provided.innerRef}
                {...provided.draggableProps}
                className="flex items-center justify-between px-4 py-3 rounded-2xl
                           bg-white/10 backdrop-blur-md shadow-lg
                           border border-white/20"
              >
                {/* LEFT */}
                <div className="flex items-center gap-4">
                  {/* Drag handle */}
                  <div
                    {...provided.dragHandleProps}
                    className="cursor-grab text-white/40 select-none"
                    title="Drag"
                  >
                    ☰
                  </div>

                  {/* IMAGE (same as available exercises) */}
                  <img
                    src={`${API}${w.exercise.gifUrl}`}
                    alt={w.exercise.name}
                    className="w-12 h-12 rounded-full object-cover
                               border border-white/20"
                  />

                  {/* DETAILS */}
                  <div>
                    <p className="text-black font-medium text-sm">
                      {w.exercise.name}
                    </p>

                    <div className="flex items-center gap-2 mt-1">
                      {/* VALUE */}
                      <div className="px-3 py-1 rounded-lg bg-black/40 text-white text-sm flex items-center">
                        <input
  type="number"
  min="0"
  value={
    w.exercise.type === "count"
      ? w.targetCount
      : w.targetTime
  }
  onChange={(e) =>
    updateManualValueLocal(i, e.target.value)
  }
  onBlur={saveWorkoutToBackend}
  className="w-14 bg-transparent outline-none text-center"
/>
                        <span className="ml-1 text-xs text-white/60">
                          {w.exercise.type === "count"
                            ? "reps"
                            : "sec"}
                        </span>
                      </div>

                      {/* PLUS BUTTON */}
                      <button
                        onClick={() => updateCount(i, 1)}
                        className="w-7 h-7 rounded-full bg-blue-500
                                   text-white flex items-center justify-center
                                   hover:bg-blue-600"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                {/* REMOVE */}
                <button
                  onClick={() =>
                    removeFromWorkout(w.exercise._id)
                  }
                  className="text-red-400 hover:text-red-500 text-lg"
                  title="Remove"
                >
                  🗑
                </button>
              </div>
            )}
          </Draggable>
        ))}

        {provided.placeholder}
      </div>
    )}
  </Droppable>
</DragDropContext>



      {myWorkout.length > 0 && (
        <button
          onClick={() => navigate("/workout")}
          className="w-full mt-4 bg-green-600 text-white py-3 rounded-xl font-semibold"
        >
          ▶ Start Workout
        </button>
      )}

   <h3 className="text-sm font-semibold mb-2 text-center">
            Workout Progress
          </h3>
<div className="flex justify-center gap-3 mb-3">
  <button
    onClick={() => setProgressView("weekly")}
    className={`px-4 py-1 rounded-full text-sm font-semibold ${
      progressView === "weekly"
        ? "bg-emerald-600 text-white"
        : "bg-gray-200 text-gray-600"
    }`}
  >
    Weekly
  </button>

  <button
    onClick={() => setProgressView("monthly")}
    className={`px-4 py-1 rounded-full text-sm font-semibold ${
      progressView === "monthly"
        ? "bg-indigo-600 text-white"
        : "bg-gray-200 text-gray-600"
    }`}
  >
    Monthly
  </button>
</div>



      {progressData.length > 0 && (
        <div className="bg-white mt-6 p-4 rounded-xl shadow">
       

          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
  <Pie
    data={progressData}
    dataKey="value"
    innerRadius={60}
    outerRadius={90}
  >
    {progressData.map((_, i) => (
      <Cell key={i} fill={COLORS[i]} />
    ))}
  </Pie>
  <Tooltip />
</PieChart>

          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
