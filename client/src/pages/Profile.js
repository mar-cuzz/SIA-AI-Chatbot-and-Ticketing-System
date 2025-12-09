import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/Profile.css';
import '../styles/Dashboard.css';

const Profile = () => {
  const { user, updateProfile, updatePassword, deleteAccount, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('profile'); // 'profile' or 'password' or 'danger'
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');

  // Profile form state
  const [profileData, setProfileData] = useState({
    firstName: '',
    lastName: '',
    email: '',
  });

  // Password form state
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // Delete confirmation
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  useEffect(() => {
    if (user) {
      setProfileData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
      });
    }
  }, [user]);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
    setSuccessMessage('');
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
    setSuccessMessage('');
  };

  const validateProfile = () => {
    const newErrors = {};
    if (profileData.firstName && profileData.firstName.length > 50) {
      newErrors.firstName = 'First name cannot exceed 50 characters';
    }
    if (profileData.lastName && profileData.lastName.length > 50) {
      newErrors.lastName = 'Last name cannot exceed 50 characters';
    }
    if (profileData.email && !/\S+@\S+\.\S+/.test(profileData.email)) {
      newErrors.email = 'Email is invalid';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validatePassword = () => {
    const newErrors = {};
    if (!passwordData.currentPassword) {
      newErrors.currentPassword = 'Current password is required';
    }
    if (!passwordData.newPassword) {
      newErrors.newPassword = 'New password is required';
    } else if (passwordData.newPassword.length < 8) {
      newErrors.newPassword = 'Password must be at least 8 characters';
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(passwordData.newPassword)) {
      newErrors.newPassword =
        'Password must contain at least one uppercase letter, one lowercase letter, and one number';
    }
    if (!passwordData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (passwordData.newPassword !== passwordData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (!validateProfile()) return;

    setIsLoading(true);
    setErrors({});
    setSuccessMessage('');

    const result = await updateProfile(profileData);

    if (result.success) {
      setSuccessMessage('Profile updated successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } else {
      if (result.errors && Array.isArray(result.errors)) {
        const serverErrors = {};
        result.errors.forEach((error) => {
          if (error.param) {
            serverErrors[error.param] = error.msg;
          }
        });
        setErrors(serverErrors);
      } else {
        setErrors({ submit: result.message || 'Failed to update profile' });
      }
    }

    setIsLoading(false);
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!validatePassword()) return;

    setIsLoading(true);
    setErrors({});
    setSuccessMessage('');

    const result = await updatePassword({
      currentPassword: passwordData.currentPassword,
      newPassword: passwordData.newPassword,
    });

    if (result.success) {
      setSuccessMessage('Password updated successfully!');
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
      setTimeout(() => setSuccessMessage(''), 3000);
    } else {
      if (result.errors && Array.isArray(result.errors)) {
        const serverErrors = {};
        result.errors.forEach((error) => {
          if (error.param) {
            serverErrors[error.param] = error.msg;
          }
        });
        setErrors(serverErrors);
      } else {
        setErrors({ submit: result.message || 'Failed to update password' });
      }
    }

    setIsLoading(false);
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== 'DELETE') {
      setErrors({ delete: 'Please type DELETE to confirm' });
      return;
    }

    setIsLoading(true);
    setErrors({});

    const result = await deleteAccount();

    if (result.success) {
      await logout();
      navigate('/login');
    } else {
      setErrors({ delete: result.message || 'Failed to delete account' });
      setIsLoading(false);
    }
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="dashboard-title">
          <h1>AI Chatbot & Ticketing System</h1>
          <p>Profile Settings</p>
        </div>
        <div className="header-actions">
          <button
            onClick={() => navigate('/dashboard')}
            className={`nav-button ${isActive('/dashboard') ? 'active' : ''}`}
          >
            Dashboard
          </button>
          <button onClick={handleLogout} className="logout-button">
            Logout
          </button>
        </div>
      </div>

      <div className="dashboard-nav">
        <button
          onClick={() => navigate('/dashboard')}
          className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}
        >
          Dashboard
        </button>
        <button
          onClick={() => navigate('/profile')}
          className={`nav-link ${isActive('/profile') ? 'active' : ''}`}
        >
          Profile
        </button>
      </div>

      <div className="profile-container">

      <div className="profile-content">
        <div className="profile-tabs">
          <button
            className={`tab-button ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('profile');
              setErrors({});
              setSuccessMessage('');
            }}
          >
            Profile Information
          </button>
          <button
            className={`tab-button ${activeTab === 'password' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('password');
              setErrors({});
              setSuccessMessage('');
            }}
          >
            Change Password
          </button>
          <button
            className={`tab-button danger ${activeTab === 'danger' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('danger');
              setErrors({});
              setSuccessMessage('');
            }}
          >
            Delete Account
          </button>
        </div>

        <div className="profile-card">
          {successMessage && (
            <div className="success-message">{successMessage}</div>
          )}

          {activeTab === 'profile' && (
            <form onSubmit={handleProfileSubmit} className="profile-form">
              <h2>Edit Profile</h2>
              <p className="form-description">Update your personal information</p>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="firstName">First Name</label>
                  <input
                    type="text"
                    id="firstName"
                    name="firstName"
                    value={profileData.firstName}
                    onChange={handleProfileChange}
                    className={errors.firstName ? 'error' : ''}
                    placeholder="First name"
                    disabled={isLoading}
                  />
                  {errors.firstName && (
                    <span className="error-message">{errors.firstName}</span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="lastName">Last Name</label>
                  <input
                    type="text"
                    id="lastName"
                    name="lastName"
                    value={profileData.lastName}
                    onChange={handleProfileChange}
                    className={errors.lastName ? 'error' : ''}
                    placeholder="Last name"
                    disabled={isLoading}
                  />
                  {errors.lastName && (
                    <span className="error-message">{errors.lastName}</span>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={profileData.email}
                  onChange={handleProfileChange}
                  className={errors.email ? 'error' : ''}
                  placeholder="Email address"
                  disabled={isLoading}
                />
                {errors.email && <span className="error-message">{errors.email}</span>}
              </div>

              <div className="form-group">
                <label>Username</label>
                <input
                  type="text"
                  value={user?.username || ''}
                  disabled
                  className="disabled-input"
                />
                <small className="form-hint">Username cannot be changed</small>
              </div>

              {errors.submit && (
                <div className="error-message submit-error">{errors.submit}</div>
              )}

              <button type="submit" className="profile-button" disabled={isLoading}>
                {isLoading ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          )}

          {activeTab === 'password' && (
            <form onSubmit={handlePasswordSubmit} className="profile-form">
              <h2>Change Password</h2>
              <p className="form-description">Update your password to keep your account secure</p>

              <div className="form-group">
                <label htmlFor="currentPassword">Current Password</label>
                <input
                  type="password"
                  id="currentPassword"
                  name="currentPassword"
                  value={passwordData.currentPassword}
                  onChange={handlePasswordChange}
                  className={errors.currentPassword ? 'error' : ''}
                  placeholder="Enter current password"
                  disabled={isLoading}
                />
                {errors.currentPassword && (
                  <span className="error-message">{errors.currentPassword}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="newPassword">New Password</label>
                <input
                  type="password"
                  id="newPassword"
                  name="newPassword"
                  value={passwordData.newPassword}
                  onChange={handlePasswordChange}
                  className={errors.newPassword ? 'error' : ''}
                  placeholder="Enter new password"
                  disabled={isLoading}
                />
                {errors.newPassword && (
                  <span className="error-message">{errors.newPassword}</span>
                )}
                <small className="form-hint">
                  Must be at least 8 characters with uppercase, lowercase, and number
                </small>
              </div>

              <div className="form-group">
                <label htmlFor="confirmPassword">Confirm New Password</label>
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  value={passwordData.confirmPassword}
                  onChange={handlePasswordChange}
                  className={errors.confirmPassword ? 'error' : ''}
                  placeholder="Confirm new password"
                  disabled={isLoading}
                />
                {errors.confirmPassword && (
                  <span className="error-message">{errors.confirmPassword}</span>
                )}
              </div>

              {errors.submit && (
                <div className="error-message submit-error">{errors.submit}</div>
              )}

              <button type="submit" className="profile-button" disabled={isLoading}>
                {isLoading ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          )}

          {activeTab === 'danger' && (
            <div className="danger-zone">
              <h2>Delete Account</h2>
              <p className="form-description danger-text">
                Once you delete your account, there is no going back. Please be certain.
              </p>

              {!showDeleteConfirm ? (
                <div className="delete-warning">
                  <div className="warning-icon">⚠️</div>
                  <p>
                    This action cannot be undone. This will permanently delete your account and
                    remove all associated data.
                  </p>
                  <button
                    type="button"
                    className="delete-button"
                    onClick={() => setShowDeleteConfirm(true)}
                    disabled={isLoading}
                  >
                    Delete My Account
                  </button>
                </div>
              ) : (
                <div className="delete-confirm">
                  <p className="confirm-text">
                    To confirm, please type <strong>DELETE</strong> in the box below:
                  </p>
                  <div className="form-group">
                    <input
                      type="text"
                      value={deleteConfirmText}
                      onChange={(e) => setDeleteConfirmText(e.target.value)}
                      placeholder="Type DELETE to confirm"
                      className={errors.delete ? 'error' : ''}
                      disabled={isLoading}
                    />
                    {errors.delete && (
                      <span className="error-message">{errors.delete}</span>
                    )}
                  </div>
                  <div className="delete-actions">
                    <button
                      type="button"
                      className="cancel-button"
                      onClick={() => {
                        setShowDeleteConfirm(false);
                        setDeleteConfirmText('');
                        setErrors({});
                      }}
                      disabled={isLoading}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="confirm-delete-button"
                      onClick={handleDeleteAccount}
                      disabled={isLoading || deleteConfirmText !== 'DELETE'}
                    >
                      {isLoading ? 'Deleting...' : 'Permanently Delete Account'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      </div>
    </div>
  );
};

export default Profile;

