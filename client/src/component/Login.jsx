import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Login = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [error, setError] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const res = await axios.post('http://localhost:5000/login', formData);

            if (res.data.success) {
                localStorage.setItem("userEmail",formData.email);
                alert(res.data.message);
                if (res.data.role === 'admin') {
                    navigate('/admin');
                } else {
                    navigate('/user');
                }
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Login failed');
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-200 via-purple-100 to-pink-100">
            {/* Navbar */}
            <nav className="bg-white/70 backdrop-blur-md p-4 shadow-md flex justify-between items-center animate-slide-down">
                <h1 className="text-xl font-bold text-blue-800">VaidCare</h1>
                <button
                    onClick={() => navigate('/')}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
                >
                    Back to Home
                </button>
            </nav>

            <div className="flex justify-center items-center py-16 animate-fade-in-up">
                <form
                    onSubmit={handleSubmit}
                    className="bg-white/80 backdrop-blur-md p-8 rounded-lg shadow-lg w-full max-w-md"
                >
                    <h2 className="text-2xl font-semibold text-blue-800 mb-6 text-center">Login</h2>

                    {error && <p className="text-red-600 mb-4 text-center">{error}</p>}

                    <div className="mb-4">
                        <label className="block mb-1 text-blue-800">Email</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            className="w-full p-3 border rounded"
                            placeholder="Enter your email"
                        />
                    </div>

                    <div className="mb-6">
                        <label className="block mb-1 text-blue-800">Password</label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            className="w-full p-3 border rounded"
                            placeholder="Enter your password"
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-blue-600 text-white px-6 py-3 rounded hover:bg-blue-700 transition"
                    >
                        Login
                    </button>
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

export default Login;
