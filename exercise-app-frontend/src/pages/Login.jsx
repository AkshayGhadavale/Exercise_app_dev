import axios from "axios";
import { GoogleLogin } from "@react-oauth/google";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import fitlogo from '../assets/circle-cropped.png';

const API = import.meta.env.VITE_API_URL;

const Login = () => {
  const navigate = useNavigate();

  // 🔐 Auto redirect if already logged in
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) navigate("/dashboard");
  }, [navigate]);

  const handleSuccess = async (credentialResponse) => {
    try {
      const res = await axios.post(`${API}/auth/google`, {
        token: credentialResponse.credential,
      });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      navigate("/dashboard");
    } catch {
      alert("Login failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-600 to-blue-600 px-4">
      <div className="bg-white rounded-3xl shadow-2xl p-6 w-full max-w-sm text-center">

        {/* 🔵 CIRCULAR LOGO */}
        <div className="w-20 h-20 mx-auto rounded-full bg-emerald-600 text-white 
                        flex items-center justify-center text-3xl font-extrabold shadow-lg">
         <img
                    src={fitlogo} // 👈 put your logo here
                    alt="FiTrack"
                    className="w-full h-full"
                  />
        </div>

        {/* APP NAME */}
        <h1 className="text-3xl font-extrabold text-emerald-600 mt-4">
          FitTrack
        </h1>

        <p className="text-gray-500 text-sm mt-1">
          Your personal fitness tracker
        </p>

        {/* APP DESCRIPTION */}
        <div className="mt-4 text-sm text-gray-600 space-y-2">
          <p>
            ✔ Customize your own workout
          </p>
          <p>
            ✔ Track daily exercise progress
          </p>
          <p>
            ✔ Build habits & stay consistent
          </p>
        </div>

        {/* 🌟 FEATURE HIGHLIGHT */}
        <div className="mt-5 bg-emerald-50 border border-emerald-200 
                        rounded-xl p-3 text-left">
          <h3 className="text-emerald-700 font-semibold text-sm">
            🚀 Push Your Limit
          </h3>
          <p className="text-xs text-gray-600 mt-1">
            Stay active every day and your exercise target
            automatically increases by <b>+1</b>.
            <br />
            Train smarter. Grow stronger.
          </p>
        </div>

        {/* GOOGLE LOGIN */}
        <div className="mt-6 flex justify-center">
          <GoogleLogin
            onSuccess={handleSuccess}
            onError={() => alert("Google Login Failed")}
          />
        </div>

        {/* FOOTER */}
        <p className="text-xs text-gray-400 mt-6">
          Sign in to start your fitness journey 💚
        </p>
      </div>
    </div>
  );
};

export default Login;
