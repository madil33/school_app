import React from 'react';
import { Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { Button } from 'primereact/button';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import StudentList from './components/StudentList';
import TeacherList from './components/TeacherList';
import StaffList from './components/StaffList';

const AppContent: React.FC = () => {
  const { user, logout, isAdmin } = useAuth();

  if (!user) {
    return <Login />;
  }

  return (
    <div className="app-container">
      <div className="main-container">
        <header className="app-header">
          <h1>📚 School App</h1>
          <div className="user-info">
            <div className="user-badge">
              <span>{user.username}</span>
              <span className={`role-badge ${user.role}`}>
                {user.role === 'admin' ? 'Admin' : 'User'}
              </span>
            </div>
            <Button
              icon="pi pi-sign-out"
              label="Abmelden"
              className="p-button-secondary p-button-sm"
              onClick={logout}
            />
          </div>
        </header>

        <div className="content-wrapper">
          <nav className="sidebar">
            <NavLink
              to="/"
              className={({ isActive }) => `p-menuitem-link ${isActive ? 'active' : ''}`}
            >
              <i className="pi pi-home"></i>
              <span>Dashboard</span>
            </NavLink>
            <NavLink
              to="/students"
              className={({ isActive }) => `p-menuitem-link ${isActive ? 'active' : ''}`}
            >
              <i className="pi pi-users"></i>
              <span>Studenten</span>
            </NavLink>
            <NavLink
              to="/teachers"
              className={({ isActive }) => `p-menuitem-link ${isActive ? 'active' : ''}`}
            >
              <i className="pi pi-user"></i>
              <span>Lehrer</span>
            </NavLink>
            <NavLink
              to="/staff"
              className={({ isActive }) => `p-menuitem-link ${isActive ? 'active' : ''}`}
            >
              <i className="pi pi-briefcase"></i>
              <span>Personal</span>
            </NavLink>
          </nav>

          <main className="main-content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/students" element={<StudentList />} />
              <Route path="/teachers" element={<TeacherList />} />
              <Route path="/staff" element={<StaffList />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;
