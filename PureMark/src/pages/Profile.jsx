import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/userService';
import {
  User, Mail, Shield, Lock, Save, Edit3, X,
  Loader, CheckCircle, AlertCircle, Eye, EyeOff, Clock
} from 'lucide-react';
import './Profile.css';

/* ── Password-strength helper ──────────────────────────────────── */
function getStrength(pwd) {
  if (!pwd) return null;
  if (pwd.length < 6) return { label: 'Weak', level: 1, color: '#f87171' };
  if (pwd.length < 10 || !/[A-Z]/.test(pwd) || !/\d/.test(pwd))
    return { label: 'Fair', level: 2, color: '#facc15' };
  return { label: 'Strong', level: 3, color: '#4ade80' };
}

function Profile() {
  const { user, updateUser } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading]     = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg]     = useState('');
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Initialise form from auth context
  useEffect(() => {
    if (user) {
      setFormData(prev => ({ ...prev, name: user.name || '', email: user.email || '' }));
    }
  }, [user]);

  const strength = getStrength(formData.newPassword);

  const handleChange = e =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const startEdit = () => {
    setIsEditing(true);
    setSuccessMsg('');
    setErrorMsg('');
    setFormData(prev => ({ ...prev, newPassword: '', confirmPassword: '' }));
  };

  const cancelEdit = () => {
    setIsEditing(false);
    setErrorMsg('');
    setFormData(prev => ({
      ...prev,
      name: user?.name || '',
      email: user?.email || '',
      newPassword: '',
      confirmPassword: ''
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    // Frontend validation
    if (!formData.name || !formData.name.trim()) {
      setErrorMsg('Name cannot be empty.');
      return;
    }
    if (!user?.walletAddress && !formData.email) {
      setErrorMsg('Email cannot be empty.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (formData.email && !emailRegex.test(formData.email)) {
      setErrorMsg('Invalid email format.');
      return;
    }
    if ((formData.newPassword || formData.confirmPassword) && formData.newPassword !== formData.confirmPassword) {
      setErrorMsg('New passwords do not match.');
      return;
    }
    if (formData.newPassword && formData.newPassword.length < 6) {
      setErrorMsg('New password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim()
      };
      if (formData.newPassword) payload.password = formData.newPassword;

      const { user: updatedUser, message } = await userService.updateProfile(payload);

      // Update auth context and local storage
      if (updateUser) updateUser(updatedUser);

      setSuccessMsg(message || 'Profile updated successfully!');
      setLastUpdated(new Date());
      setIsEditing(false);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to update profile. Please try again.';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-wrapper animate-fade-in">
      <div className="profile-page-header">
        <h1>Account Profile</h1>
        <p>Manage your digital identity and security settings.</p>
      </div>

      <div className="profile-grid">

        {/* ── Sidebar ── */}
        <aside className="profile-sidebar-card glass-panel animate-slide-up">
          <div className="avatar-ring">
            <User size={52} className="gold-icon" />
          </div>
          <h3 className="sidebar-name">{formData.name || 'Guest User'}</h3>
          <span className="role-pill"><Shield size={13} /> {user?.role || 'Customer'}</span>

          {lastUpdated && (
            <p className="last-updated">
              <Clock size={13} />
              Updated {lastUpdated.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </p>
          )}

          {!isEditing && (
            <button type="button" className="btn btn-outline w-100 mt-4 flex-center-gap" onClick={startEdit}>
              <Edit3 size={16} /> Edit Profile
            </button>
          )}
        </aside>

        {/* ── Main Content ── */}
        <div className="profile-main glass-panel animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <div className="profile-main-header">
            <h2>{isEditing ? 'Edit Profile Details' : 'Personal Information'}</h2>
            {isEditing && (
              <button className="cancel-btn" onClick={cancelEdit} disabled={loading}>
                <X size={18} /> Cancel
              </button>
            )}
          </div>

          {/* Feedback Messages */}
          {successMsg && (
            <div className="feedback-box success animate-fade-in">
              <CheckCircle size={18} /> {successMsg}
            </div>
          )}
          {errorMsg && (
            <div className="feedback-box error animate-fade-in">
              <AlertCircle size={18} /> {errorMsg}
            </div>
          )}

          <form onSubmit={handleSave} noValidate>

            {/* ── Personal Info ── */}
            <fieldset className="profile-fieldset">
              <legend>Personal Details</legend>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label"><User size={13} /> Full Name</label>
                  <input
                    type="text"
                    name="name"
                    className={`form-input ${isEditing ? 'editable' : ''}`}
                    value={formData.name}
                    onChange={handleChange}
                    disabled={!isEditing || loading}
                    placeholder="Your full name"
                    autoComplete="name"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label"><Mail size={13} /> Email Address</label>
                  <input
                    type="email"
                    name="email"
                    className={`form-input ${isEditing ? 'editable' : ''}`}
                    value={formData.email}
                    onChange={handleChange}
                    disabled={!isEditing || loading}
                    placeholder="your@email.com"
                    autoComplete="email"
                  />
                </div>
              </div>
            </fieldset>

            {/* ── Password Section (edit mode only) ── */}
            {isEditing && (
              <fieldset className="profile-fieldset security-fieldset animate-slide-up">
                <legend><Lock size={14} className="gold-icon" /> Security &amp; Password</legend>
                <p className="fieldset-hint">Leave blank to keep your current password.</p>

                <div className="form-row">
                  <div className="form-group pwd-group">
                    <label className="form-label">New Password</label>
                    <div className="pwd-input-wrap">
                      <input
                        type={showNewPwd ? 'text' : 'password'}
                        name="newPassword"
                        className="form-input editable"
                        value={formData.newPassword}
                        onChange={handleChange}
                        placeholder="Min. 6 characters"
                        disabled={loading}
                        autoComplete="new-password"
                      />
                      <button type="button" className="pwd-toggle" onClick={() => setShowNewPwd(v => !v)} tabIndex={-1}>
                        {showNewPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    {/* Strength indicator */}
                    {formData.newPassword && strength && (
                      <div className="strength-bar">
                        {[1, 2, 3].map(i => (
                          <span key={i} className="strength-segment"
                            style={{ background: i <= strength.level ? strength.color : 'rgba(255,255,255,0.1)' }} />
                        ))}
                        <span className="strength-label" style={{ color: strength.color }}>{strength.label}</span>
                      </div>
                    )}
                  </div>

                  <div className="form-group pwd-group">
                    <label className="form-label">Confirm New Password</label>
                    <div className="pwd-input-wrap">
                      <input
                        type={showConfirmPwd ? 'text' : 'password'}
                        name="confirmPassword"
                        className={`form-input editable ${formData.confirmPassword && formData.confirmPassword !== formData.newPassword ? 'input-error' : ''}`}
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        placeholder="Must match new password"
                        disabled={loading}
                        autoComplete="new-password"
                      />
                      <button type="button" className="pwd-toggle" onClick={() => setShowConfirmPwd(v => !v)} tabIndex={-1}>
                        {showConfirmPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    {formData.confirmPassword && formData.confirmPassword !== formData.newPassword && (
                      <p className="field-error">Passwords do not match</p>
                    )}
                  </div>
                </div>
              </fieldset>
            )}

            {/* ── Actions ── */}
            {isEditing && (
              <div className="form-actions">
                <button type="button" className="btn btn-outline flex-center-gap" onClick={cancelEdit} disabled={loading}>
                  <X size={16} /> Cancel
                </button>
                <button type="submit" className="btn btn-primary flex-center-gap" disabled={loading}>
                  {loading
                    ? <><Loader size={16} className="spinner" /> Saving...</>
                    : <><Save size={16} /> Save Changes</>}
                </button>
              </div>
            )}
          </form>
        </div>

      </div>
    </div>
  );
}

export default Profile;
