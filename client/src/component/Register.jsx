import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    mobile: '',
    alternateMobile: '',
    age: '',
    gender: '',
    guardianName: '',
    guardianRelation: '',
    guardianContact: '',
    diseaseName: '',
    diseaseDetails: '',
    documents: null,
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  const validateForm = () => {
    const {
      name, email, password, mobile, alternateMobile, age, gender,
      guardianName, guardianRelation, guardianContact,
      diseaseName, diseaseDetails
    } = formData;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^[0-9]{10}$/;

    if (!name.trim()) return 'Name is required';
    if (!emailRegex.test(email)) return 'Invalid email format';
    if (password.length < 6) return 'Password must be at least 6 characters';
    if (!phoneRegex.test(mobile)) return 'Mobile number must be 10 digits';
    if (alternateMobile && !phoneRegex.test(alternateMobile)) return 'Alternate number must be 10 digits';
    if (!age || isNaN(age) || age <= 0) return 'Age must be a valid positive number';
    if (!gender) return 'Gender is required';

    if (!guardianName.trim()) return 'Guardian name is required';
    if (!guardianRelation.trim()) return 'Relation with guardian is required';
    if (!phoneRegex.test(guardianContact)) return 'Guardian contact must be 10 digits';

    if (!diseaseName.trim()) return 'Disease name is required';
    

    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const error = validateForm();
    if (error) {
      alert(error);
      return;
    }

    const data = new FormData();
    for (const key in formData) {
      data.append(key, formData[key]);
    }

    try {
      const res = await axios.post('http://localhost:5000/register', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      alert(res.data.message || 'Registration successful!');
      navigate('/');
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.error || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-blue-600 text-white backdrop-blur-md p-4 shadow-md flex justify-between items-center animate-slide-down">
        <h1 className="text-xl font-bold text-white-800">VaidCare</h1>
        <button onClick={() => navigate('/')} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition">
          Back to Home
        </button>
      </nav>

      <div className="max-w-4xl mx-auto p-8 animate-fade-in-up">
        <h1 className="text-3xl font-bold text-blue-800 mb-6 text-center">Register for VaidCare</h1>

        <form onSubmit={handleSubmit} className="space-y-6 bg-white/70 backdrop-blur-md p-8 rounded-lg shadow-lg" noValidate>
          {/* Personal Details */}
          <section>
            <h2 className="text-xl font-semibold text-blue-700 mb-4">Personal Details</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {['name', 'email', 'password', 'mobile', 'alternateMobile', 'age'].map((field, i) => (
                <div key={i}>
                  <label className="block mb-1 text-blue-800 capitalize">{field.replace(/([A-Z])/g, ' $1')}</label>
                  <input
                    type="text"
                    name={field}
                    value={formData[field]}
                    onChange={handleChange}
                    className="p-3 border rounded w-full"
                  />
                </div>
              ))}
              <div>
                <label className="block mb-1 text-blue-800">Gender</label>
                <select name="gender" value={formData.gender} onChange={handleChange} className="p-3 border rounded w-full">
                  <option value="">Select Gender</option>
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </div>
            </div>
          </section>

          {/* Guardian Details */}
          <section>
            <h2 className="text-xl font-semibold text-blue-700 mb-4">Guardian Details</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block mb-1 text-blue-800">Guardian Name</label>
                <input type="text" name="guardianName" value={formData.guardianName} onChange={handleChange} className="p-3 border rounded w-full" />
              </div>
              <div>
                <label className="block mb-1 text-blue-800">Relation with Patient</label>
                <input type="text" name="guardianRelation" value={formData.guardianRelation} onChange={handleChange} className="p-3 border rounded w-full" />
              </div>
              <div>
                <label className="block mb-1 text-blue-800">Guardian Contact</label>
                <input type="text" name="guardianContact" value={formData.guardianContact} onChange={handleChange} className="p-3 border rounded w-full" />
              </div>
            </div>
          </section>

          {/* Disease Details */}
          <section>
            <h2 className="text-xl font-semibold text-blue-700 mb-4">Disease Details</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block mb-1 text-blue-800">Disease Name</label>
                <input type="text" name="diseaseName" value={formData.diseaseName} onChange={handleChange} className="p-3 border rounded w-full" />
              </div>
              <div>
                <label className="block mb-1 text-blue-800">Disease Details</label>
                <textarea name="diseaseDetails" value={formData.diseaseDetails} onChange={handleChange} rows="4" className="p-3 border rounded w-full" />
              </div>
              <div className="md:col-span-2">
                <label className="block mb-1 text-blue-800">Upload Documents</label>
                <input type="file" name="documents" onChange={handleChange} className="p-3 border rounded w-1/3" />
              </div>
            </div>
          </section>

          <div className="text-center">
            <button type="submit" className="bg-blue-600 text-white px-6 py-3 rounded hover:bg-blue-700 transition">Register</button>
          </div>
        </form>
      </div>

      {/* Animations */}
      <style>{`
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slide-down {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up { animation: fade-in-up 1s ease-out; }
        .animate-slide-down { animation: slide-down 1s ease-out; }
      `}</style>
    </div>
  );
};

export default Register;
