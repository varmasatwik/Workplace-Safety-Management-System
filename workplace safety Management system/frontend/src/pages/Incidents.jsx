import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import { 
  Plus, 
  Search, 
  Filter, 
  Map as MapIcon, 
  List, 
  Download, 
  ChevronRight, 
  AlertCircle, 
  Calendar, 
  MapPin,
  FileText,
  Clock,
  MoreVertical
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

// Fix for default marker icons in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const Incidents = () => {
  const { user } = useContext(AuthContext);
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [severityFilter, setSeverityFilter] = useState('All');
  
  // View toggle
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'map'

  useEffect(() => {
    const fetchIncidents = async () => {
      try {
        const { data } = await api.get('/incidents');
        if (user?.role === 'worker') {
          setIncidents(data.filter(i => i.reportedBy._id === user._id));
        } else {
          setIncidents(data);
        }
      } catch (error) {
        console.error('Error fetching incidents', error);
      }
      setLoading(false);
    };

    fetchIncidents();
  }, [user]);

  const filteredIncidents = incidents.filter(incident => {
    const matchesSearch = incident.title.toLowerCase().includes(searchTerm.toLowerCase()) || incident.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || incident.status === statusFilter;
    const matchesSeverity = severityFilter === 'All' || incident.severity === severityFilter;
    return matchesSearch && matchesStatus && matchesSeverity;
  });

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Resolved': return 'bg-green-50 text-green-700 border-green-200';
      case 'In Progress': return 'bg-blue-50 text-blue-700 border-blue-200';
      default: return 'bg-yellow-50 text-yellow-700 border-yellow-200';
    }
  };

  const getSeverityStyle = (severity) => {
    switch (severity) {
      case 'High': return 'bg-red-50 text-red-700 border-red-200';
      case 'Medium': return 'bg-orange-50 text-orange-700 border-orange-200';
      default: return 'bg-green-50 text-green-700 border-green-200';
    }
  };

  const exportToCSV = () => {
    if (filteredIncidents.length === 0) return;
    const headers = ['ID,Title,Location,Severity,Status,Reported Date\n'];
    const csvContent = filteredIncidents.map(i => 
      `"${i._id}","${i.title}","${i.location}","${i.severity}","${i.status}","${new Date(i.createdAt).toLocaleDateString()}"`
    ).join('\n');
    
    const blob = new Blob([headers + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `safety_incidents_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToPDF = () => {
    if (filteredIncidents.length === 0) return;
    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.text('Workplace Safety Incident Report', 14, 22);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);
    
    const tableColumn = ["ID", "Title", "Location", "Severity", "Status", "Date"];
    const tableRows = [];

    filteredIncidents.forEach(i => {
      const rowData = [
        i._id.substring(i._id.length - 6),
        i.title,
        i.location.split(',')[0],
        i.severity,
        i.status,
        new Date(i.createdAt).toLocaleDateString()
      ];
      tableRows.push(rowData);
    });

    doc.autoTable({
      head: [tableColumn],
      body: tableRows,
      startY: 40,
      theme: 'grid',
      headStyles: { fillStyle: 'FDFDFD', textColor: [0, 0, 0], fontStyle: 'bold' }
    });

    doc.save(`safety_report_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const getCoordinates = (locationStr) => {
    if (locationStr.includes('Lat:')) {
      const parts = locationStr.split(',');
      const lat = parseFloat(parts[0].replace('Lat:', '').trim());
      const lng = parseFloat(parts[1].replace('Lng:', '').trim());
      if (!isNaN(lat) && !isNaN(lng)) return [lat, lng];
    }
    return [37.7749, -122.4194]; 
  };

  return (
    <div className="space-y-8">
      {/* Search and Filters Header */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-4">
        <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6">
          <div className="flex-1 w-full max-w-2xl">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by title, location, or keyword..."
                className="w-full pl-12 pr-4 py-3 bg-gray-50 border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-primary-500 transition-all text-sm font-medium"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
            <div className="flex bg-gray-100 p-1.5 rounded-2xl shadow-inner">
              <button
                onClick={() => setViewMode('list')}
                className={`px-4 py-2 rounded-xl flex items-center text-xs font-bold transition-all ${viewMode === 'list' ? 'bg-white text-primary-700 shadow-md' : 'text-gray-500 hover:text-gray-700'}`}
              >
                <List className="w-4 h-4 mr-2" /> List
              </button>
              <button
                onClick={() => setViewMode('map')}
                className={`px-4 py-2 rounded-xl flex items-center text-xs font-bold transition-all ${viewMode === 'map' ? 'bg-white text-primary-700 shadow-md' : 'text-gray-500 hover:text-gray-700'}`}
              >
                <MapIcon className="w-4 h-4 mr-2" /> Map
              </button>
            </div>
            
            <Link
              to="/incidents/new"
              className="px-6 py-3 bg-gray-900 text-white text-sm font-black rounded-2xl hover:bg-black transition-all shadow-lg shadow-gray-200 flex items-center"
            >
              <Plus className="w-5 h-5 mr-2" /> NEW REPORT
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-gray-50">
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Filters:</span>
          </div>
          
          <select 
            className="text-xs font-bold bg-white border border-gray-200 rounded-xl px-3 py-2 outline-none hover:border-primary-500 transition-colors"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="All">Status: All</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>

          <select 
            className="text-xs font-bold bg-white border border-gray-200 rounded-xl px-3 py-2 outline-none hover:border-primary-500 transition-colors"
            value={severityFilter}
            onChange={e => setSeverityFilter(e.target.value)}
          >
            <option value="All">Severity: All</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>

          <div className="flex-1"></div>

          <div className="flex items-center space-x-2">
            <button
              onClick={exportToCSV}
              className="px-4 py-2 text-[10px] font-black uppercase tracking-wider text-gray-600 hover:text-primary-600 transition-colors flex items-center"
            >
              <Download className="w-4 h-4 mr-1.5" /> CSV
            </button>
            <button
              onClick={exportToPDF}
              className="px-4 py-2 text-[10px] font-black uppercase tracking-wider text-gray-600 hover:text-primary-600 transition-colors flex items-center"
            >
              <FileText className="w-4 h-4 mr-1.5" /> PDF REPORT
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-48 bg-white rounded-3xl border border-gray-100 shadow-sm animate-pulse"></div>
          ))}
        </div>
      ) : viewMode === 'list' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredIncidents.length === 0 ? (
            <div className="col-span-full py-20 bg-white rounded-3xl border border-dashed border-gray-200 flex flex-col items-center justify-center text-center">
              <div className="p-6 bg-gray-50 rounded-full mb-4">
                <AlertCircle className="w-12 h-12 text-gray-300" />
              </div>
              <h3 className="text-xl font-black text-gray-900">No Incidents Found</h3>
              <p className="text-gray-500 max-w-xs mt-2 text-sm">We couldn't find any safety reports matching your current filter settings.</p>
              <button 
                onClick={() => {setSearchTerm(''); setStatusFilter('All'); setSeverityFilter('All');}}
                className="mt-6 text-sm font-bold text-primary-600 hover:underline"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            filteredIncidents.map((incident) => (
              <div key={incident._id} className="bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group overflow-hidden">
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex space-x-2">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border ${getSeverityStyle(incident.severity)}`}>
                        {incident.severity}
                      </span>
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border ${getStatusStyle(incident.status)}`}>
                        {incident.status}
                      </span>
                    </div>
                    <button className="p-2 text-gray-300 hover:text-gray-900 transition-colors">
                      <MoreVertical className="w-5 h-5" />
                    </button>
                  </div>

                  <h3 className="text-lg font-black text-gray-900 group-hover:text-primary-600 transition-colors line-clamp-1 mb-2">
                    {incident.title}
                  </h3>
                  
                  <div className="space-y-3 mb-6">
                    <div className="flex items-center text-xs text-gray-500">
                      <MapPin className="w-4 h-4 mr-2 text-primary-400" />
                      <span className="font-bold text-gray-700">{incident.location.split(',')[0]}</span>
                    </div>
                    <div className="flex items-center text-xs text-gray-400">
                      <Clock className="w-4 h-4 mr-2" />
                      {new Date(incident.createdAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
                    </div>
                  </div>

                  <div className="pt-5 border-t border-gray-50 flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="h-7 w-7 rounded-lg bg-gray-900 text-white flex items-center justify-center text-[10px] font-black uppercase mr-2 shadow-md shadow-gray-200">
                        {incident.reportedBy?.name?.charAt(0) || 'U'}
                      </div>
                      <span className="text-xs font-bold text-gray-900">{incident.reportedBy?.name || 'Anonymous'}</span>
                    </div>
                    <Link to={`/incidents/${incident._id}`} className="p-2 bg-gray-50 text-gray-400 rounded-xl hover:bg-primary-600 hover:text-white transition-all group/btn">
                      <ChevronRight className="w-5 h-5 group-hover/btn:translate-x-0.5 transition-transform" />
                    </Link>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        /* Map View */
        <div className="bg-white p-3 rounded-3xl border border-gray-200 shadow-2xl relative z-10 overflow-hidden" style={{ height: '700px' }}>
          <MapContainer center={[37.7749, -122.4194]} zoom={4} style={{ height: '100%', width: '100%', borderRadius: '1.5rem' }}>
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {filteredIncidents.filter(i => i.location.includes('Lat:')).map(incident => (
              <Marker key={incident._id} position={getCoordinates(incident.location)}>
                <Popup className="safety-popup">
                  <div className="p-2 max-w-[200px]">
                    <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase mb-2 inline-block border ${getSeverityStyle(incident.severity)}`}>
                      {incident.severity}
                    </span>
                    <h4 className="font-black text-sm text-gray-900 mb-1">{incident.title}</h4>
                    <p className="text-[10px] text-gray-500 line-clamp-2 mb-3">{incident.description}</p>
                    <div className="flex items-center text-[9px] text-gray-400 font-bold uppercase tracking-wider">
                      <MapPin className="w-3 h-3 mr-1 text-primary-500" /> {incident.location.split(',')[0]}
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      )}
    </div>
  );
};

export default Incidents;
