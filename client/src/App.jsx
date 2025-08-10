import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Home from './component/Home';
import Register from './component/Register';
import Login from './component/Login';
import AdminDashboard from './component/Admin';
import UserHome from './component/User';
import SuggestedHospitals from './component/SuggestedHospital';
import ViewRecords from './component/ViewRecords';
import ChatWithAdmin from './component/UserChat';

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/user" element={<UserHome />} />
       <Route path="/suggested-hospitals" element={<SuggestedHospitals />} />
       <Route path="/user/view-records" element={<ViewRecords  />} />
       <Route path="/user/chat" element={<ChatWithAdmin  />} />


    </Routes>
  );
};

export default App;
