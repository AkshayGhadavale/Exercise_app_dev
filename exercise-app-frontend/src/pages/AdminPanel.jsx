import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const API = import.meta.env.VITE_API_URL;

const AdminPanel = () => {
  const navigate = useNavigate();

  /* =======================
     EXERCISE STATES
  ======================= */
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState("count");
  const [defaultTime, setDefaultTime] = useState(30);
  const [gif, setGif] = useState(null);
  const [preview, setPreview] = useState(null);

  const [exercises, setExercises] = useState([]);
  const [editId, setEditId] = useState(null);

  /* =======================
     USER STATES
  ======================= */
  const [users, setUsers] = useState([]);
  const [editingUser, setEditingUser] = useState(null);

  /* =======================
     AUTH PROTECTION
  ======================= */
  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (!token) {
      navigate("/admin-login");
    } else {
      fetchExercises();
      fetchUsers();
    }
  }, [navigate]);

  /* =======================
     EXERCISES
  ======================= */
  const fetchExercises = async () => {
    const res = await axios.get(`${API}/exercises`);
    setExercises(res.data);
  };

const addExercise = async () => {
  if (!name) return alert("Exercise name required");

  const formData = new FormData();
  formData.append("name", name);
  formData.append("description", description || "");
  formData.append("type", type);

  // Always send defaultTime (backend decides if needed)
  formData.append("defaultTime", defaultTime || 0);

  // Only send GIF if user selected a new one
  if (gif) {
    formData.append("gif", gif);
  }

  try {
    if (editId) {
      await axios.put(
        `${API}/exercises/${editId}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
          },
        }
      );
      alert("Exercise updated successfully");
    } else {
      if (!gif) return alert("GIF required for new exercise");

      await axios.post(`${API}/exercises`, formData, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
        },
      });
      alert("Exercise added successfully");
    }

    resetForm();
    fetchExercises();
  } catch (err) {
    alert(err.response?.data?.message || "Error saving exercise");
  }
};


const startEdit = (ex) => {
  setEditId(ex._id);
  setName(ex.name || "");
  setDescription(ex.description || "");
  setType(ex.type || "count");
  setDefaultTime(ex.defaultTime || 30);
  setPreview(`${API}${ex.gifUrl}`);
  setGif(null); // important
};

  const resetForm = () => {
    setEditId(null);
    setName("");
    setDescription("");
    setType("count");
    setDefaultTime(30);
    setGif(null);
    setPreview(null);
  };

  const deleteExercise = async (id) => {
    if (!window.confirm("Delete exercise?")) return;

    await axios.delete(`${API}/exercises/${id}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
      },
    });

    fetchExercises();
  };

  /* =======================
     USERS
  ======================= */
  const fetchUsers = async () => {
    const res = await axios.get(`${API}/admin/users`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
      },
    });
    setUsers(res.data);
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Delete user?")) return;

    await axios.delete(`${API}/admin/users/${id}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
      },
    });

    fetchUsers();
  };

  const updateUser = async () => {
    await axios.put(
      `${API}/admin/users/${editingUser._id}`,
      {
        autoIncrement: editingUser.settings.autoIncrement,
        incrementBy: editingUser.settings.incrementBy,
      },
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
        },
      }
    );

    setEditingUser(null);
    fetchUsers();
  };

  /* =======================
     LOGOUT
  ======================= */
  const logout = () => {
    localStorage.removeItem("adminToken");
    navigate("/admin-login");
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-10">
          <h1 className="text-4xl font-bold text-gray-800">Admin Panel</h1>
          <button
            onClick={logout}
            className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
          >
            Logout
          </button>
        </div>

        {/* Add/Edit Exercise Form */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">
            {editId ? "Edit Exercise" : "Add New Exercise"}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Exercise Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="Exercise name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="count">Count Based</option>
                <option value="time">Time Based</option>
              </select>
            </div>
          </div>

          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              placeholder="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows="4"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {type === "time" && (
            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Default Time (seconds)
              </label>
              <input
                type="number"
                value={defaultTime}
                onChange={(e) => setDefaultTime(Number(e.target.value))}
                className="w-full max-w-xs px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}

          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Exercise GIF {editId ? "(optional on edit)" : <span className="text-red-500">*</span>}
            </label>
            <input
              type="file"
              accept="image/gif"
              onChange={(e) => {
                const file = e.target.files[0];
                setGif(file);
                setPreview(file ? URL.createObjectURL(file) : null);
              }}
              className="block w-full text-sm text-gray-600 file:mr-4 file:py-3 file:px-6 file:rounded-lg file:border-0 file:bg-blue-600 file:text-white hover:file:bg-blue-700"
            />
          </div>

          {preview && (
            <div className="mt-6">
              <p className="text-sm font-medium text-gray-700 mb-2">Preview:</p>
              <img src={preview} alt="GIF Preview" className="w-32 h-32 object-cover rounded-lg border" />
            </div>
          )}

          <div className="mt-8 flex gap-4">
            <button
              onClick={addExercise}
              className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
            >
              {editId ? "Update Exercise" : "Add Exercise"}
            </button>
            {editId && (
              <button
                onClick={resetForm}
                className="px-8 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition"
              >
                Cancel
              </button>
            )}
          </div>
        </div>

        {/* Exercises List */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">Exercises</h2>

          <div className="overflow-x-auto">
            <table className="w-full table-auto border-collapse">
              <thead>
                <tr className="bg-gray-100 text-left text-sm font-medium text-gray-700">
                  <th className="px-6 py-4">GIF</th>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4">Description</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {exercises.map((ex) => (
                  <tr key={ex._id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4">
                      <img
                        src={`${API}${ex.gifUrl}`}
                        alt={ex.name}
                        className="w-20 h-20 object-cover rounded-lg"
                      />
                    </td>
                    <td className="px-6 py-4 font-medium">{ex.name}</td>
                    <td className="px-6 py-4 capitalize">{ex.type}</td>
                    <td className="px-6 py-4 text-gray-600">{ex.description || "-"}</td>
                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => startEdit(ex)}
                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition mr-2"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteExercise(ex._id)}
                        className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Users Section */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">Users</h2>

          <div className="overflow-x-auto">
            <table className="w-full table-auto border-collapse">
              <thead>
                <tr className="bg-gray-100 text-left text-sm font-medium text-gray-700">
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Workouts</th>
                  <th className="px-6 py-4">Auto Increment</th>
                  <th className="px-6 py-4">Increment By</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4 font-medium">{u.name}</td>
                    <td className="px-6 py-4 text-gray-600">{u.email}</td>
                    <td className="px-6 py-4">{u.workout?.length || 0}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${u.settings.autoIncrement ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}`}>
                        {u.settings.autoIncrement ? "Yes" : "No"}
                      </span>
                    </td>
                    <td className="px-6 py-4">{u.settings.incrementBy}</td>
                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => setEditingUser(u)}
                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition mr-2"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteUser(u._id)}
                        className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Edit User Modal */}
        {editingUser && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl shadow-2xl p-8 max-w-md w-full mx-4">
              <h3 className="text-2xl font-semibold text-gray-800 mb-6">
                Edit User: {editingUser.name}
              </h3>

              <div className="mb-6">
                <label className="flex items-center space-x-3 text-lg">
                  <input
                    type="checkbox"
                    checked={editingUser.settings.autoIncrement}
                    onChange={(e) =>
                      setEditingUser({
                        ...editingUser,
                        settings: {
                          ...editingUser.settings,
                          autoIncrement: e.target.checked,
                        },
                      })
                    }
                    className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                  />
                  <span>Enable Auto Increment</span>
                </label>
              </div>

              <div className="mb-8">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Increment By
                </label>
                <input
                  type="number"
                  value={editingUser.settings.incrementBy}
                  onChange={(e) =>
                    setEditingUser({
                      ...editingUser,
                      settings: {
                        ...editingUser.settings,
                        incrementBy: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex justify-end gap-4">
                <button
                  onClick={updateUser}
                  className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  Save
                </button>
                <button
                  onClick={() => setEditingUser(null)}
                  className="px-8 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;