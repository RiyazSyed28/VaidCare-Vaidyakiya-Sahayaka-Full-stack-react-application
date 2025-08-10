import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { FaFileMedical, FaHospitalAlt } from "react-icons/fa";

export default function ViewRecords({ onLogout }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRecords = async () => {
      try {
        const email = localStorage.getItem("userEmail");
        const res = await axios.get(`http://localhost:5000/user/records/${email}`);
        setRecords(res.data);
      } catch (err) {
        setError("Failed to fetch records");
      } finally {
        setLoading(false);
      }
    };
    fetchRecords();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-blue-600 text-white p-4 flex justify-between">
        <h1 className="cursor-pointer text-2xl font-bold" onClick={() => navigate("/user")}>VaidCare</h1>
        <button  onClick={() => navigate("/")}
            className="flex items-center space-x-1 hover:text-red-300">Logout</button>
      </header>

      {/* Main */}
      <main className="p-6 max-w-4xl mx-auto">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <FaFileMedical /> Your Medical Records
        </h2>

        {loading ? (
          <p>Loading...</p>
        ) : error ? (
          <p className="text-red-500">{error}</p>
        ) : records.length === 0 ? (
          <p>No records found.</p>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {records.map((rec) => (
              <div key={rec.id} className="bg-white p-4 shadow rounded">
                <h3 className="font-semibold text-blue-600">{rec.disease_name}</h3>
                <p>{rec.disease_details}</p>
                {rec.hospital_name && (
                  <p className="text-sm text-gray-600 flex items-center gap-1 mt-2">
                    <FaHospitalAlt className="text-green-500" />
                    Suggested Hospital: {rec.hospital_name} ({rec.speciality})
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
