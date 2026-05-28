import { useSelector } from 'react-redux';

const useAuth = () => {
  const { user, isAuthenticated, loading } = useSelector((state) => state.auth);

  const isSuperAdmin = user?.role === 'super_admin';
  const isAdmin = user?.role === 'admin';
  const isManager = user?.role === 'manager';
  const isEmployee = user?.role === 'employee';
  const isAdminOrAbove = isSuperAdmin || isAdmin;
  const isManagerOrAbove = isAdminOrAbove || isManager;

  return {
    user,
    isAuthenticated,
    loading,
    isSuperAdmin,
    isAdmin,
    isManager,
    isEmployee,
    isAdminOrAbove,
    isManagerOrAbove,
  };
};

export default useAuth;
