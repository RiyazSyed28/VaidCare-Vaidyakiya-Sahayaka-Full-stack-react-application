import { useEffect, useState, } from "react";
import { useNavigate } from "react-router-dom";
import { FaHospitalAlt, FaComments, FaFileMedical, FaSignOutAlt } from "react-icons/fa";

export default function UserHome({ userId, onLogout }) {
  const [user, setUser] = useState(null);
  const navigate = useNavigate()

  useEffect(() => {
    const email = localStorage.getItem("userEmail"); // Save this in login success
    if (email) {
      fetch(`http://localhost:5000/api/user/${email}`)
        .then(res => res.json())
        .then(data => setUser(data))
        .catch(err => console.error("Error fetching user:", err));
    }
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <header className="bg-blue-600 text-white p-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">VaidCare</h1>
        <div className="flex items-center space-x-4">
          <span>Welcome, {user?.name || "Loading..."}</span>
          <button
            onClick={() => navigate("/")}
            className="flex items-center space-x-1 hover:text-red-300"
          >
            <FaSignOutAlt /> <span>Logout</span>
          </button>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 p-6 max-w-6xl mx-auto">
        {/* Banner */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-2xl font-semibold text-gray-800">
            Hello {user?.name || "User"} 👋
          </h2>
          <p className="text-gray-600 mt-2">
            Your health is our priority. Access hospitals, view your records, and connect with the admin anytime.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div
            onClick={() => navigate("/suggested-hospitals")}
            className="bg-white p-6 rounded-lg shadow cursor-pointer hover:bg-blue-50 text-center"
          >
            <FaHospitalAlt className="text-blue-600 text-4xl mx-auto mb-3" />
            <h3 className="font-semibold text-gray-800">Suggested Hospitals</h3>
          </div>

          <div
            onClick={() => navigate("view-records")}

            className="bg-white p-6 rounded-lg shadow cursor-pointer hover:bg-blue-50 text-center"
          >
            <FaFileMedical className="text-green-600 text-4xl mx-auto mb-3" />
            <h3 className="font-semibold text-gray-800">View Records</h3>
          </div>

          <div
           onClick={() => navigate("chat")}

            className="bg-white p-6 rounded-lg shadow cursor-pointer hover:bg-blue-50 text-center"
          >
            <FaComments className="text-purple-600 text-4xl mx-auto mb-3" />
            <h3 className="font-semibold text-gray-800">Chat with Admin</h3>
          </div>
        </div>

        {/* Recent Notifications */}
        <div className="mt-8 bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Updates</h3>
          <ul className="space-y-3 text-gray-600">
            <li>✔ Your health records were updated recently.</li>
            <li>✔ New PMJAY hospitals added in your city.</li>
            <li>✔ Scheme eligibility check feature updated.</li>
          </ul>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-200 text-center p-4 text-gray-600">
        &copy; {new Date().getFullYear()} HealthConnect. All rights reserved.
      </footer>
    </div>
  );
}
