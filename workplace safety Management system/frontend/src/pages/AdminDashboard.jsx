import React, { useEffect, useState, useContext } from 'react';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import { Users, Activity, Clock, Shield, Plus, Edit2, Trash2, X } from 'lucide-react';

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const [workers, setWorkers] = useState([]);
  const [activeUsers, setActiveUsers] = useState([]);
  const [loginHistory, setLoginHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({ _id: '', name: '', email: '', password: '', role: 'worker' });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [usersRes, activeRes, historyRes] = await Promise.all([
        api.get('/admin/users'),
        api.get('/admin/active'),
        api.get('/admin/history')
      ]);
      setWorkers(usersRes.data);
      setActiveUsers(activeRes.data);
      setLoginHistory(historyRes.data);
    } catch (error) {
      console.error("Failed to fetch admin data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleOpenModal = (worker = null) => {
    if (worker) {
      setEditMode(true);
      setFormData({ _id: worker._id, name: worker.name, email: worker.email, password: '', role: worker.role });
    } else {
      setEditMode(false);
      setFormData({ _id: '', name: '', email: '', password: '', role: 'worker' });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editMode) {
        await api.put(`/admin/users/${formData._id}`, formData);
      } else {
        await api.post('/admin/users', formData);
      }
      setShowModal(false);
      fetchData();
    } catch (error) {
      console.error("Failed to save user", error);
      alert(error.response?.data?.message || "Error saving user");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      try {
        await api.delete(`/admin/users/${id}`);
        fetchData();
      } catch (error) {
        console.error("Failed to delete user", error);
      }
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-full">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
    </div>
  );

  return (
    <div className="bg-gray-900 text-gray-100 min-h-screen p-8 rounded-3xl font-sans">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-black tracking-tight text-white flex items-center">
            <Shield className="w-8 h-8 mr-3 text-blue-500" /> Admin Control Center
          </h2>
          <p className="text-gray-400 mt-2 text-sm font-medium">Manage system access, roles, and monitor user activity</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-blue-500/30 transition-all flex items-center"
        >
          <Plus className="w-4 h-4 mr-2" /> New User
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Workers List Section */}
        <div className="lg:col-span-2 bg-gray-800 rounded-2xl border border-gray-700 shadow-xl overflow-hidden">
          <div className="p-6 border-b border-gray-700 flex justify-between items-center bg-gray-800/50">
            <h3 className="text-lg font-bold text-white flex items-center">
              <Users className="w-5 h-5 mr-2 text-blue-400" /> User Directory
            </h3>
            <span className="bg-blue-500/20 text-blue-400 text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider">
              {workers.length} Total
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-800 text-gray-400 text-xs uppercase tracking-widest border-b border-gray-700">
                  <th className="p-4 font-bold">Name</th>
                  <th className="p-4 font-bold">Role</th>
                  <th className="p-4 font-bold">Email</th>
                  <th className="p-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700 text-sm">
                {workers.map(worker => (
                  <tr key={worker._id} className="hover:bg-gray-700/50 transition-colors">
                    <td className="p-4 font-medium text-white">{worker.name}</td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 text-[10px] font-black uppercase rounded-full tracking-wider
                        ${worker.role === 'admin' ? 'bg-red-500/20 text-red-400' : 
                          worker.role === 'supervisor' ? 'bg-yellow-500/20 text-yellow-400' : 
                          'bg-green-500/20 text-green-400'}`}>
                        {worker.role}
                      </span>
                    </td>
                    <td className="p-4 text-gray-400">{worker.email}</td>
                    <td className="p-4 text-right flex justify-end space-x-2">
                      <button onClick={() => handleOpenModal(worker)} className="p-2 bg-gray-700 text-blue-400 rounded-lg hover:bg-gray-600 hover:text-blue-300 transition-colors">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(worker._id)} className="p-2 bg-gray-700 text-red-400 rounded-lg hover:bg-gray-600 hover:text-red-300 transition-colors" disabled={worker._id === user._id}>
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Active Users & History */}
        <div className="space-y-8">
          
          {/* Active Users */}
          <div className="bg-gray-800 rounded-2xl border border-gray-700 shadow-xl overflow-hidden">
            <div className="p-5 border-b border-gray-700 flex justify-between items-center bg-gray-800/50">
              <h3 className="text-base font-bold text-white flex items-center">
                <Activity className="w-4 h-4 mr-2 text-green-400" /> Active Sessions
              </h3>
              <span className="flex h-2.5 w-2.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
              </span>
            </div>
            <div className="p-5 space-y-4 max-h-60 overflow-y-auto">
              {activeUsers.length === 0 ? (
                <p className="text-gray-500 text-sm text-center">No active users</p>
              ) : (
                activeUsers.map(u => (
                  <div key={u._id} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-xs font-black text-gray-300">
                        {u.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-200 leading-tight">{u.name}</p>
                        <p className="text-xs text-gray-500">{u.role}</p>
                      </div>
                    </div>
                    <span className="text-[10px] text-gray-500 bg-gray-700 px-2 py-0.5 rounded uppercase tracking-wider">Online</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Login History */}
          <div className="bg-gray-800 rounded-2xl border border-gray-700 shadow-xl overflow-hidden">
            <div className="p-5 border-b border-gray-700 bg-gray-800/50">
              <h3 className="text-base font-bold text-white flex items-center">
                <Clock className="w-4 h-4 mr-2 text-purple-400" /> Recent Logins
              </h3>
            </div>
            <div className="p-0 max-h-96 overflow-y-auto">
              <div className="divide-y divide-gray-700">
                {loginHistory.map(history => (
                  <div key={history._id} className="p-4 hover:bg-gray-700/30 transition-colors">
                    <div className="flex justify-between items-start mb-1">
                      <p className="text-sm font-bold text-gray-200">{history.user?.name || 'Unknown User'}</p>
                      <span className="text-[10px] text-gray-500">
                        {new Date(history.loginTime).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-xs text-green-400 flex items-center">
                        <Activity className="w-3 h-3 mr-1" /> {new Date(history.loginTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </span>
                      {history.logoutTime ? (
                        <span className="text-xs text-gray-500 flex items-center">
                          <Clock className="w-3 h-3 mr-1" /> {new Date(history.logoutTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </span>
                      ) : (
                        <span className="text-[10px] bg-green-500/10 text-green-400 px-1.5 py-0.5 rounded uppercase font-black">Active</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* User Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 border border-gray-700 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-700 flex justify-between items-center bg-gray-800/80">
              <h3 className="text-lg font-black text-white">{editMode ? 'Edit User' : 'Add New User'}</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Full Name</label>
                <input 
                  type="text" name="name" value={formData.name} onChange={handleInputChange} required
                  className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                  placeholder="e.g. Jane Doe"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Email Address</label>
                <input 
                  type="email" name="email" value={formData.email} onChange={handleInputChange} required
                  className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                  placeholder="jane@company.com"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Password {editMode && <span className="text-gray-600 normal-case">(Leave blank to keep current)</span>}</label>
                <input 
                  type="password" name="password" value={formData.password} onChange={handleInputChange} required={!editMode}
                  className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                  placeholder="••••••••"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">System Role</label>
                <select 
                  name="role" value={formData.role} onChange={handleInputChange}
                  className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                >
                  <option value="worker">Worker</option>
                  <option value="supervisor">Supervisor</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="pt-4 flex justify-end space-x-3">
                <button type="button" onClick={() => setShowModal(false)} className="px-5 py-2.5 rounded-xl text-sm font-bold text-gray-300 hover:text-white hover:bg-gray-700 transition-colors">
                  Cancel
                </button>
                <button type="submit" className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-blue-500/30 transition-all">
                  {editMode ? 'Save Changes' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
