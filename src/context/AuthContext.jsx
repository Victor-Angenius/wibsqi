import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

const withProfileDefaults = (user) => {
  const defaultAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || user.username || 'User')}&background=random&color=fff`;
  return {
    bio: '',
    hobbies: '',
    major: '',
    className: '',
    subject: '',
    availability: [],
    availabilityNote: '',
    avatar: user.avatar || defaultAvatar,
    ...user,
    avatar: user.avatar || defaultAvatar, // ensuring it overrides empty string
  };
};

// Initial users data
const initialUsers = [
  withProfileDefaults({
    id: 1,
    username: 'admin',
    password: 'admin123',
    name: 'Administrator',
    role: 'admin',
    email: 'admin@wibsqi.com'
  }),
  withProfileDefaults({
    id: 2,
    username: 'guru1',
    password: 'guru123',
    name: 'Pak Guru',
    role: 'guru',
    email: 'guru@wibsqi.com',
    nip: '123456789',
    bio: 'Guru yang fokus pada pembelajaran terstruktur, diskusi aktif, dan pendampingan proyek siswa.',
    subject: 'Matematika & Pemrograman',
    availability: [
      { id: 1, day: 'Senin', startTime: '13:00', endTime: '15:00' },
      { id: 2, day: 'Kamis', startTime: '09:00', endTime: '11:00' }
    ],
    availabilityNote: 'Bisa dihubungi saat jam kosong untuk konsultasi tugas, revisi, atau tanya materi.'
  }),
  withProfileDefaults({
    id: 3,
    username: 'siswa1',
    password: 'siswa123',
    name: 'Siswa Satu',
    role: 'siswa',
    email: 'siswa@wibsqi.com',
    nis: '12345',
    bio: 'Suka belajar lewat praktik langsung dan senang bantu teman saat diskusi kelompok.',
    hobbies: 'Membaca komik, coding mini project, futsal',
    major: 'Rekayasa Perangkat Lunak',
    className: 'XI RPL 1'
  }),
];

export const AuthProvider = ({ children }) => {
  const [users, setUsers] = useState(() => {
    const saved = localStorage.getItem('wibsqi_users');
    return saved ? JSON.parse(saved).map(withProfileDefaults) : initialUsers;
  });
  
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('wibsqi_currentUser');
    return saved ? withProfileDefaults(JSON.parse(saved)) : null;
  });

  useEffect(() => {
    localStorage.setItem('wibsqi_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('wibsqi_currentUser', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('wibsqi_currentUser');
    }
  }, [currentUser]);

  const login = (username, password) => {
    const user = users.find(u => u.username === username && u.password === password);
    if (user) {
      setCurrentUser(user);
      return { success: true, user };
    }
    return { success: false, message: 'Username atau password salah' };
  };

  const register = (userData) => {
    const existingUser = users.find(u => u.username === userData.username || u.email === userData.email);
    if (existingUser) {
      return { success: false, message: 'Username atau email sudah terdaftar' };
    }

    const newUser = {
      id: Date.now(),
      ...withProfileDefaults(userData),
    };
    
    setUsers([...users, newUser]);
    return { success: true, user: newUser };
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('wibsqi_currentUser');
  };

  const addUser = (userData) => {
    const existingUser = users.find(u => u.username === userData.username || u.email === userData.email);
    if (existingUser) {
      return { success: false, message: 'Username atau email sudah terdaftar' };
    }

    const newUser = {
      id: Date.now(),
      ...withProfileDefaults(userData),
    };
    
    setUsers([...users, newUser]);
    return { success: true, user: newUser };
  };

  const getAllUsers = () => {
    return users;
  };

  const deleteUser = (id) => {
    setUsers(users.filter(u => u.id !== id));
    return { success: true };
  };

  const updateUser = (id, userData) => {
    setUsers(users.map(u => u.id === id ? withProfileDefaults({ ...u, ...userData }) : u));
    if (currentUser && currentUser.id === id) {
      setCurrentUser(withProfileDefaults({ ...currentUser, ...userData }));
    }
    return { success: true };
  };

  return (
    <AuthContext.Provider value={{
      currentUser,
      users,
      login,
      register,
      logout,
      addUser,
      getAllUsers,
      deleteUser,
      updateUser
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
