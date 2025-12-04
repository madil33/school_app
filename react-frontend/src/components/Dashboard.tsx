import React, { useState, useEffect } from 'react';
import { Card } from 'primereact/card';
import { studentApi, teacherApi, staffApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState({ students: 0, teachers: 0, staff: 0 });
  const { isAdmin } = useAuth();

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [studentsRes, teachersRes, staffRes] = await Promise.all([
        studentApi.getAll(),
        teacherApi.getAll(),
        staffApi.getAll(),
      ]);
      setStats({
        students: studentsRes.data.length,
        teachers: teachersRes.data.length,
        staff: staffRes.data.length,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  return (
    <div>
      <h2 className="mb-4">📊 Dashboard</h2>
      
      {isAdmin() && (
        <div className="dashboard-stats">
          <div className="stat-card students">
            <h2>{stats.students}</h2>
            <p>Studenten</p>
          </div>
          <div className="stat-card teachers">
            <h2>{stats.teachers}</h2>
            <p>Lehrer</p>
          </div>
          <div className="stat-card staff">
            <h2>{stats.staff}</h2>
            <p>Personal</p>
          </div>
        </div>
      )}

      <Card className="mt-4">
        <p>
          Willkommen im Verwaltungssystem der School App. 
          Nutzen Sie das Menü, um Studenten, Lehrer und Personal zu verwalten.
        </p>
        {!isAdmin() && (
          <p className="mt-3 text-blue-600">
            <i className="pi pi-info-circle mr-2"></i>
            Als Benutzer können Sie neue Einträge hinzufügen. 
            Erweiterte Funktionen sind nur für Administratoren verfügbar.
          </p>
        )}
      </Card>
    </div>
  );
};

export default Dashboard;
