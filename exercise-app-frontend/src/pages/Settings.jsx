import axios from "axios";
import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL;

const Settings = () => {
  const [autoIncrement, setAutoIncrement] = useState(false);
  const [incrementBy, setIncrementBy] = useState(1);
  const [restTime, setRestTime] = useState(10); // ✅ NEW

  useEffect(() => {
    axios
      .get(`${API}/user/settings`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      })
      .then((res) => {
        setAutoIncrement(res.data.autoIncrement);
        setIncrementBy(res.data.incrementBy);
        setRestTime(res.data.restTime || 10);
      });
  }, []);

  const saveSettings = async () => {
    await axios.put(
      `${API}/user/settings`,
      { autoIncrement, incrementBy, restTime },
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );
    alert("Settings saved ✅");
  };

  return (
    <div className="p-6 max-w-md mx-auto">
      <h2 className="text-xl font-bold mb-4">Settings</h2>

      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={autoIncrement}
          onChange={(e) => setAutoIncrement(e.target.checked)}
        />
        Enable Auto Increment
      </label>

      <input
        type="number"
        className="border p-2 w-full mt-2"
        value={incrementBy}
        disabled={!autoIncrement}
        onChange={(e) => setIncrementBy(Number(e.target.value))}
        placeholder="Increment By"
      />

      <hr className="my-4" />

      <label className="block font-semibold mb-1">
        Rest Time (seconds)
      </label>
      <input
        type="number"
        className="border p-2 w-full"
        value={restTime}
        onChange={(e) => setRestTime(Number(e.target.value))}
      />

      <button
        onClick={saveSettings}
        className="w-full mt-6 bg-green-600 text-white py-2 rounded"
      >
        Save Settings
      </button>
    </div>
  );
};

export default Settings;
