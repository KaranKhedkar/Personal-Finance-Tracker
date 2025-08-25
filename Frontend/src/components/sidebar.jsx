import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

const HomeIcon = ({ size = 20, className = "" }) => (
  <svg className={className} width={size} height={size} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
  </svg>
);

const CreditCardIcon = ({ size = 20, className = "" }) => (
  <svg className={className} width={size} height={size} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
  </svg>
);

const DollarSignIcon = ({ size = 20, className = "" }) => (
  <svg className={className} width={size} height={size} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
  </svg>
);

const FileTextIcon = ({ size = 20, className = "" }) => (
  <svg className={className} width={size} height={size} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>
);

const SettingsIcon = ({ size = 20, className = "" }) => (
  <svg className={className} width={size} height={size} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const UserIcon = ({ size = 20, className = "" }) => (
  <svg className={className} width={size} height={size} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
);

const XIcon = ({ size = 24, className = "" }) => (
  <svg className={className} width={size} height={size} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const Sidebar = ({ 
  isOpen, 
  onClose, 
  menuItems = [
    { id: 'home', label:'Home', icon: HomeIcon, path: '/'},
    { id: 'dashboard', label: 'Dashboard', icon: HomeIcon, path: '/dashboard' },
    { id: 'transactions', label: 'Transactions', icon: CreditCardIcon, path: '/transactions' },
    { id: 'budgets', label: 'Budgets', icon: DollarSignIcon, path: '/budgets' },
    { id: 'documents', label: 'Documents', icon: FileTextIcon, path: '/documents' },
    { id: 'profile', label: 'Profile', icon: UserIcon, path: '/profile' }
  ],
  appName = 'FinTrack'
}) => {
  const location = useLocation();
  const [user, setUser] = useState({
    name: 'User',
    status: 'Member',
    avatar: null
  });

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        const response = await fetch("http://localhost:5000/api/auth/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.ok) {
          const userData = await response.json();
          setUser({
            name: `${userData.firstName} ${userData.lastName}`,
            status: 'Member',
            avatar: null,
            firstName: userData.firstName
          });
        }
      } catch (error) {
        console.error('Error fetching user profile:', error);
      }
    };

    fetchUserProfile();
  }, []);

  const isActiveRoute = (path) => {
    return location.pathname === path;
  };

  const userInitial = user.firstName ? user.firstName.charAt(0).toUpperCase() : user.name.charAt(0).toUpperCase();

  return (
    <>

      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <div className={`
        fixed lg:static inset-y-0 left-0 z-50 w-64 bg-blue-900 transform transition-transform duration-300 ease-in-out lg:translate-x-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>

        <div className="flex items-center justify-between h-16 px-6 border-b border-blue-800">
          <Link to="/dashboard" className="text-2xl font-black text-white hover:text-cyan-400 transition-colors duration-200">
            {appName.split('').map((char, index) => (
              <span key={index} className={index === 3 ? 'text-cyan-400' : ''}>
                {char}
              </span>
            ))}
          </Link>
          <button
            onClick={onClose}
            className="lg:hidden text-white hover:text-cyan-400 transition-colors duration-200"
          >
            <XIcon size={24} />
          </button>
        </div>


        <nav className="mt-6 px-3">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = isActiveRoute(item.path);
            
            return (
              <Link
                key={item.id}
                to={item.path}
                onClick={onClose} 
                className={`
                  w-full flex items-center px-4 py-3 mb-2 rounded-xl text-sm font-medium transition-all duration-200 group text-left
                  ${isActive 
                    ? 'bg-blue-700 text-white shadow-lg' 
                    : 'text-blue-200 hover:bg-blue-800 hover:text-white'
                  }
                `}
              >
                <IconComponent 
                  size={20} 
                  className={`mr-3 transition-colors duration-200 ${
                    isActive ? 'text-cyan-400' : 'group-hover:text-cyan-400'
                  }`} 
                />
                {item.label}
              </Link>
            );
          })}
        </nav>

  
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-blue-800">
          <Link to="/profile" className="flex items-center hover:bg-blue-800 rounded-lg p-2 transition-colors duration-200">
            <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-full flex items-center justify-center">
              {user.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full" />
              ) : (
                <span className="text-white font-semibold text-sm">{userInitial}</span>
              )}
            </div>
            <div className="ml-3">
              <p className="text-white text-sm font-medium">{user.name}</p>
              <p className="text-blue-300 text-xs">{user.status}</p>
            </div>
          </Link>
        </div>
      </div>
    </>
  );
};

export default Sidebar;