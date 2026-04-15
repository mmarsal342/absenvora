import React, { useState } from 'react';
import { useAuth } from '../Auth/AuthContext';
import { LogOut, Home, Users, FileText, Menu, X, BookOpenCheck } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import clsx from 'clsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      console.error(err);
    }
  };

  const navLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: Home },
    { name: 'Absensi Hari Ini', path: '/attendance', icon: Users },
    { name: 'Laporan', path: '/reports', icon: FileText },
  ];

  return (
    <>
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0 flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center transform -rotate-3">
                  <BookOpenCheck className="w-4 h-4 text-white transform rotate-3" />
                </div>
                <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600">
                  AbsenVora
                </span>
              </div>
              <div className="hidden sm:-my-px sm:ml-8 sm:flex sm:space-x-8 h-full">
                {navLinks.map((target) => (
                  <Link
                    key={target.path}
                    to={target.path}
                    className={clsx(
                      "inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors h-full",
                      location.pathname.includes(target.path)
                        ? "border-primary-500 text-gray-900"
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                    )}
                  >
                    <target.icon className="w-4 h-4 mr-2" />
                    {target.name}
                  </Link>
                ))}
              </div>
            </div>
            
            <div className="hidden sm:ml-6 sm:flex sm:items-center sm:gap-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold overflow-hidden shadow-inner">
                  {user?.photoURL ? (
                    <img src={user.photoURL} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    user?.email?.charAt(0).toUpperCase() || 'U'
                  )}
                </div>
                <span className="text-sm font-medium text-gray-700 max-w-[150px] truncate">
                  {user?.displayName || user?.email}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="btn-secondary px-3 py-1.5 text-sm gap-2"
                title="Keluar"
              >
                <LogOut className="w-4 h-4" />
                Keluar
              </button>
            </div>

            <div className="-mr-2 flex items-center sm:hidden">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500"
              >
                <span className="sr-only">Open main menu</span>
                {isMobileMenuOpen ? (
                  <X className="block h-6 w-6" aria-hidden="true" />
                ) : (
                  <Menu className="block h-6 w-6" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        <div className={clsx("sm:hidden shadow-lg border-b border-gray-200", isMobileMenuOpen ? "block" : "hidden")}>
          <div className="pt-2 pb-3 space-y-1">
            {navLinks.map((target) => (
              <Link
                key={target.path}
                to={target.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={clsx(
                  "block pl-3 pr-4 py-2 border-l-4 text-base font-medium",
                  location.pathname.includes(target.path)
                    ? "bg-primary-50 border-primary-500 text-primary-700"
                    : "border-transparent text-gray-600 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-800"
                )}
              >
                <div className="flex items-center gap-2">
                  <target.icon className="w-5 h-5" />
                  {target.name}
                </div>
              </Link>
            ))}
          </div>
          <div className="pt-4 pb-3 border-t border-gray-200 bg-gray-50 px-4">
             <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold overflow-hidden shadow-inner">
                  {user?.photoURL ? (
                    <img src={user.photoURL} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    user?.email?.charAt(0).toUpperCase() || 'U'
                  )}
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-gray-900 truncate">
                    {user?.displayName || 'Ustadzah'}
                  </span>
                  <span className="text-xs text-gray-500 truncate">
                    {user?.email}
                  </span>
                </div>
              </div>
            <div className="space-y-1">
              <button
                onClick={handleLogout}
                className="block w-full text-left px-4 py-2 text-base font-medium text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md transition-colors"
              >
                Log Out
              </button>
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}
