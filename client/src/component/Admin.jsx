import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { FaUserEdit, FaSearch, FaTimes, FaUser, FaHospitalAlt, FaComments, FaTachometerAlt, FaSignOutAlt } from 'react-icons/fa';
import { Navigate, useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const [patients, setPatients] = useState([]);
  const [filteredPatients, setFilteredPatients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null); // for modal
  const [selectedChatUser, setSelectedChatUser] = useState(null); // for chat
  const navigate = useNavigate()
  const [activeSection, setActiveSection] = useState('dashboard');
  const [hospitals, setHospitals] = useState([]);
  const [showHospitalModal, setShowHospitalModal] = useState(false);
  const [isEditingHospital, setIsEditingHospital] = useState(false);
  const [editHospitalId, setEditHospitalId] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
 const [chatUsers, setChatUsers] = useState([]);
  const [hospitalForm, setHospitalForm] = useState({
    name: '',
    speciality: '',
    address: '',
    tel: '',
    email: ''
  });

  //admin controls start here
  const [admin, setAdmin] = useState({ name: '', email: '', password: '' });

  useEffect(() => {
    axios.get('http://localhost:5000/admin/profile')
      .then(res => {
        setAdmin({
          name: res.data.name || '',
          email: res.data.email || '',
          password: ''
        });
      })
      .catch(err => console.error(err));
  }, []);


  const handleProfileUpdate = () => {
    axios.post('http://localhost:5000/admin/profile/update', admin)
      .then(() => alert('Profile updated successfully'))
      .catch(err => alert('Update failed'));
  };

  //end here


  //chat sectinon start here
 useEffect(() => {

  if (selectedChatUser) {
    const fetchMessages = async () => {
      try {
        const res = await fetch(
          `http://localhost:5000/chat/${selectedChatUser.email}`
        );
        const data = await res.json();
        setChatMessages(data);
      } catch (err) {
        console.error('Failed to fetch messages:', err);
      }
    };

    fetchMessages();
    const interval = setInterval(fetchMessages, 2000); // auto-refresh
    return () => clearInterval(interval);
  }
}, [selectedChatUser]);

  useEffect(() => {
  if (activeSection === 'chat') {
    fetch('http://localhost:5000/admin/chat-users')
      .then((res) => res.json())
      .then((data) => setChatUsers(data))
      .catch((err) => console.error('Failed to fetch chat users:', err));
  }
}, [activeSection]);



  const handleSendMessage = () => {
  if (!newMessage.trim() || !selectedChatUser) return;

  fetch('http://localhost:5000/chat/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sender_email: 'admin@vaidcare.com',
      receiver_email: selectedChatUser.email,
      message: newMessage
    })
  })
    .then((res) => res.json())
    .then(() => {
      setChatMessages((prev) => [
        ...prev,
        { sender_email: 'admin@vaidcare.com', message: newMessage }
      ]);
      setNewMessage('');
    })
    .catch((err) => console.error('Send error:', err));
};



  //end here


  useEffect(() => {
    fetchPatients();
  }, []);




  const fetchPatients = async () => {
    try {
      const res = await axios.get('http://localhost:5000/admin/patients');
      setPatients(res.data);
      setFilteredPatients(res.data);
    } catch (error) {
      console.error('Error fetching patients:', error);
    }
  };

  //hospital section  logic start here


  useEffect(() => {

    fetchHospitals();

  });

  const fetchHospitals = async () => {
    try {
      const res = await axios.get('http://localhost:5000/admin/hospitals');
      setHospitals(res.data);
    } catch (err) {
      console.error('Error fetching hospitals:', err);
    }
  };

  const handleAddHospital = async (e) => {
    e.preventDefault();
    try {
      if (isEditingHospital && editHospitalId) {
        // Update hospital
        await axios.put(`http://localhost:5000/admin/hospitals/${editHospitalId}`, hospitalForm);
        alert("Hospital Updated Successfully")
      } else {
        // Add new hospital
        await axios.post('http://localhost:5000/admin/hospitals', hospitalForm);
        alert("Hospital Added Successfully")
      }

      fetchHospitals();
      setHospitalForm({ name: '', speciality: '', address: '', tel: '', email: '' });
      setShowHospitalModal(false);
      setIsEditingHospital(false);
      setEditHospitalId(null);
    } catch (err) {
      console.error('Error saving hospital:', err);
    }
  };


  const handleDeleteHospital = async (id) => {
    if (!window.confirm("Are you sure you want to delete this hospital?")) return;
    try {
      await axios.delete(`http://localhost:5000/admin/hospitals/${id}`);
      alert("Hospital Deleted Successfully")
      fetchHospitals();
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  const openEditHospitalModal = (hospital) => {
    setHospitalForm({
      name: hospital.name,
      specialty: hospital.speciality,
      address: hospital.address,
      tel: hospital.tel_number,
      email: hospital.email
    });
    setEditHospitalId(hospital.id);
    setIsEditingHospital(true);
    setShowHospitalModal(true);
  };


  //hospital section  logic end here


  const handleSearch = (e) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);
    const filtered = patients.filter((p) =>
      p.name.toLowerCase().includes(term) ||
      p.email.toLowerCase().includes(term) ||
      p.mobile.includes(term)
    );
    setFilteredPatients(filtered);
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/admin/patients/${id}`);
      fetchPatients();
      setSelectedPatient(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    navigate('/');
  }

  return (
    <div className="flex flex-col min-h-screen  bg-gray-100">
      {/* Navbar */}
      <nav className="flex flex-col sm:flex-row justify-between items-center p-6 bg-blue-600 text-white backdrop-blur-md  shadow-md  animate-slide-down">
        <div className="text-2xl text-white font-extrabold mb-4 sm:mb-0">VaidCare</div>
        <div className="flex items-center space-x-3">
          <label className="font-medium text-white-800">Language:</label>
          <select className="border border-blue-300 rounded px-3 py-1 focus:outline-none focus:ring-blue-400 focus:ring-2 transition-all ease-in-out duration-200">
            <option>English</option>
            <option>Hindi</option>
            <option>French</option>
          </select>
        </div>
      </nav>

      <div className="flex flex-1">
        {/* Sidebar */}
        <aside className="w-64 bg-gray-100 shadow-md p-6 transition-all duration-300 ease-in-out">
          <div className="text-center mb-10">
            <div className="w-24 h-24 mx-auto rounded-full bg-gray-300 relative">
              <FaUserEdit className="absolute bottom-1 right-1 text-gray-600 cursor-pointer" />
            </div>
            <h2 className="text-xl font-semibold mt-4">{admin.name}</h2>
            <p className="text-gray-600 text-sm">{admin.email}</p>
          </div>
          <nav className="space-y-4">
            <div
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg cursor-pointer transition duration-200 hover:bg-blue-200 hover:text-blue-900 ${activeSection === 'dashboard' ? 'bg-blue-100 text-blue-800' : ''}`}
              onClick={() => setActiveSection('dashboard')}
            >
              <FaTachometerAlt /> <span>Dashboard</span>
            </div>
            <div
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg cursor-pointer transition duration-200 hover:bg-blue-200 hover:text-blue-900 ${activeSection === 'profile' ? 'bg-blue-100 text-blue-800' : ''}`}
              onClick={() => setActiveSection('profile')}
            >
              <FaUser /> <span>Profile</span>
            </div>
            <div
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg cursor-pointer transition duration-200 hover:bg-blue-200 hover:text-blue-900 ${activeSection === 'hospital' ? 'bg-blue-100 text-blue-800' : ''}`}
              onClick={() => setActiveSection('hospital')}
            >
              <FaHospitalAlt /> <span>Hospital</span>
            </div>
            <div
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg cursor-pointer transition duration-200 hover:bg-blue-200 hover:text-blue-900 ${activeSection === 'chat' ? 'bg-blue-100 text-blue-800' : ''}`}
              onClick={() => setActiveSection('chat')}
            >
              <FaComments /> <span>Chat</span>
            </div>
            <div
              className="flex items-center space-x-2 px-4 py-2 rounded-lg cursor-pointer transition duration-200 hover:bg-red-200 hover:text-red-800 mt-auto"
              onClick={handleLogout}
            >
              <FaSignOutAlt />
              <span>Logout</span>
            </div>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8 transition-all duration-300">
          {activeSection === 'profile' && (
            <section>
              <h2 className="text-2xl font-bold mb-6 text-blue-800">Profile</h2>

              <div className="bg-white shadow-md rounded-lg p-6 flex flex-col md:flex-row items-center gap-8 border border-blue-100">
                {/* Profile Picture */}
                <div className="text-center mb-10">
                  <div className="w-24 h-24 mx-auto rounded-full bg-gray-300 relative">
                    <FaUserEdit className="absolute bottom-1 right-1 text-gray-600 cursor-pointer" />
                  </div>
                  <h2 className="text-xl font-semibold mt-4">{admin.name}</h2>
                  <p className="text-gray-600 text-sm">{admin.email}</p>
                </div>

                {/* Form */}
                <div className="flex flex-col w-full gap-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-gray-600 font-medium mb-1">Name</label>
                      <input
                        type="text"
                        value={admin.name}
                        onChange={(e) => setAdmin({ ...admin, name: e.target.value })}
                        className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-300"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 font-medium mb-1">Email</label>
                      <input
                        type="email"
                        value={admin.email}
                        readOnly
                        className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-100 text-gray-600"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm text-gray-600 font-medium mb-1">Update Password</label>
                    <input
                      type="password"
                      placeholder="New Password"
                      value={admin.password}
                      onChange={(e) => setAdmin({ ...admin, password: e.target.value })}
                      className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-300"
                    />
                  </div>

                  <div className="mt-2">
                    <button
                      className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition duration-200"
                      onClick={handleProfileUpdate}
                    >
                      Update Profile
                    </button>
                  </div>
                </div>
              </div>
            </section>
          )}



          {activeSection === 'dashboard' && (
            <section>
              <h2 className="text-2xl font-bold mb-6 text-blue-800">Dashboard</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 gap-6 mb-10">
                <div className="bg-white rounded shadow p-6 border-l-4 border-blue-600 flex items-center space-x-4">
                  <FaUser className="text-3xl text-blue-600" />
                  <div>
                    <h3 className="text-lg font-semibold">Total Patients</h3>
                    <p className="text-3xl">{patients.length}</p>
                  </div>
                </div>
                <div className="bg-white rounded shadow p-6 border-l-4 border-green-600 flex items-center space-x-4">
                  <FaHospitalAlt className="text-3xl text-green-600" />
                  <div>
                    <h3 className="text-lg font-semibold">Total Hospitals</h3>
                    <p className="text-3xl">{hospitals.length}</p>
                  </div>
                </div>
              </div>

              <div className="relative mb-4">
                <FaSearch className="absolute top-3 left-3 text-gray-500" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={handleSearch}
                  placeholder="Search patients..."
                  className="pl-10 pr-4 py-2 w-full border rounded shadow-sm"
                />
              </div>

              <h3 className="text-xl font-semibold mb-4">Patient List</h3>
              <div className="space-y-4">
                {filteredPatients.map((p) => (
                  <div key={p.id} className="bg-white p-4 rounded shadow flex justify-between items-center">
                    <div>
                      <p><strong>{p.name}</strong></p>
                      <p>{p.email}</p>
                      <p>{p.mobile}</p>
                      <p>{p.diseaseName}</p>
                    </div>
                    <button
                      onClick={() => setSelectedPatient(p)}
                      className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                    >
                      View
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
          {activeSection === 'hospital' && (
            <section>
              <h2 className="text-2xl font-bold mb-6 text-blue-800">Add Hospital</h2>

              {/* Info Card */}
              <div className="bg-white shadow rounded-lg p-6 mb-8 border-l-4 border-blue-600">
                <h3 className="text-xl font-semibold mb-2 text-blue-700">Add Hospitals That Support Government Schemes</h3>
                <p className="text-gray-700">Hospitals registered under government healthcare schemes provide affordable or free care to eligible patients.</p>
                <p className="text-gray-700 mb-4">Help users by listing such hospitals with correct information.</p>
                <button
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                  onClick={() => setShowHospitalModal(true)}
                >
                  Add Hospital
                </button>
              </div>

              {/* Hospital List */}
              <h3 className="text-xl font-semibold mb-4">Hospital List</h3>
              <div className="space-y-4">
                {hospitals.length === 0 ? (
                  <p className="text-gray-600">No hospitals added yet.</p>
                ) : (
                  hospitals.map((h, idx) => (
                    <div key={idx} className="bg-white shadow p-4 rounded flex justify-between items-start border border-gray-100">
                      <div>
                        <p><strong>{h.name}</strong> - {h.speciality}</p>
                        <p>{h.address}</p>
                        <p>{h.tel_number}</p>
                        <p>{h.email}</p>
                      </div>
                      <div className="space-x-2">
                        <button
                          onClick={() => openEditHospitalModal(h)}
                          className="px-3 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => handleDeleteHospital(h.id)}
                          className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          )}

         {activeSection === 'chat' && (
  <section className="flex h-[calc(100vh-100px)]">
    {/* Sidebar with user list */}
    <div className="w-1/3 border-r pr-4 overflow-y-auto">
      <h2 className="text-2xl font-bold mb-4 text-blue-800">Messages</h2>
      <ul className="space-y-3">
        {chatUsers.map((user) => (
          <li
            key={user.email}
            onClick={() => setSelectedChatUser(user)}
            className={`p-4 bg-white rounded-lg shadow cursor-pointer hover:bg-blue-50 transition ${
              selectedChatUser?.email === user.email ? 'bg-blue-100' : ''
            }`}
          >
            <p className="font-semibold text-gray-800">{user.name}</p>
            <p className="text-sm text-gray-600">{user.email}</p>
            <p className="text-xs text-gray-500 mt-1 truncate">
              {user.lastMessage || 'No messages yet'}
            </p>
          </li>
        ))}
      </ul>
    </div>

    {/* Chat Window */}
    <div className="w-2/3 pl-6 flex flex-col h-full">
      {selectedChatUser ? (
        <>
          {/* Header */}
          <div className="pb-4 border-b mb-4">
            <h3 className="text-xl font-semibold text-gray-800">
              {selectedChatUser.name}
            </h3>
            <p className="text-sm text-gray-600">{selectedChatUser.email}</p>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto space-y-3 px-2">
            {chatMessages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${
                  msg.sender_email === 'admin@vaidcare.com'
                    ? 'justify-end'
                    : 'justify-start'
                }`}
              >
                <div
                  className={`${
                    msg.sender_email === 'admin@vaidcare.com'
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 text-gray-800'
                  } px-4 py-2 rounded-2xl max-w-xs`}
                >
                  {msg.message}
                </div>
              </div>
            ))}
          </div>

          {/* Message Input */}
          <div className="mt-4 flex items-center space-x-2 border-t pt-4">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type your message..."
              className="flex-1 border rounded-full px-4 py-2 shadow-sm focus:outline-none"
            />
            <button
              onClick={handleSendMessage}
              className="px-4 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700"
            >
              Send
            </button>
          </div>
        </>
      ) : (
        <div className="flex items-center justify-center flex-1 text-gray-500 text-lg">
          Select a user to view chat
        </div>
      )}
    </div>
  </section>
)}



        </main>
      </div>

      {activeSection === 'dashboard' && selectedPatient && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-lg w-full max-w-md shadow-lg relative animate-fade-in-up">
            <button
              className="absolute top-2 right-2 text-gray-600 hover:text-red-600"
              onClick={() => setSelectedPatient(null)}
            >
              <FaTimes size={18} />
            </button>
            <h3 className="text-xl font-bold mb-4">Patient Details</h3>
            {Object.entries(selectedPatient).map(([key, value]) => (
              <p key={key}><strong>{key}:</strong> {value}</p>
            ))}
            <div className="mt-4 flex justify-end space-x-2">
              <button
                className="px-4 py-2 bg-red-600 text-white rounded"
                onClick={() => handleDelete(selectedPatient.id)}
              >
                Delete
              </button>
              <button
                className="px-4 py-2 bg-gray-500 text-white rounded"
                onClick={() => setSelectedPatient(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Hospital Modal */}
      {showHospitalModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-lg w-full max-w-md shadow-lg relative animate-fade-in-up">
            <button
              className="absolute top-2 right-2 text-gray-600 hover:text-red-600"
              onClick={() => {
                setShowHospitalModal(false);
                setHospitalForm({ name: '', specialty: '', address: '', tel: '', email: '' });
                setIsEditingHospital(false);
                setEditHospitalId(null);
              }}
            >
              <FaTimes size={18} />
            </button>
            <h3 className="text-xl font-bold mb-4 text-blue-800">
              {isEditingHospital ? 'Edit Hospital' : 'Add Hospital'}
            </h3>
            <form onSubmit={handleAddHospital} className="space-y-4">
              {['name', 'specialty', 'address', 'tel', 'email'].map((field) => (
                <input
                  key={field}
                  type={field === 'email' ? 'email' : field === 'tel' ? 'tel' : 'text'}
                  placeholder={`Enter ${field}`}
                  className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring focus:border-blue-500"
                  value={hospitalForm[field]}
                  onChange={(e) =>
                    setHospitalForm({ ...hospitalForm, [field]: e.target.value })
                  }
                  required
                />
              ))}
              <div className="flex justify-end">

                <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                  {isEditingHospital ? 'Update' : 'Submit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}



      <style>{`
        .animate-fade-in-up {
          animation: fadeInUp 0.4s ease-out forwards;
        }
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
          @keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
.animate-fade-in-up {
  animation: fadeInUp 0.4s ease-out forwards;
}
  

      `}</style>
    </div>
  );
};

export default AdminDashboard;
