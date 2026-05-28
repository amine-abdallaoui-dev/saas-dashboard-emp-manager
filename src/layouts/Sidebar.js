import React from 'react';
import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  HiOutlineChartBar, HiOutlineUserGroup, HiOutlineClipboardCheck,
  HiOutlineCalendar, HiOutlineClipboardList, HiOutlineCog,
  HiOutlineX, HiOutlineLogout,
} from 'react-icons/hi';
import useAuth from '../hooks/useAuth';

const iconMap = {
  HiOutlineChartBar, HiOutlineUserGroup, HiOutlineClipboardCheck,
  HiOutlineCalendar, HiOutlineClipboardList, HiOutlineCog,
};

const links = [
  { label: 'Dashboard', path: '/dashboard', icon: 'HiOutlineChartBar', roles: ['super_admin', 'admin', 'manager', 'employee'] },
  { label: 'Employees', path: '/employees', icon: 'HiOutlineUserGroup', roles: ['super_admin', 'admin', 'manager'] },
  { label: 'Attendance', path: '/attendance', icon: 'HiOutlineClipboardCheck', roles: ['super_admin', 'admin', 'manager', 'employee'] },
  { label: 'Leaves', path: '/leaves', icon: 'HiOutlineCalendar', roles: ['super_admin', 'admin', 'manager', 'employee'] },
  { label: 'Tasks', path: '/tasks', icon: 'HiOutlineClipboardList', roles: ['super_admin', 'admin', 'manager', 'employee'] },
  { label: 'Settings', path: '/settings', icon: 'HiOutlineCog', roles: ['super_admin', 'admin', 'manager', 'employee'] },
];

const Sidebar = ({ open, onClose }) => {
  const { user, isEmployee } = useAuth();
  const { mode } = useSelector((state) => state.theme);

  const filteredLinks = links.filter(link =>
    link.roles.includes(user?.role) || (isEmployee && link.roles.includes('employee'))
  );

  return (
    <>
      {open && <div className="fixed inset-0 bg-black/50 z-20 lg:hidden" onClick={onClose} />}

      <aside className={`fixed top-0 left-0 z-30 h-screen w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 transform transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static lg:z-auto ${
        open ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <span className="text-white font-bold text-sm">EM</span>
            </div>
            <span className="text-lg font-bold text-gray-900 dark:text-white">EmpManage</span>
          </div>
          <button onClick={onClose} className="lg:hidden text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
            <HiOutlineX className="w-6 h-6" />
          </button>
        </div>

        <nav className="mt-6 px-3 space-y-1">
          {filteredLinks.map((link) => {
            const Icon = iconMap[link.icon];
            return (
              <NavLink
                key={link.path}
                to={link.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-200'
                  }`
                }
              >
                <Icon className="w-5 h-5" />
                {link.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3 px-4 py-3">
            <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center">
              <span className="text-sm font-medium text-indigo-700 dark:text-indigo-400">
                {user?.name?.charAt(0) || '?'}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{user?.name}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate capitalize">{user?.role?.replace('_', ' ')}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
