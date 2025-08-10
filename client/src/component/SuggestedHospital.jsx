import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  FaHospitalAlt,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaEnvelope,
  FaSignOutAlt,
} from "react-icons/fa";

export default function SuggestedHospitals({ onLogout }) {
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [userName, setUserName] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchHospitals = async () => {
      try {
        const email = localStorage.getItem("userEmail");
        if (!email) {
            setError("User email not found in local storage.");
            setLoading(false);
            return;
        }
        
        // Fetch user name
      
        const userRes = await axios.get(`http://localhost:5000/api/user/${email}`);
       
        setUserName(userRes.data.name);

        // Fetch suggested hospitals
        const res = await axios.get(
          `http://localhost:5000/user/suggested-hospitals/${email}`
        );
        setHospitals(res.data);
      } catch (err) {
        setError("Failed to fetch hospitals.");
      } finally {
        setLoading(false);
      }
    };

    fetchHospitals();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <header className="bg-blue-600 text-white p-4 flex justify-between items-center">
        <h1
          className="text-xl font-bold cursor-pointer"
          onClick={() => navigate("/user")}
        >
          VaidCare
        </h1>
        <div className="flex items-center space-x-4">
          <span>Welcome, {userName || "Loading..."}</span>
          <button
            onClick={onLogout}
            className="flex items-center space-x-1 hover:text-red-300"
          >
            <FaSignOutAlt /> <span>Logout</span>
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 p-6 max-w-6xl mx-auto">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          <FaHospitalAlt className="text-blue-600" /> Suggested Hospitals
        </h2>

        {loading ? (
          <p className="text-center mt-10">Loading hospitals...</p>
        ) : error ? (
          <p className="text-center text-red-500 mt-10">{error}</p>
        ) : hospitals.length === 0 ? (
          <p className="text-gray-500">
            No hospitals found matching your disease.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {hospitals.map((hospital) => (
              <div
                key={hospital.id}
                className="bg-white shadow-md rounded-lg p-5 border hover:shadow-lg transition"
              >
                <h3 className="text-lg font-semibold text-blue-700">
                  {hospital.name}
                </h3>
                <p className="text-gray-600 mt-1 flex items-center gap-1">
                  <FaMapMarkerAlt className="text-red-500" /> {hospital.address}
                </p>
                <p className="text-gray-600 mt-1 flex items-center gap-1">
                  <FaPhoneAlt className="text-green-500" />{" "}
                  {hospital.tel_number}
                </p>
                <p className="text-gray-600 mt-1 flex items-center gap-1">
                  <FaEnvelope className="text-purple-500" /> {hospital.email}
                </p>
                <p className="text-sm text-gray-500 mt-2">
                  Speciality:{" "}
                  <span className="font-medium">{hospital.speciality}</span>
                </p>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gray-200 text-center p-4 text-gray-600">
        &copy; {new Date().getFullYear()} HealthConnect. All rights reserved.
      </footer>
    </div>
  );
}
