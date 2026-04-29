import React, { useEffect, useState, useContext } from 'react';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { AlertCircle, CheckCircle2, ClipboardList, Activity, Clock, MapPin, TrendingUp } from 'lucide-react';

const COLORS = ['#3b82f6', '#f59e0b', '#ef4444'];

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      if (user?.role === 'admin' || user?.role === 'supervisor') {
        try {
          const { data } = await api.get('/analytics');
          setStats(data);
        } catch (error) {
          console.error("Failed to fetch analytics", error);
        }
      }
      setLoading(false);
    };

    fetchAnalytics();
  }, [user]);

  if (loading) return (
    <div className="flex items-center justify-center h-full">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
    </div>
  );

  if (user?.role === 'worker') {
    return (
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Welcome back, {user.name}!</h2>
        <p className="text-gray-600 mb-8">Use the sidebar to report new safety incidents or check actions assigned to you.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-primary-50 p-6 rounded-xl border border-primary-100">
            <h3 className="text-lg font-semibold text-primary-800 flex items-center mb-2">
              <AlertCircle className="w-5 h-5 mr-2" /> Report an Incident
            </h3>
            <p className="text-primary-600 mb-4 text-sm">See a hazard? Report it immediately to keep the workplace safe.</p>
            <a href="/incidents/new" className="inline-block bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-700 transition">
              New Report
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Safety Overview</h2>
          <p className="text-gray-500 text-sm">Real-time health and safety metrics</p>
        </div>
        <div className="bg-white p-2 rounded-lg border border-gray-200 shadow-sm flex items-center space-x-2 text-xs font-medium text-gray-500">
          <Activity className="w-4 h-4 text-green-500 animate-pulse" />
          <span>System Live</span>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
              <ClipboardList className="w-6 h-6" />
            </div>
            <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-full">Total</span>
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{stats?.totalIncidents || 0}</p>
            <p className="text-xs text-gray-500 font-medium">Recorded incidents</p>
          </div>
        </div>
        
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2.5 bg-yellow-50 text-yellow-600 rounded-xl">
              <AlertCircle className="w-6 h-6" />
            </div>
            <span className="text-xs font-medium text-yellow-600 bg-yellow-50 px-2 py-1 rounded-full">Open</span>
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{stats?.openIncidents || 0}</p>
            <p className="text-xs text-gray-500 font-medium">Pending & In Progress</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2.5 bg-green-50 text-green-600 rounded-xl">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">Resolved</span>
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{stats?.resolvedIncidents || 0}</p>
            <p className="text-xs text-gray-500 font-medium">Successfully closed</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2.5 bg-red-50 text-red-600 rounded-xl">
              <Clock className="w-6 h-6" />
            </div>
            <span className="text-xs font-medium text-red-600 bg-red-50 px-2 py-1 rounded-full">Overdue</span>
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{stats?.overdueActions || 0}</p>
            <p className="text-xs text-gray-500 font-medium">Past deadline</p>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Line Chart: Incidents Over Time */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-800">Incident Trends</h3>
            <div className="text-xs text-gray-400 flex items-center">
              <TrendingUp className="w-3 h-3 mr-1" /> Last 4 months
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats?.incidentsOverTime || []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Line type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={3} dot={{ r: 6, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart: Severity Distribution */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-6">Severity Breakdown</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats?.severityDistribution?.map(d => ({ name: d._id, value: d.count })) || []}
                  cx="50%"
                  cy="45%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={8}
                  dataKey="value"
                >
                  {(stats?.severityDistribution || []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} cornerRadius={4} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                <Legend verticalAlign="bottom" iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Smart Insights Section */}
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 p-6 rounded-3xl shadow-xl text-white">
          <h3 className="text-lg font-semibold mb-6 flex items-center">
            <TrendingUp className="w-5 h-5 mr-2 text-primary-400" /> Smart AI Insights
          </h3>
          <div className="space-y-4">
            {stats?.smartInsights?.map((insight, index) => (
              <div key={index} className="bg-white/10 p-4 rounded-2xl backdrop-blur-sm border border-white/10 flex items-start">
                <div className="p-2 bg-primary-500/20 rounded-lg mr-3 flex-shrink-0">
                  <Activity className="w-4 h-4 text-primary-300" />
                </div>
                <p className="text-sm font-medium leading-relaxed">{insight}</p>
              </div>
            ))}
            {(!stats?.smartInsights || stats.smartInsights.length === 0) && (
              <p className="text-gray-400 text-sm italic">Analyzing data for insights...</p>
            )}
          </div>
        </div>

        {/* Bar Chart: Incidents by Location */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-6 flex items-center">
            <MapPin className="w-5 h-5 mr-2 text-primary-500" /> Incidents by Zone
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={stats?.locationDistribution?.map(d => ({ name: d._id.split(',')[0], count: d.count })) || []}>
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f3f4f6" />
                <XAxis type="number" axisLine={false} tickLine={false} hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#4b5563', fontSize: 11 }} width={80} />
                <Tooltip cursor={{ fill: '#f9fafb' }} contentStyle={{ borderRadius: '12px', border: 'none' }} />
                <Bar dataKey="count" fill="#6366f1" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity Feed */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-800 flex items-center">
              <Clock className="w-5 h-5 mr-2 text-primary-500" /> Activity Feed
            </h3>
            <a href="/incidents" className="text-xs font-bold text-primary-600 hover:text-primary-700">View All</a>
          </div>
          <div className="space-y-4">
            {stats?.recentIncidents?.map((incident) => (
              <div key={incident._id} className="flex items-start group">
                <div className={`mt-1 h-2.5 w-2.5 rounded-full flex-shrink-0 ${incident.severity === 'High' ? 'bg-red-500 ring-4 ring-red-50' : incident.severity === 'Medium' ? 'bg-orange-500 ring-4 ring-orange-50' : 'bg-blue-500 ring-4 ring-blue-50'}`}></div>
                <div className="ml-4 flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-bold text-gray-900 group-hover:text-primary-600 transition-colors">{incident.title}</p>
                    <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wider">{new Date(incident.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-gray-500">Reported in <span className="font-medium text-gray-700">{incident.location.split(',')[0]}</span></p>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${incident.status === 'Resolved' ? 'bg-green-50 text-green-700 border-green-100' : 'bg-yellow-50 text-yellow-700 border-yellow-100'}`}>
                      {incident.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
            {(!stats?.recentIncidents || stats.recentIncidents.length === 0) && (
              <p className="text-sm text-gray-500 text-center py-8 bg-gray-50 rounded-2xl border border-dashed border-gray-200">No recent activity detected.</p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
