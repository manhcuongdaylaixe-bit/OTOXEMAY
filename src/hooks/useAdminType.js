import {useEffect, useState, useContext} from 'react';
import {getUserRole} from '@storage/index';
import {USER_ROLES} from '@utils/constants';
import {AuthContext} from '../context/AuthContext';

export const useAdminType = () => {
  const [adminType, setAdminType] = useState(null);
  const [adminName, setAdminName] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const authContext = useContext(AuthContext);

  useEffect(() => {
    const fetchAdminType = async () => {
      try {
        const role = getUserRole();
        let name = '';

        // Lấy tên từ authContext.user nếu có
        if (authContext?.user?.name) {
          name = authContext.user.name;
        }

        if (role === USER_ROLES.ADMIN) {
          setAdminType(USER_ROLES.ADMIN);
        } else if (role === USER_ROLES.TEACHER) {
          setAdminType(USER_ROLES.TEACHER);
        } else {
          setAdminType(null);
        }

        setAdminName(name);
      } catch (error) {
        console.error('Error fetching admin type:', error);
        setAdminType(null);
        setAdminName('');
      } finally {
        setIsLoading(false);
      }
    };

    fetchAdminType();
  }, [authContext?.user?.role, authContext?.user?.name]); // Update khi role hoặc name thay đổi

  return {
    adminType,
    adminName,
    isAdmin: adminType === USER_ROLES.ADMIN,
    isTeacher: adminType === USER_ROLES.TEACHER,
    isLoading,
  };
};
