import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="min-h-screen  bg-gray-100 flex flex-col">
      {/* Navbar */}
      <nav className="bg-blue-600 text-white backdrop-blur-md p-4 shadow-md flex justify-between items-center animate-slide-down">
        <div className="text-xl font-bold mb-4 sm:mb-0">VaidCare</div>
        <div className="space-x-4">
          <Link
            to="/register"
            className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition duration-300"
          >
            Register
          </Link>
          <Link
            to="/login"
            className="px-5 py-2 bg-white border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-100 transition duration-300"
          >
            Login
          </Link>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-grow flex items-center justify-center text-center px-6 py-6">
        <div className="max-w-3xl animate-fade-in-up">
          <h1 className="text-4xl md:text-6xl font-extrabold text-gray-800 mb-6 leading-tight">
            Find the Right Care, Affordably
          </h1>
          <p className="text-lg md:text-xl text-gray-700 leading-relaxed">
            VaidCare helps you discover hospitals that treat your condition under government healthcare schemes — quickly, easily, and at no or minimal cost.
          </p>
        </div>
      </main>
        <div className=" animate-fade-in-up flex-grow flex flex-col items-center justify-center text-center px-6 py-6 ">
          <h2 className='text-xl md:text-5xl font-extrabold text-gray-800 mb-6 leading-tight'>Tutorial for how to use the application</h2>
          <iframe width="560" height="315" src="https://www.youtube.com/embed/Q5LM985yUmQ?si=3HL2vI4N26Qj5cdT" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
        </div>

      {/* Animation keyframes */}
      <style>{`
        @keyframes fade-in-up {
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
          animation: fade-in-up 1.2s ease-out;
        }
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

export default Home;
