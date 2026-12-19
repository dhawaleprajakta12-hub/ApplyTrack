import { useEffect, useState } from 'react';
import {
  registerUser,
  loginUser,
  getApplications,
  getStats,
  createApplication,
  updateApplication,
  deleteApplication,
} from './services/api';

const STATUS_OPTIONS = [
  'Applied',
  'Assessment',
  'Aptitude Round',
  'Technical Round',
  'HR / Interview',
  'Selected',
  'Rejected',
  'Offer Received',
];

const getBadgeClass = (status) => {
  const map = {
    Applied: 'badge-applied',
    Assessment: 'badge-assessment',
    'Aptitude Round': 'badge-aptitude',
    'Technical Round': 'badge-technical',
    'HR / Interview': 'badge-hr',
    Selected: 'badge-selected',
    Rejected: 'badge-rejected',
    'Offer Received': 'badge-offer',
  };
  return `badge ${map[status] || 'badge-applied'}`;
};

const INITIAL_FORM = {
  companyName: '',
  jobTitle: '',
  location: '',
  jobType: 'Internship',
  applicationDate: new Date().toISOString().split('T')[0],
  status: 'Applied',
  jobLink: '',
  interviewDate: '',
  followUpDate: '',
  notes: '',
};

function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('applytrack_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState('dashboard');
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [message, setMessage] = useState({ text: '', type: 'success' });

  const loadData = async () => {
    if (!user) return;
    try {
      const [appsRes, statsRes] = await Promise.all([
        getApplications({
          search: search || undefined,
          status: statusFilter !== 'All' ? statusFilter : undefined,
        }),
        getStats(),
      ]);
      setApplications(appsRes.data.data || []);
      setStats(statsRes.data.data || null);
    } catch (error) {
      if (error.response?.status === 401) {
        handleLogout();
      } else {
        setMessage({ text: 'Could not connect to backend.', type: 'error' });
      }
    }
  };

  useEffect(() => {
    loadData();
  }, [user, search, statusFilter]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res =
        authMode === 'login'
          ? await loginUser({ email: authForm.email, password: authForm.password })
          : await registerUser(authForm);

      const userData = res.data.data;
      localStorage.setItem('applytrack_token', userData.token);
      localStorage.setItem('applytrack_user', JSON.stringify(userData));
      setUser(userData);
      setAuthForm({ name: '', email: '', password: '' });
    } catch (error) {
      setAuthError(
        error.response?.data?.message || 'Authentication failed. Please try again.'
      );
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('applytrack_token');
    localStorage.removeItem('applytrack_user');
    setUser(null);
    setApplications([]);
    setStats(null);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        interviewDate: form.interviewDate || null,
        followUpDate: form.followUpDate || null,
      };
      if (editingId) {
        await updateApplication(editingId, payload);
        setMessage({ text: 'Application updated successfully!', type: 'success' });
      } else {
        await createApplication(payload);
        setMessage({ text: 'Application added successfully!', type: 'success' });
      }
      setForm(INITIAL_FORM);
      setEditingId(null);
      setActiveTab('applications');
      loadData();
    } catch (error) {
      setMessage({ text: 'Failed to save application.', type: 'error' });
    }
  };

  const handleEdit = (app) => {
    setEditingId(app._id);
    setForm({
      companyName: app.companyName || '',
      jobTitle: app.jobTitle || '',
      location: app.location || '',
      jobType: app.jobType || 'Internship',
      applicationDate: app.applicationDate ? app.applicationDate.split('T')[0] : '',
      status: app.status || 'Applied',
      jobLink: app.jobLink || '',
      interviewDate: app.interviewDate ? app.interviewDate.split('T')[0] : '',
      followUpDate: app.followUpDate ? app.followUpDate.split('T')[0] : '',
      notes: app.notes || '',
    });
    setActiveTab('add');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this application?')) return;
    try {
      await deleteApplication(id);
      setMessage({ text: 'Application deleted.', type: 'success' });
      loadData();
    } catch (error) {
      setMessage({ text: 'Delete failed.', type: 'error' });
    }
  };

  // --- LOGIN / REGISTER VIEW ---
  if (!user) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-brand">ApplyTrack</div>
          <p className="auth-subtitle">
            {authMode === 'login'
              ? 'Sign in to track your job applications'
              : 'Create your account to organize your career'}
          </p>

          {authError && <div className="alert alert-error">{authError}</div>}

          <form onSubmit={handleAuthSubmit}>
            {authMode === 'register' && (
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  placeholder="Prajakta Dhawale"
                  value={authForm.name}
                  onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                  required
                />
              </div>
            )}
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={authForm.email}
                onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="••••••••"
                minLength={6}
                value={authForm.password}
                onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary btn-full">
              {authMode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div className="auth-switch">
            {authMode === 'login' ? (
              <>
                New here?{' '}
                <button onClick={() => setAuthMode('register')}>Create an account</button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button onClick={() => setAuthMode('login')}>Sign in</button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  // --- MAIN DASHBOARD VIEW ---
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <div className="brand">
            Apply<span>Track</span>
          </div>
          <nav className="nav-list">
            <button
              className={`nav-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              Dashboard
            </button>
            <button
              className={`nav-btn ${activeTab === 'applications' ? 'active' : ''}`}
              onClick={() => setActiveTab('applications')}
            >
              Applications <span>({applications.length})</span>
            </button>
            <button
              className={`nav-btn ${activeTab === 'add' ? 'active' : ''}`}
              onClick={() => {
                setEditingId(null);
                setForm(INITIAL_FORM);
                setActiveTab('add');
              }}
            >
              + Add Application
            </button>
          </nav>
        </div>

        <div className="user-box">
          <div className="user-name">{user.name}</div>
          <div className="user-email">{user.email}</div>
          <button className="btn btn-ghost" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </aside>

      <main className="main-content">
        <div className="page-header">
          <h2>
            {activeTab === 'dashboard' && 'Career Dashboard'}
            {activeTab === 'applications' && 'All Applications'}
            {activeTab === 'add' && (editingId ? 'Edit Application' : 'Add New Application')}
          </h2>
          {activeTab !== 'add' && (
            <button
              className="btn btn-primary"
              onClick={() => {
                setEditingId(null);
                setForm(INITIAL_FORM);
                setActiveTab('add');
              }}
            >
              + Add Application
            </button>
          )}
        </div>

        {message.text && (
          <div className={`alert ${message.type === 'error' ? 'alert-error' : 'alert-success'}`}>
            {message.text}
          </div>
        )}

        {activeTab === 'dashboard' && stats && (
          <>
            <div className="stats-grid">
              <div className="stat-card"><h3>Total</h3><p>{stats.totalApplications}</p></div>
              <div className="stat-card" style={{ borderTopColor: '#0284c7' }}><h3>Applied</h3><p>{stats.applied}</p></div>
              <div className="stat-card" style={{ borderTopColor: '#d97706' }}><h3>Assessment</h3><p>{stats.assessment}</p></div>
              <div className="stat-card" style={{ borderTopColor: '#7c3aed' }}><h3>Interviews</h3><p>{stats.interviews}</p></div>
              <div className="stat-card" style={{ borderTopColor: '#16a34a' }}><h3>Selected</h3><p>{stats.selected}</p></div>
              <div className="stat-card" style={{ borderTopColor: '#dc2626' }}><h3>Rejected</h3><p>{stats.rejected}</p></div>
              <div className="stat-card" style={{ borderTopColor: '#059669' }}><h3>Offers</h3><p>{stats.offersReceived}</p></div>
            </div>

            <div className="card">
              <h3 style={{ marginBottom: '1rem' }}>Recent Applications</h3>
              {stats.recentApplications.length === 0 ? (
                <p style={{ color: '#64748b' }}>No applications yet. Click "+ Add Application" to begin!</p>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Company</th>
                      <th>Role</th>
                      <th>Location</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.recentApplications.map((app) => (
                      <tr key={app._id}>
                        <td><strong>{app.companyName}</strong></td>
                        <td>{app.jobTitle}</td>
                        <td>{app.location}</td>
                        <td><span className={getBadgeClass(app.status)}>{app.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}

        {activeTab === 'applications' && (
          <div className="card">
            <div className="filters">
              <input
                type="text"
                placeholder="Search company, role, location..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ flex: 1, minWidth: '220px' }}
              />
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="All">All Statuses</option>
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {applications.length === 0 ? (
              <p style={{ color: '#64748b' }}>No matching applications found.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Job Title</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th>Interview</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((app) => (
                    <tr key={app._id}>
                      <td><strong>{app.companyName}</strong></td>
                      <td>{app.jobTitle}</td>
                      <td>{app.jobType}</td>
                      <td><span className={getBadgeClass(app.status)}>{app.status}</span></td>
                      <td>
                        {app.interviewDate ? new Date(app.interviewDate).toLocaleDateString() : '-'}
                      </td>
                      <td className="actions">
                        <button className="btn btn-secondary" onClick={() => handleEdit(app)}>Edit</button>
                        <button className="btn btn-danger" onClick={() => handleDelete(app._id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTab === 'add' && (
          <div className="card">
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Company Name *</label>
                  <input name="companyName" value={form.companyName} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Job Title *</label>
                  <input name="jobTitle" value={form.jobTitle} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Location</label>
                  <input name="location" value={form.location} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>Job Type</label>
                  <select name="jobType" value={form.jobType} onChange={handleChange}>
                    <option>Internship</option>
                    <option>Full-Time</option>
                    <option>Part-Time</option>
                    <option>Contract</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select name="status" value={form.status} onChange={handleChange}>
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Application Date</label>
                  <input type="date" name="applicationDate" value={form.applicationDate} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>Interview Date</label>
                  <input type="date" name="interviewDate" value={form.interviewDate} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>Follow-up Date</label>
                  <input type="date" name="followUpDate" value={form.followUpDate} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>Job Link</label>
                  <input name="jobLink" value={form.jobLink} onChange={handleChange} placeholder="https://..." />
                </div>
              </div>
              <div className="form-group">
                <label>Notes</label>
                <textarea name="notes" rows="3" value={form.notes} onChange={handleChange} />
              </div>
              <button type="submit" className="btn btn-primary">
                {editingId ? 'Update Application' : 'Save Application'}
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;