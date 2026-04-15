import React from 'react';
import Navbar from './Navbar';
import { Outlet } from 'react-router-dom';

export default function MainLayout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50/50 flex flex-col font-sans">
      <Navbar />
      
      {/* Decorative top background */}
      <div className="absolute top-0 w-full h-64 bg-gradient-to-b from-primary-600/5 to-transparent z-[-1]"></div>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-500">
        {children || <Outlet />}
      </main>

      <footer className="mt-auto py-6 text-center text-sm text-gray-400 border-t border-gray-100 bg-white">
        &copy; {new Date().getFullYear()} AbsenVora. All rights reserved.
      </footer>
    </div>
  );
}
