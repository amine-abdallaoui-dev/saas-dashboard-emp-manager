import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { updateUserProfile, changeUserPassword } from '../redux/slices/authSlice';
import Input from '../components/Input';
import toast from 'react-hot-toast';
import { HiOutlineUser, HiOutlineLockClosed } from 'react-icons/hi';

const Settings = () => {
  const dispatch = useDispatch();
  const { user, profileUpdating, passwordChanging } = useSelector((state) => state.auth);

  const [profile, setProfile] = useState({ name: user?.name || '', email: user?.email || '' });
  const [password, setPassword] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      await dispatch(updateUserProfile(profile)).unwrap();
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err || 'Update failed');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (password.newPassword !== password.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (password.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    try {
      await dispatch(changeUserPassword({
        currentPassword: password.currentPassword,
        newPassword: password.newPassword,
      })).unwrap();
      toast.success('Password changed');
      setPassword({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err || 'Password change failed');
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Settings</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Manage your account settings</p>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-900/30">
            <HiOutlineUser className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Profile Information</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">Update your personal details</p>
          </div>
        </div>

        <form onSubmit={handleProfileUpdate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Full Name" value={profile.name} onChange={(v) => setProfile({ ...profile, name: v })} />
            <Input label="Email" type="email" value={profile.email} onChange={(v) => setProfile({ ...profile, email: v })} />
          </div>
          <div className="pt-2">
            <button
              type="submit"
              disabled={profileUpdating}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg disabled:opacity-50 flex items-center gap-2"
            >
              {profileUpdating && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
              Save Changes
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 rounded-lg bg-orange-50 dark:bg-orange-900/30">
            <HiOutlineLockClosed className="w-5 h-5 text-orange-600 dark:text-orange-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Change Password</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">Update your password</p>
          </div>
        </div>

        <form onSubmit={handlePasswordChange} className="space-y-4">
          <Input label="Current Password" type="password" value={password.currentPassword} onChange={(v) => setPassword({ ...password, currentPassword: v })} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="New Password" type="password" value={password.newPassword} onChange={(v) => setPassword({ ...password, newPassword: v })} />
            <Input label="Confirm Password" type="password" value={password.confirmPassword} onChange={(v) => setPassword({ ...password, confirmPassword: v })} />
          </div>
          <div className="pt-2">
            <button
              type="submit"
              disabled={passwordChanging}
              className="px-5 py-2 bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium rounded-lg disabled:opacity-50 flex items-center gap-2"
            >
              {passwordChanging && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
              Change Password
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-purple-50 dark:bg-purple-900/30">
            <HiOutlineUser className="w-5 h-5 text-purple-600 dark:text-purple-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Account Info</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">Your account details</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Role</p>
            <p className="text-sm font-medium text-gray-900 dark:text-white capitalize">{user?.role?.replace('_', ' ')}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Account ID</p>
            <p className="text-sm font-medium text-gray-900 dark:text-white font-mono">{user?.id || user?._id}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Email</p>
            <p className="text-sm font-medium text-gray-900 dark:text-white">{user?.email}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
