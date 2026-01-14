import React, { createContext, useContext, useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';

// ============================================================================
// CONTEXT & STATE MANAGEMENT
// ============================================================================

const AppContext = createContext();

const AppProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [scheduleSettings, setScheduleSettings] = useState({
    workingDays: [1, 2, 3, 4, 5], // Monday to Friday
    workingHours: { start: '09:00', end: '18:00' },
    breakTime: { start: '13:00', end: '14:00' },
    blockedDates: []
  });

  // Load data from localStorage
  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser');
    const savedPatients = localStorage.getItem('patients');
    const savedAppointments = localStorage.getItem('appointments');
    const savedSchedule = localStorage.getItem('scheduleSettings');

    if (savedUser) setCurrentUser(JSON.parse(savedUser));
    if (savedPatients) setPatients(JSON.parse(savedPatients));
    if (savedAppointments) setAppointments(JSON.parse(savedAppointments));
    if (savedSchedule) setScheduleSettings(JSON.parse(savedSchedule));
  }, []);

  // Save data to localStorage
  useEffect(() => {
    if (patients.length > 0) localStorage.setItem('patients', JSON.stringify(patients));
  }, [patients]);

  useEffect(() => {
    if (appointments.length > 0) localStorage.setItem('appointments', JSON.stringify(appointments));
  }, [appointments]);

  useEffect(() => {
    localStorage.setItem('scheduleSettings', JSON.stringify(scheduleSettings));
  }, [scheduleSettings]);

  const login = (username, password) => {
    // Simple auth - in production, this would be API-based
    if ((username === 'doctor' && password === 'doctor123') || 
        (username === 'assistant' && password === 'assist123')) {
      const user = { username, role: username === 'doctor' ? 'Doctor' : 'Assistant' };
      setCurrentUser(user);
      localStorage.setItem('currentUser', JSON.stringify(user));
      return true;
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('currentUser');
  };

  const addPatient = (patient) => {
    const newPatient = { ...patient, id: Date.now().toString() };
    setPatients([...patients, newPatient]);
  };

  const updatePatient = (id, updatedData) => {
    setPatients(patients.map(p => p.id === id ? { ...p, ...updatedData } : p));
  };

  const deletePatient = (id) => {
    setPatients(patients.filter(p => p.id !== id));
    setAppointments(appointments.filter(a => a.patientId !== id));
  };

  const addAppointment = (appointment) => {
    const newAppointment = { ...appointment, id: Date.now().toString() };
    setAppointments([...appointments, newAppointment]);
  };

  const updateAppointment = (id, updatedData) => {
    setAppointments(appointments.map(a => a.id === id ? { ...a, ...updatedData } : a));
  };

  const deleteAppointment = (id) => {
    setAppointments(appointments.filter(a => a.id !== id));
  };

  const value = {
    currentUser,
    patients,
    appointments,
    scheduleSettings,
    login,
    logout,
    addPatient,
    updatePatient,
    deletePatient,
    addAppointment,
    updateAppointment,
    deleteAppointment,
    setScheduleSettings
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric' 
  });
};

const formatTime = (time) => {
  return new Date(`2000-01-01T${time}`).toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit' 
  });
};

const getStatusColor = (status) => {
  const colors = {
    'Scheduled': 'bg-blue-100 text-blue-700',
    'Completed': 'bg-green-100 text-green-700',
    'Cancelled': 'bg-red-100 text-red-700',
    'No-show': 'bg-gray-100 text-gray-700'
  };
  return colors[status] || 'bg-gray-100 text-gray-700';
};

const isToday = (date) => {
  const today = new Date();
  const checkDate = new Date(date);
  return today.toDateString() === checkDate.toDateString();
};

const getWeekDates = (date = new Date()) => {
  const week = [];
  const current = new Date(date);
  current.setDate(current.getDate() - current.getDay() + 1); // Start from Monday
  
  for (let i = 0; i < 7; i++) {
    week.push(new Date(current));
    current.setDate(current.getDate() + 1);
  }
  return week;
};

// ============================================================================
// COMPONENTS
// ============================================================================

// Login Component
const Login = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isAnimating, setIsAnimating] = useState(true);

  useEffect(() => {
    setTimeout(() => setIsAnimating(false), 100);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onLogin(username, password)) {
      setError('');
    } else {
      setError('Invalid credentials');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center login-bg">
      <div className={`login-container ${isAnimating ? 'scale-95 opacity-0' : 'scale-100 opacity-100'}`}>
        <div className="login-card">
          <div className="login-header">
            <div className="login-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </div>
            <h1 className="login-title">Doctor Cabinet</h1>
            <p className="login-subtitle">Management System</p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            <div className="input-group">
              <label htmlFor="username">Username</label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                required
              />
            </div>

            <div className="input-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
              />
            </div>

            {error && <div className="error-message">{error}</div>}

            <button type="submit" className="login-button">
              Sign In
            </button>

            <div className="demo-credentials">
              <p><strong>Demo Credentials:</strong></p>
              <p>Doctor: <code>doctor / doctor123</code></p>
              <p>Assistant: <code>assistant / assist123</code></p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// Sidebar Component
const Sidebar = ({ currentPage, onNavigate, onLogout, userRole }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'calendar', label: 'Calendar', icon: '📅' },
    { id: 'patients', label: 'Patients', icon: '👥' },
    { id: 'settings', label: 'Settings', icon: '⚙️' },
    { id: 'reports', label: 'Reports', icon: '📄' }
  ];

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <span className="logo-icon">🏥</span>
          <span className="logo-text">Cabinet</span>
        </div>
        <div className="user-badge">{userRole}</div>
      </div>

      <nav className="sidebar-nav">
        {menuItems.map(item => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={`nav-item ${currentPage === item.id ? 'active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </button>
        ))}
      </nav>

      <button onClick={onLogout} className="logout-button">
        <span>🚪</span>
        <span>Logout</span>
      </button>
    </div>
  );
};

// Dashboard Component
const Dashboard = () => {
  const { appointments, patients } = useApp();
  
  const today = new Date().toISOString().split('T')[0];
  const todayAppointments = appointments.filter(a => a.date === today);
  const upcomingAppointments = appointments.filter(a => 
    new Date(a.date) > new Date() && a.status === 'Scheduled'
  ).slice(0, 5);
  const missedAppointments = appointments.filter(a => a.status === 'No-show').length;

  const stats = [
    { label: 'Total Patients', value: patients.length, icon: '👥', color: 'stat-blue' },
    { label: "Today's Appointments", value: todayAppointments.length, icon: '📅', color: 'stat-green' },
    { label: 'Upcoming', value: upcomingAppointments.length, icon: '⏰', color: 'stat-purple' },
    { label: 'Missed', value: missedAppointments, icon: '⚠️', color: 'stat-orange' }
  ];

  return (
    <div className="dashboard">
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Welcome back! Here's your overview</p>
      </div>

      <div className="stats-grid">
        {stats.map((stat, index) => (
          <div key={index} className={`stat-card ${stat.color}`}>
            <div className="stat-icon">{stat.icon}</div>
            <div className="stat-content">
              <div className="stat-value">{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-card">
          <h2 className="card-title">Today's Appointments</h2>
          <div className="appointments-list">
            {todayAppointments.length === 0 ? (
              <p className="empty-state">No appointments scheduled for today</p>
            ) : (
              todayAppointments.map(apt => {
                const patient = patients.find(p => p.id === apt.patientId);
                return (
                  <div key={apt.id} className="appointment-item">
                    <div className="appointment-time">{formatTime(apt.time)}</div>
                    <div className="appointment-details">
                      <div className="appointment-patient">{patient?.name || 'Unknown'}</div>
                      <div className="appointment-reason">{apt.reason}</div>
                    </div>
                    <div className={`appointment-status ${getStatusColor(apt.status)}`}>
                      {apt.status}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="dashboard-card">
          <h2 className="card-title">Upcoming Appointments</h2>
          <div className="appointments-list">
            {upcomingAppointments.length === 0 ? (
              <p className="empty-state">No upcoming appointments</p>
            ) : (
              upcomingAppointments.map(apt => {
                const patient = patients.find(p => p.id === apt.patientId);
                return (
                  <div key={apt.id} className="appointment-item">
                    <div className="appointment-date">{formatDate(apt.date)}</div>
                    <div className="appointment-details">
                      <div className="appointment-patient">{patient?.name || 'Unknown'}</div>
                      <div className="appointment-time">{formatTime(apt.time)}</div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      <div className="quick-actions">
        <h2 className="section-title">Quick Actions</h2>
        <div className="action-buttons">
          <button className="action-btn">
            <span>➕</span>
            <span>New Appointment</span>
          </button>
          <button className="action-btn">
            <span>👤</span>
            <span>Add Patient</span>
          </button>
          <button className="action-btn">
            <span>📋</span>
            <span>View Schedule</span>
          </button>
        </div>
      </div>
    </div>
  );
};

// Calendar Component
const Calendar = () => {
  const { appointments, patients, addAppointment, updateAppointment, deleteAppointment } = useApp();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [view, setView] = useState('day'); // day, week
  const [showModal, setShowModal] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredAppointments = appointments.filter(apt => {
    if (view === 'day') {
      return apt.date === selectedDate;
    } else {
      const weekDates = getWeekDates(new Date(selectedDate));
      return weekDates.some(d => d.toISOString().split('T')[0] === apt.date);
    }
  }).filter(apt => {
    if (!searchTerm) return true;
    const patient = patients.find(p => p.id === apt.patientId);
    return patient?.name.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const handleAddAppointment = () => {
    setEditingAppointment(null);
    setShowModal(true);
  };

  const handleEditAppointment = (apt) => {
    setEditingAppointment(apt);
    setShowModal(true);
  };

  const handleDeleteAppointment = (id) => {
    if (confirm('Are you sure you want to delete this appointment?')) {
      deleteAppointment(id);
    }
  };

  return (
    <div className="calendar-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Appointments Calendar</h1>
          <p className="page-subtitle">Manage your schedule</p>
        </div>
        <button onClick={handleAddAppointment} className="primary-button">
          ➕ New Appointment
        </button>
      </div>

      <div className="calendar-controls">
        <div className="date-controls">
          <button 
            onClick={() => {
              const date = new Date(selectedDate);
              date.setDate(date.getDate() - (view === 'day' ? 1 : 7));
              setSelectedDate(date.toISOString().split('T')[0]);
            }}
            className="icon-button"
          >
            ←
          </button>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="date-input"
          />
          <button 
            onClick={() => {
              const date = new Date(selectedDate);
              date.setDate(date.getDate() + (view === 'day' ? 1 : 7));
              setSelectedDate(date.toISOString().split('T')[0]);
            }}
            className="icon-button"
          >
            →
          </button>
          <button 
            onClick={() => setSelectedDate(new Date().toISOString().split('T')[0])}
            className="secondary-button"
          >
            Today
          </button>
        </div>

        <div className="view-controls">
          <button 
            onClick={() => setView('day')}
            className={`view-button ${view === 'day' ? 'active' : ''}`}
          >
            Day
          </button>
          <button 
            onClick={() => setView('week')}
            className={`view-button ${view === 'week' ? 'active' : ''}`}
          >
            Week
          </button>
        </div>

        <input
          type="text"
          placeholder="🔍 Search patient..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
      </div>

      <div className="appointments-container">
        {view === 'day' ? (
          <div className="day-view">
            <h2 className="view-title">
              {formatDate(selectedDate)}
              {isToday(selectedDate) && <span className="today-badge">Today</span>}
            </h2>
            <div className="appointments-timeline">
              {filteredAppointments.length === 0 ? (
                <div className="empty-state-large">
                  <span className="empty-icon">📅</span>
                  <p>No appointments scheduled</p>
                </div>
              ) : (
                filteredAppointments
                  .sort((a, b) => a.time.localeCompare(b.time))
                  .map(apt => {
                    const patient = patients.find(p => p.id === apt.patientId);
                    return (
                      <div key={apt.id} className={`timeline-item ${apt.status.toLowerCase()}`}>
                        <div className="timeline-time">{formatTime(apt.time)}</div>
                        <div className="timeline-content">
                          <div className="timeline-header">
                            <h3>{patient?.name || 'Unknown Patient'}</h3>
                            <div className={`status-badge ${getStatusColor(apt.status)}`}>
                              {apt.status}
                            </div>
                          </div>
                          <p className="timeline-reason">{apt.reason}</p>
                          {apt.notes && <p className="timeline-notes">📝 {apt.notes}</p>}
                          <div className="timeline-actions">
                            <button 
                              onClick={() => handleEditAppointment(apt)}
                              className="text-button"
                            >
                              Edit
                            </button>
                            <button 
                              onClick={() => handleDeleteAppointment(apt.id)}
                              className="text-button danger"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
              )}
            </div>
          </div>
        ) : (
          <div className="week-view">
            {getWeekDates(new Date(selectedDate)).map(date => {
              const dateStr = date.toISOString().split('T')[0];
              const dayAppointments = appointments.filter(a => a.date === dateStr);
              
              return (
                <div key={dateStr} className="week-day">
                  <div className="week-day-header">
                    <div className="week-day-name">
                      {date.toLocaleDateString('en-US', { weekday: 'short' })}
                    </div>
                    <div className={`week-day-date ${isToday(dateStr) ? 'today' : ''}`}>
                      {date.getDate()}
                    </div>
                  </div>
                  <div className="week-day-appointments">
                    {dayAppointments.map(apt => {
                      const patient = patients.find(p => p.id === apt.patientId);
                      return (
                        <div 
                          key={apt.id} 
                          className={`week-appointment ${apt.status.toLowerCase()}`}
                          onClick={() => handleEditAppointment(apt)}
                        >
                          <div className="week-apt-time">{formatTime(apt.time)}</div>
                          <div className="week-apt-patient">{patient?.name}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showModal && (
        <AppointmentModal
          appointment={editingAppointment}
          onClose={() => setShowModal(false)}
          onSave={(apt) => {
            if (editingAppointment) {
              updateAppointment(editingAppointment.id, apt);
            } else {
              addAppointment(apt);
            }
            setShowModal(false);
          }}
        />
      )}
    </div>
  );
};

// Appointment Modal Component
const AppointmentModal = ({ appointment, onClose, onSave }) => {
  const { patients } = useApp();
  const [formData, setFormData] = useState(appointment || {
    patientId: '',
    date: new Date().toISOString().split('T')[0],
    time: '09:00',
    reason: '',
    notes: '',
    status: 'Scheduled'
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{appointment ? 'Edit Appointment' : 'New Appointment'}</h2>
          <button onClick={onClose} className="close-button">×</button>
        </div>
        
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label>Patient *</label>
            <select
              value={formData.patientId}
              onChange={(e) => setFormData({...formData, patientId: e.target.value})}
              required
            >
              <option value="">Select patient</option>
              {patients.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Date *</label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
                required
              />
            </div>
            <div className="form-group">
              <label>Time *</label>
              <input
                type="time"
                value={formData.time}
                onChange={(e) => setFormData({...formData, time: e.target.value})}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Reason *</label>
            <input
              type="text"
              value={formData.reason}
              onChange={(e) => setFormData({...formData, reason: e.target.value})}
              placeholder="e.g., Annual checkup"
              required
            />
          </div>

          <div className="form-group">
            <label>Status</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({...formData, status: e.target.value})}
            >
              <option value="Scheduled">Scheduled</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
              <option value="No-show">No-show</option>
            </select>
          </div>

          <div className="form-group">
            <label>Notes</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})}
              placeholder="Additional notes..."
              rows="3"
            />
          </div>

          <div className="modal-actions">
            <button type="button" onClick={onClose} className="secondary-button">
              Cancel
            </button>
            <button type="submit" className="primary-button">
              {appointment ? 'Update' : 'Create'} Appointment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Patients Component
const Patients = ({ onViewPatient }) => {
  const { patients, addPatient } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);

  const filteredPatients = patients.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.phone.includes(searchTerm)
  );

  return (
    <div className="patients-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Patients</h1>
          <p className="page-subtitle">Manage patient records</p>
        </div>
        <button onClick={() => setShowModal(true)} className="primary-button">
          ➕ Add Patient
        </button>
      </div>

      <div className="patients-controls">
        <input
          type="text"
          placeholder="🔍 Search by name or phone..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input-large"
        />
        <div className="patients-count">{filteredPatients.length} patients</div>
      </div>

      <div className="patients-grid">
        {filteredPatients.length === 0 ? (
          <div className="empty-state-large">
            <span className="empty-icon">👥</span>
            <p>No patients found</p>
          </div>
        ) : (
          filteredPatients.map(patient => (
            <div key={patient.id} className="patient-card" onClick={() => onViewPatient(patient)}>
              <div className="patient-avatar">
                {patient.name.split(' ').map(n => n[0]).join('').toUpperCase()}
              </div>
              <div className="patient-info">
                <h3 className="patient-name">{patient.name}</h3>
                <div className="patient-details">
                  <span>📞 {patient.phone}</span>
                  <span>🎂 {patient.age} years</span>
                  <span>{patient.gender === 'Male' ? '♂️' : '♀️'} {patient.gender}</span>
                </div>
                {patient.notes && (
                  <p className="patient-notes">📝 {patient.notes}</p>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <PatientModal
          onClose={() => setShowModal(false)}
          onSave={(patient) => {
            addPatient(patient);
            setShowModal(false);
          }}
        />
      )}
    </div>
  );
};

// Patient Modal Component
const PatientModal = ({ patient, onClose, onSave }) => {
  const [formData, setFormData] = useState(patient || {
    name: '',
    phone: '',
    age: '',
    gender: 'Male',
    notes: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{patient ? 'Edit Patient' : 'New Patient'}</h2>
          <button onClick={onClose} className="close-button">×</button>
        </div>
        
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label>Full Name *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              placeholder="John Doe"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Phone Number *</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                placeholder="+1234567890"
                required
              />
            </div>
            <div className="form-group">
              <label>Age *</label>
              <input
                type="number"
                value={formData.age}
                onChange={(e) => setFormData({...formData, age: e.target.value})}
                placeholder="30"
                required
                min="0"
                max="150"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Gender *</label>
            <select
              value={formData.gender}
              onChange={(e) => setFormData({...formData, gender: e.target.value})}
              required
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label>Medical Notes</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})}
              placeholder="Medical history, allergies, etc..."
              rows="4"
            />
          </div>

          <div className="modal-actions">
            <button type="button" onClick={onClose} className="secondary-button">
              Cancel
            </button>
            <button type="submit" className="primary-button">
              {patient ? 'Update' : 'Add'} Patient
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Patient Profile Component
const PatientProfile = ({ patient, onBack }) => {
  const { appointments, updatePatient, deletePatient } = useApp();
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState(patient);

  const patientAppointments = appointments
    .filter(a => a.patientId === patient.id)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const handleSave = () => {
    updatePatient(patient.id, editData);
    setEditing(false);
  };

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this patient? All appointments will also be deleted.')) {
      deletePatient(patient.id);
      onBack();
    }
  };

  return (
    <div className="patient-profile">
      <div className="profile-header">
        <button onClick={onBack} className="back-button">← Back to Patients</button>
        <div className="profile-actions">
          {editing ? (
            <>
              <button onClick={() => setEditing(false)} className="secondary-button">Cancel</button>
              <button onClick={handleSave} className="primary-button">Save Changes</button>
            </>
          ) : (
            <>
              <button onClick={() => setEditing(true)} className="secondary-button">✏️ Edit</button>
              <button onClick={handleDelete} className="danger-button">🗑️ Delete</button>
            </>
          )}
        </div>
      </div>

      <div className="profile-content">
        <div className="profile-card">
          <div className="profile-avatar-large">
            {patient.name.split(' ').map(n => n[0]).join('').toUpperCase()}
          </div>
          
          {editing ? (
            <div className="profile-form">
              <input
                type="text"
                value={editData.name}
                onChange={(e) => setEditData({...editData, name: e.target.value})}
                className="profile-input"
              />
              <input
                type="tel"
                value={editData.phone}
                onChange={(e) => setEditData({...editData, phone: e.target.value})}
                className="profile-input"
              />
              <div className="profile-row">
                <input
                  type="number"
                  value={editData.age}
                  onChange={(e) => setEditData({...editData, age: e.target.value})}
                  className="profile-input"
                />
                <select
                  value={editData.gender}
                  onChange={(e) => setEditData({...editData, gender: e.target.value})}
                  className="profile-input"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <textarea
                value={editData.notes}
                onChange={(e) => setEditData({...editData, notes: e.target.value})}
                className="profile-textarea"
                rows="4"
              />
            </div>
          ) : (
            <>
              <h1 className="profile-name">{patient.name}</h1>
              <div className="profile-info">
                <div className="info-item">
                  <span className="info-label">📞 Phone:</span>
                  <span className="info-value">{patient.phone}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">🎂 Age:</span>
                  <span className="info-value">{patient.age} years</span>
                </div>
                <div className="info-item">
                  <span className="info-label">{patient.gender === 'Male' ? '♂️' : '♀️'} Gender:</span>
                  <span className="info-value">{patient.gender}</span>
                </div>
                {patient.notes && (
                  <div className="info-item full-width">
                    <span className="info-label">📝 Notes:</span>
                    <span className="info-value">{patient.notes}</span>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        <div className="visit-history">
          <h2 className="section-title">Visit History ({patientAppointments.length})</h2>
          {patientAppointments.length === 0 ? (
            <div className="empty-state">No appointments yet</div>
          ) : (
            <div className="history-list">
              {patientAppointments.map(apt => (
                <div key={apt.id} className="history-item">
                  <div className="history-date">
                    <div>{formatDate(apt.date)}</div>
                    <div className="history-time">{formatTime(apt.time)}</div>
                  </div>
                  <div className="history-content">
                    <div className="history-reason">{apt.reason}</div>
                    {apt.notes && <div className="history-notes">📝 {apt.notes}</div>}
                  </div>
                  <div className={`history-status ${getStatusColor(apt.status)}`}>
                    {apt.status}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Settings Component
const Settings = () => {
  const { scheduleSettings, setScheduleSettings } = useApp();
  const [settings, setSettings] = useState(scheduleSettings);
  const [saved, setSaved] = useState(false);

  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  const handleSave = () => {
    setScheduleSettings(settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const toggleWorkingDay = (dayIndex) => {
    const workingDays = settings.workingDays.includes(dayIndex)
      ? settings.workingDays.filter(d => d !== dayIndex)
      : [...settings.workingDays, dayIndex];
    setSettings({...settings, workingDays});
  };

  return (
    <div className="settings-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">Configure your schedule and preferences</p>
        </div>
      </div>

      <div className="settings-container">
        <div className="settings-section">
          <h2 className="settings-title">Working Days</h2>
          <p className="settings-description">Select the days you're available</p>
          <div className="days-grid">
            {days.map((day, index) => (
              <button
                key={index}
                onClick={() => toggleWorkingDay(index)}
                className={`day-button ${settings.workingDays.includes(index) ? 'active' : ''}`}
              >
                {day}
              </button>
            ))}
          </div>
        </div>

        <div className="settings-section">
          <h2 className="settings-title">Working Hours</h2>
          <p className="settings-description">Set your daily schedule</p>
          <div className="time-inputs">
            <div className="time-group">
              <label>Start Time</label>
              <input
                type="time"
                value={settings.workingHours.start}
                onChange={(e) => setSettings({
                  ...settings,
                  workingHours: {...settings.workingHours, start: e.target.value}
                })}
              />
            </div>
            <div className="time-group">
              <label>End Time</label>
              <input
                type="time"
                value={settings.workingHours.end}
                onChange={(e) => setSettings({
                  ...settings,
                  workingHours: {...settings.workingHours, end: e.target.value}
                })}
              />
            </div>
          </div>
        </div>

        <div className="settings-section">
          <h2 className="settings-title">Break Time</h2>
          <p className="settings-description">Set your lunch break or rest period</p>
          <div className="time-inputs">
            <div className="time-group">
              <label>Break Start</label>
              <input
                type="time"
                value={settings.breakTime.start}
                onChange={(e) => setSettings({
                  ...settings,
                  breakTime: {...settings.breakTime, start: e.target.value}
                })}
              />
            </div>
            <div className="time-group">
              <label>Break End</label>
              <input
                type="time"
                value={settings.breakTime.end}
                onChange={(e) => setSettings({
                  ...settings,
                  breakTime: {...settings.breakTime, end: e.target.value}
                })}
              />
            </div>
          </div>
        </div>

        <div className="settings-actions">
          <button onClick={handleSave} className="primary-button">
            💾 Save Settings
          </button>
          {saved && <span className="save-message">✓ Settings saved successfully!</span>}
        </div>
      </div>
    </div>
  );
};

// Reports Component
const Reports = () => {
  const { appointments, patients } = useApp();

  const totalAppointments = appointments.length;
  const completedAppointments = appointments.filter(a => a.status === 'Completed').length;
  const cancelledAppointments = appointments.filter(a => a.status === 'Cancelled').length;
  const noShowAppointments = appointments.filter(a => a.status === 'No-show').length;

  const thisMonth = new Date().getMonth();
  const thisYear = new Date().getFullYear();
  const monthlyAppointments = appointments.filter(a => {
    const date = new Date(a.date);
    return date.getMonth() === thisMonth && date.getFullYear() === thisYear;
  }).length;

  return (
    <div className="reports-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Reports & Analytics</h1>
          <p className="page-subtitle">Overview of your practice</p>
        </div>
        <button className="primary-button">📥 Export Report</button>
      </div>

      <div className="reports-grid">
        <div className="report-card">
          <h3>Total Appointments</h3>
          <div className="report-value">{totalAppointments}</div>
          <div className="report-label">All time</div>
        </div>

        <div className="report-card success">
          <h3>Completed</h3>
          <div className="report-value">{completedAppointments}</div>
          <div className="report-label">{totalAppointments > 0 ? Math.round(completedAppointments / totalAppointments * 100) : 0}% success rate</div>
        </div>

        <div className="report-card warning">
          <h3>Cancelled</h3>
          <div className="report-value">{cancelledAppointments}</div>
          <div className="report-label">{totalAppointments > 0 ? Math.round(cancelledAppointments / totalAppointments * 100) : 0}% of total</div>
        </div>

        <div className="report-card danger">
          <h3>No-shows</h3>
          <div className="report-value">{noShowAppointments}</div>
          <div className="report-label">{totalAppointments > 0 ? Math.round(noShowAppointments / totalAppointments * 100) : 0}% of total</div>
        </div>
      </div>

      <div className="monthly-report">
        <h2 className="section-title">This Month</h2>
        <div className="monthly-stats">
          <div className="stat-box">
            <div className="stat-icon">📅</div>
            <div className="stat-info">
              <div className="stat-number">{monthlyAppointments}</div>
              <div className="stat-text">Appointments</div>
            </div>
          </div>
          <div className="stat-box">
            <div className="stat-icon">👥</div>
            <div className="stat-info">
              <div className="stat-number">{patients.length}</div>
              <div className="stat-text">Total Patients</div>
            </div>
          </div>
        </div>
      </div>

      <div className="export-section">
        <h2 className="section-title">Export Options</h2>
        <div className="export-buttons">
          <button className="export-button">
            <span>📄</span>
            <div>
              <div>Export to CSV</div>
              <small>Spreadsheet format</small>
            </div>
          </button>
          <button className="export-button">
            <span>📋</span>
            <div>
              <div>Export to PDF</div>
              <small>Printable report</small>
            </div>
          </button>
          <button className="export-button">
            <span>📊</span>
            <div>
              <div>Monthly Summary</div>
              <small>Detailed analysis</small>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

// Main App Component
const App = () => {
  const { currentUser, login, logout } = useApp();
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [selectedPatient, setSelectedPatient] = useState(null);

  if (!currentUser) {
    return <Login onLogin={login} />;
  }

  const renderPage = () => {
    if (selectedPatient) {
      return <PatientProfile patient={selectedPatient} onBack={() => setSelectedPatient(null)} />;
    }

    switch (currentPage) {
      case 'dashboard': return <Dashboard />;
      case 'calendar': return <Calendar />;
      case 'patients': return <Patients onViewPatient={setSelectedPatient} />;
      case 'settings': return <Settings />;
      case 'reports': return <Reports />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="app-container">
      <Sidebar 
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        onLogout={logout}
        userRole={currentUser.role}
      />
      <main className="main-content">
        {renderPage()}
      </main>
    </div>
  );
};

// ============================================================================
// ROOT RENDER
// ============================================================================

const container = document.getElementById('root');
const root = createRoot(container);
root.render(
  <AppProvider>
    <App />
  </AppProvider>
);
