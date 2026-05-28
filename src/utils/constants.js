export const ROLES = ['super_admin', 'admin', 'manager', 'employee'];
export const LEAVE_TYPES = ['sick', 'casual', 'annual', 'maternity', 'paternity', 'other'];
export const TASK_PRIORITIES = ['low', 'medium', 'high', 'urgent'];
export const TASK_STATUSES = ['pending', 'in_progress', 'completed', 'cancelled'];
export const ATTENDANCE_STATUSES = ['present', 'late', 'absent', 'half_day'];
export const EMPLOYEE_STATUSES = ['active', 'on_leave', 'suspended'];
export const LEAVE_STATUSES = ['pending', 'approved', 'rejected', 'cancelled'];

export const SIDEBAR_LINKS = [
  { label: 'Dashboard', path: '/dashboard', icon: 'HiOutlineChartBar', roles: ['super_admin', 'admin', 'manager', 'employee'] },
  { label: 'Employees', path: '/employees', icon: 'HiOutlineUserGroup', roles: ['super_admin', 'admin', 'manager'] },
  { label: 'Attendance', path: '/attendance', icon: 'HiOutlineClipboardCheck', roles: ['super_admin', 'admin', 'manager', 'employee'] },
  { label: 'Leaves', path: '/leaves', icon: 'HiOutlineCalendar', roles: ['super_admin', 'admin', 'manager', 'employee'] },
  { label: 'Tasks', path: '/tasks', icon: 'HiOutlineClipboardList', roles: ['super_admin', 'admin', 'manager', 'employee'] },
  { label: 'Settings', path: '/settings', icon: 'HiOutlineCog', roles: ['super_admin', 'admin', 'manager', 'employee'] },
];
