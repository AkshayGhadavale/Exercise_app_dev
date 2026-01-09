import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  Trophy,
  CalendarDays,
  Activity,
  Target,
  Zap,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";

const API = import.meta.env.VITE_API_URL;

const Progress = () => {
  const [history, setHistory] = useState([]);
  const [selectedDay, setSelectedDay] = useState(null);
  const [currentDate, setCurrentDate] = useState(new Date());

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const monthName = currentDate.toLocaleString("default", { month: "long" });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      console.warn("No auth token found, proceeding without auth");
    }

    axios
      .get(`${API}/user/progress`, {
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
        },
      })
      .then((res) => setHistory(res.data || []))
      .catch((err) => {
        console.error("Failed to fetch progress:", err);
        setHistory([]);
      });
  }, []);

  // History map with completed count
  const historyMap = {};
  history.forEach((h) => {
    const completedCount = h.exercises?.filter((e) => e.completed).length || 0;
    historyMap[h.date] = { ...h, completedCount };
  });

  // Calendar helpers
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startDay = new Date(year, month, 1).getDay();

  const formatDate = (day) =>
    `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

  const prevMonth = () => {
    setSelectedDay(null);
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setSelectedDay(null);
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Stats Logic
  const completedDates = (history || [])
    .filter((h) => h.exercises?.some((e) => e.completed))
    .map((h) => new Date(h.date))
    .sort((a, b) => b - a);

  // Current streak
  let currentStreak = 0;
  let checkDate = new Date(today);
  for (let d of completedDates) {
    if (d.getTime() === checkDate.getTime()) {
      currentStreak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else if (d < checkDate) {
      break;
    }
  }

  // Best streak
  let bestStreak = 0;
  let tempStreak = 0;
  let prev = null;
  [...completedDates].reverse().forEach((d) => {
    if (!prev) {
      tempStreak = 1;
    } else {
      const diffDays = (prev - d) / (1000 * 60 * 60 * 24);
      tempStreak = diffDays === 1 ? tempStreak + 1 : 1;
    }
    bestStreak = Math.max(bestStreak, tempStreak);
    prev = d;
  });

  // Counts
  const now = new Date();
  const weeklyCount = (history || []).filter((h) => {
    const d = new Date(h.date);
    return h.exercises?.some((e) => e.completed) && now - d <= 7 * 24 * 60 * 60 * 1000;
  }).length;

  const monthlyCount = (history || []).filter((h) => {
    const d = new Date(h.date);
    return (
      h.exercises?.some((e) => e.completed) &&
      d.getMonth() === now.getMonth() &&
      d.getFullYear() === now.getFullYear()
    );
  }).length;

  const totalWorkouts = completedDates.length;

  const currentMonthDays = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const completedThisMonth = (history || []).filter((h) => {
    const d = new Date(h.date);
    return (
      h.exercises?.some((e) => e.completed) &&
      d.getMonth() === now.getMonth() &&
      d.getFullYear() === now.getFullYear()
    );
  }).length;

  const completionPercentage = currentMonthDays
    ? Math.round((completedThisMonth / currentMonthDays) * 100)
    : 0;

  // Confetti on today's completed workout
  useEffect(() => {
    if (
      selectedDay &&
      selectedDay.date === formatDate(today.getDate()) &&
      selectedDay.completedCount > 0
    ) {
      confetti({
        particleCount: 80,
        spread: 100,
        origin: { y: 0.8 },
      });
    }
  }, [selectedDay]);

  const getIntensity = (count) => {
    if (count === 0) return "bg-gray-200";
    if (count <= 2) return "bg-green-300";
    if (count <= 4) return "bg-green-500";
    if (count <= 6) return "bg-green-600";
    return "bg-green-700";
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 pb-20">
      <div className="max-w-md mx-auto px-4 pt-8">
        {/* Header */}
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl font-extrabold text-center text-gray-900 mb-10"
        >
          Your Progress 🔥
        </motion.h1>

        {/* Horizontal Scroll Stats */}
        <div className="overflow-x-auto pb-4 -mx-4 px-4 scrollbar-hide">
          <div className="flex gap-4 min-w-max">
            <MobileStat
              icon={<Flame className="w-6 h-6" />}
              color="orange"
              title="Streak"
              value={`${currentStreak} days`}
              active={currentStreak > 0}
            />
            <MobileStat
              icon={<Trophy className="w-6 h-6" />}
              color="yellow"
              title="Best"
              value={`${bestStreak} days`}
            />
            <MobileStat
              icon={<Zap className="w-6 h-6" />}
              color="emerald"
              title="Total"
              value={totalWorkouts}
            />
            <MobileStat
              icon={<Activity className="w-6 h-6" />}
              color="blue"
              title="Week"
              value={weeklyCount}
            />
            <MobileStat
              icon={<CalendarDays className="w-6 h-6" />}
              color="purple"
              title="Month"
              value={monthlyCount}
            />
            <MobileStat
              icon={<Target className="w-6 h-6" />}
              color="pink"
              title="Completion"
              value={`${completionPercentage}%`}
            />
          </div>
        </div>

        {/* Calendar Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-xl p-6 mt-8"
        >
          <div className="sticky top-0 bg-white -mx-6 -mt-6 px-6 pt-6 pb-4 rounded-t-3xl border-b border-gray-100 z-10">
            <div className="flex items-center justify-between">
              <button
                onClick={prevMonth}
                className="p-3 rounded-full hover:bg-gray-100 active:scale-95 transition"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <h2 className="text-2xl font-bold text-gray-900">
                {monthName} {year}
              </h2>
              <button
                onClick={nextMonth}
                className="p-3 rounded-full hover:bg-gray-100 active:scale-95 transition"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 mt-6 text-center">
            {["S", "M", "T", "W", "T", "F", "S"].map((d) => (
              <div key={d} className="text-xs font-semibold text-gray-500 py-2">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-3 mt-3">
            {Array.from({ length: startDay }).map((_, i) => (
              <div key={`empty-${i}`} />
            ))}

            {Array.from({ length: daysInMonth }, (_, i) => {
              const day = i + 1;
              const dateStr = formatDate(day);
              const entry = historyMap[dateStr];
              const completedCount = entry?.completedCount || 0;
              const isToday = new Date(dateStr).getTime() === today.getTime();

              return (
                <motion.button
                  whileTap={{ scale: entry ? 0.95 : 1 }}
                  onClick={() => entry && setSelectedDay(entry)}
                  key={day}
                  className={`
                    relative aspect-square rounded-2xl text-lg font-bold flex items-center justify-center
                    transition-all shadow-sm
                    ${entry ? `${getIntensity(completedCount)} text-white` : "bg-gray-100 text-gray-400"}
                    ${isToday ? "ring-4 ring-blue-400 ring-offset-2" : ""}
                  `}
                >
                  {day}
                  {entry && completedCount > 0 && (
                    <span className="absolute -top-1 -right-1 text-xs bg-white/90 px-1.5 py-0.5 rounded-full">
                      {completedCount}
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>

          <div className="flex justify-center gap-4 mt-6 text-xs text-gray-600">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-gray-100 rounded" />
              <span>No workout</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-700 rounded" />
              <span>Intense</span>
            </div>
          </div>
        </motion.div>

        {/* Empty State */}
        {!selectedDay && (
          <div className="mt-12 text-center py-12 bg-white rounded-3xl shadow-xl">
            <p className="text-lg text-gray-500 px-8">
              👆 Tap a colored day to view your workout details
            </p>
          </div>
        )}

        {/* Bottom Sheet Details */}
        <AnimatePresence>
          {selectedDay && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.5 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedDay(null)}
                className="fixed inset-0 bg-black z-40"
              />

              <motion.div
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ type: "spring", damping: 25 }}
                className="fixed inset-x-0 bottom-0 bg-white rounded-t-3xl shadow-2xl p-6 max-h-[80vh] overflow-y-auto z-50"
              >
                <div className="w-12 h-1.5 bg-gray-300 rounded-full mx-auto mb-4" />

                <h3 className="text-2xl font-bold text-center mb-6">
                  {new Date(selectedDay.date).toLocaleDateString(undefined, {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </h3>

                <div className="space-y-3">
                  {selectedDay.exercises?.map((ex, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl"
                    >
                      <span className="font-medium text-gray-800">
                        {ex.exercise?.name || "Unknown Exercise"}
                      </span>
                      <span className={`text-2xl ${ex.completed ? "text-emerald-600" : "text-red-500"}`}>
                        {ex.completed ? "✅" : "❌"}
                      </span>
                    </motion.div>
                  ))}
                </div>

                <div className="mt-6 text-center bg-gray-100 rounded-2xl py-4">
                  <p className="text-lg font-semibold">
                    {selectedDay.completedCount} / {selectedDay.exercises?.length || 0} completed
                  </p>
                </div>

                <button
                  onClick={() => setSelectedDay(null)}
                  className="mt-6 w-full py-4 bg-gray-200 rounded-2xl font-semibold text-gray-700 active:bg-gray-300 transition"
                >
                  Close
                </button>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

// Fixed MobileStat Component
const MobileStat = ({ icon, color, title, value, active = false }) => {
  const colors = {
    orange: "bg-orange-100 text-orange-600",
    yellow: "bg-yellow-100 text-yellow-600",
    emerald: "bg-emerald-100 text-emerald-600",
    blue: "bg-blue-100 text-blue-600",
    purple: "bg-purple-100 text-purple-600",
    pink: "bg-pink-100 text-pink-600",
  };

  return (
    <motion.div
      whileTap={{ scale: 0.95 }}
      className={`bg-white rounded-2xl shadow-lg px-5 py-4 flex flex-col items-center min-w-[100px] ${
        active ? "ring-2 ring-orange-400" : ""
      }`}
    >
      <div className={`p-3 rounded-xl ${colors[color]} mb-2`}>
        {icon}
      </div>
      <p className="text-xs text-gray-600">{title}</p>
      <p className="text-xl font-bold text-gray-900 mt-1">{value}</p>
    </motion.div>
  );
};

export default Progress;