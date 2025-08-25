import React, { useState, useEffect } from 'react';
import Layout from "../components/layout"; 

const EditIcon = ({ size = 20, className = "" }) => (
  <svg className={className} width={size} height={size} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
  </svg>
);

const LockIcon = ({ size = 20, className = "" }) => (
  <svg className={className} width={size} height={size} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
  </svg>
);

const UserIcon = ({ size = 48, className = "" }) => (
  <svg className={className} width={size} height={size} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
  </svg>
);

const CameraIcon = ({ size = 20, className = "" }) => (
  <svg className={className} width={size} height={size} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
      d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/>
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
      d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"/>
  </svg>
);

const WarningIcon = ({ size = 24, className = "" }) => (
  <svg className={className} width={size} height={size} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z"/>
  </svg>
);

const ProfilePage = () => {
  const [editingProfile, setEditingProfile] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showImageUpload, setShowImageUpload] = useState(false);
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);

  const [userProfile, setUserProfile] = useState({
    name: '',
    email: '',
    phone: '',
    joinDate: '',
    membershipType: 'Premium Member',
    avatar: null,
    bio: '',
    location: '',
    timezone: ''
  });

  const accountStats = {
    totalTransactions: 1247,
    activeBudgets: 6,
    documentsUploaded: 23,
    accountAge: '1 year 7 months'
  };

  const [profileSettings, setProfileSettings] = useState({
    emailNotifications: true,
    smsNotifications: false,
    budgetAlerts: true,
    weeklyReports: true,
    twoFactorAuth: false,
    publicProfile: false
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  useEffect(() => {
    async function fetchProfile() {
      const token = localStorage.getItem('token');   
      if (!token) {
        return;
      }     
      try {  
        const res = await fetch('/api/profile', {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (!res.ok) {
          const errorText = await res.text();
          throw new Error(`HTTP ${res.status}: ${errorText}`);
        }
        
        const data = await res.json();         
        const profileData = {
          name: data.firstName + ' ' + data.lastName,
          email: data.email,
          phone: data.mobile,
          joinDate: new Date(data.createdAt).toISOString().slice(0, 10),
          membershipType: 'Premium Member',
          avatar: data.avatar || null,
          bio: data.bio || '',
          location: data.location || '',
          timezone: data.timezone || ''
        };
        
        setUserProfile(profileData);
        
      } catch (error) {
        console.error('[FRONTEND] fetchProfile error:', error);
        console.error('[FRONTEND] Error message:', error.message);
        alert('Failed to load profile: ' + error.message);
      }
    }
    fetchProfile();
  }, []);

  async function handleSave() {
    const token = localStorage.getItem('token');
    const [firstName, ...lastArr] = userProfile.name.trim().split(' ');
    const lastName = lastArr.join(' ') || '';
    const payload = {
      firstName,
      lastName,
      email: userProfile.email,
      mobile: userProfile.phone
    };
    
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      
      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Failed to update profile: HTTP ${res.status}`);
      }
      
      const data = await res.json();
      
      const updatedProfile = {
        ...userProfile,
        name: data.firstName + ' ' + data.lastName,
        email: data.email,
        phone: data.mobile
      };
      
      setUserProfile(updatedProfile);
      setEditingProfile(false);
      alert('Profile updated!');
      
    } catch (e) {
      alert('Failed to update profile: ' + e.message);
    }
  }

  async function handleDeleteAccount() {
    const token = localStorage.getItem('token');
    
    try {
      const res = await fetch('/api/profile', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Delete failed: HTTP ${res.status}`);
      }
      
      alert('Account deleted.');
      localStorage.removeItem('token');
      window.location.href = '/';
      
    } catch (error) {
      alert('Failed to delete account: ' + error.message);
    }
  }

  async function handleChangePassword() {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }
    
    const token = localStorage.getItem('token');
    
    try {
      const res = await fetch('/api/profile/password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(passwordForm)
      });
      
      if (!res.ok) {
        const data = await res.json();
        alert(data.message || 'Password change failed');
        return;
      }
      
      const data = await res.json();
      
      alert('Password changed!');
      setShowPasswordModal(false);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      
    } catch (error) {
      alert('Error changing password: ' + error.message);
    }
  }

  const headerContent = (
    <div className="flex items-center space-x-4">
      {/* <button
        onClick={() => {
          if (editingProfile) handleSave();
          else setEditingProfile(true);
        }}
        className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition-colors duration-200"
      >
        <EditIcon size={18} />
        <span>{editingProfile ? 'Save Changes' : 'Edit Profile'}</span>
      </button>
      <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full"></div> */}
    </div>
  );

  return (
    <Layout pageTitle="Profile Settings" headerContent={headerContent}>
      <div className="px-6 py-6">
        <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-cyan-600 rounded-3xl p-8 mb-8 text-white">
          <div className="flex flex-col lg:flex-row items-center lg:items-start space-y-6 lg:space-y-0 lg:space-x-8">
            <div className="relative">
              <div className="w-32 h-32 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center border-4 border-white/30">
                {userProfile.avatar ? (
                  <img
                    src={userProfile.avatar}
                    alt={userProfile.name}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <UserIcon className="text-white" size={48} />
                )}
              </div>
              <button
                onClick={() => {
                  setShowImageUpload(true);
                }}
                className="absolute bottom-2 right-2 w-10 h-10 bg-blue-600 hover:bg-blue-700 rounded-full flex items-center justify-center shadow-lg transition-colors duration-200"
              >
                <CameraIcon className="text-white" size={20} />
              </button>
            </div>

            <div className="flex-1 text-center lg:text-left">
              <h2 className="text-3xl font-black mb-2">{userProfile.name}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>Email : {userProfile.email}</div>
                <div>Contact No : {userProfile.phone}</div>
                <div>Joined : {userProfile.joinDate}</div>
                <div>Account Verified</div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-800">Personal Information</h3>
                <button
                  onClick={() => {
                    if (editingProfile) handleSave();
                    else setEditingProfile(true);
                  }}
                  className="text-blue-600 hover:text-blue-700 transition-colors duration-200"
                >
                  <EditIcon size={20} />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name
                  </label>
                  {editingProfile ? (
                    <input
                      type="text"
                      value={userProfile.name}
                      onChange={e => {
                        setUserProfile({...userProfile, name: e.target.value});
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  ) : (
                    <p className="text-gray-800 font-semibold">{userProfile.name}</p>
                  )}
                </div>
  
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  {editingProfile ? (
                    <input
                      type="email"
                      value={userProfile.email}
                      onChange={e => {
                        setUserProfile({...userProfile, email: e.target.value});
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  ) : (
                    <p className="text-gray-800 font-semibold">{userProfile.email}</p>
                  )}
                </div>
     
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number
                  </label>
                  {editingProfile ? (
                    <input
                      type="tel"
                      value={userProfile.phone}
                      onChange={e => {
                        setUserProfile({...userProfile, phone: e.target.value});
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  ) : (
                    <p className="text-gray-800 font-semibold">{userProfile.phone}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h3 className="text-xl font-bold text-gray-800 mb-6">Security & Privacy</h3>
              <div className="space-y-6">
                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-xl">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                      <LockIcon className="text-red-600" size={20} />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-800">Change Password</h4>
                      <p className="text-sm text-gray-600">Update your account password</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setShowPasswordModal(true);
                    }}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-semibold transition-colors duration-200"
                  >
                    Change
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-8">
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h3 className="text-xl font-bold text-gray-800 mb-6">Account Actions</h3>
              <div className="space-y-4">
                <button
                  className="w-full flex items-center justify-between p-4 border border-red-200 rounded-xl hover:bg-red-50 transition-colors duration-200 text-red-600"
                  onClick={() => {
                    setShowDeleteConfirmation(true);
                  }}
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                      <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1-1H8a1 1 0 00-1 1v3M4 7h16"/>
                      </svg>
                    </div>
                    <div className="text-left">
                      <p className="font-semibold">Delete Account</p>
                      <p className="text-sm">Permanently remove your account</p>
                    </div>
                  </div>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Custom Delete Confirmation Modal */}
      {showDeleteConfirmation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-auto">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                <WarningIcon className="text-red-600" size={24} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">Delete Account</h3>
                <p className="text-sm text-gray-600">This action cannot be undone</p>
              </div>
            </div>
            
            <div className="mb-6">
              <p className="text-gray-700 mb-4">
                Are you sure you want to permanently delete your account? This will:
              </p>
              <ul className="text-sm text-gray-600 space-y-1 mb-4">
                <li>• Remove all your personal data</li>
                <li>• Delete all your transactions and budgets</li>
                <li>• Cancel any active subscriptions</li>
                <li>• Remove access to all features</li>
              </ul>
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-sm text-red-800 font-medium">
                  ⚠️ This action is permanent and cannot be reversed.
                </p>
              </div>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => setShowDeleteConfirmation(false)}
                className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors duration-200 font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowDeleteConfirmation(false);
                  handleDeleteAccount();
                }}
                className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl transition-colors duration-200 font-semibold"
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Password Change Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Change Password</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Current Password</label>
                <input type="password" value={passwordForm.currentPassword}
                  onChange={e => {
                    setPasswordForm({ ...passwordForm, currentPassword: e.target.value });
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">New Password</label>
                <input type="password" value={passwordForm.newPassword}
                  onChange={e => {
                    setPasswordForm({ ...passwordForm, newPassword: e.target.value });
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Confirm New Password</label>
                <input type="password" value={passwordForm.confirmPassword}
                  onChange={e => {
                    setPasswordForm({ ...passwordForm, confirmPassword: e.target.value });
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowPasswordModal(false);
                }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors duration-200"
              >Cancel</button>
              <button
                onClick={() => {
                  handleChangePassword();
                }}
                className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl transition-colors duration-200"
              >Change Password</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default ProfilePage;
