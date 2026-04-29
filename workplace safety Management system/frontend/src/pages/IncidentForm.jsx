import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { UploadCloud, MapPin, X, AlertTriangle, Info, ShieldAlert } from 'lucide-react';

const IncidentForm = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    severity: 'Low',
  });
  const [imagePreview, setImagePreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const payload = { 
        ...formData, 
        mediaUrl: imagePreview || 'https://example.com/mock-image.jpg' 
      };
      
      if (navigator.onLine) {
        await api.post('/incidents', payload);
      } else {
        const offlineIncidents = JSON.parse(localStorage.getItem('offlineIncidents') || '[]');
        offlineIncidents.push(payload);
        localStorage.setItem('offlineIncidents', JSON.stringify(offlineIncidents));
        alert('You are offline. Incident saved locally and will sync when online.');
      }
      
      navigate('/incidents');
    } catch (error) {
      console.error(error);
      alert('Failed to report incident.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        setFormData({
          ...formData,
          location: `Lat: ${position.coords.latitude.toFixed(4)}, Lng: ${position.coords.longitude.toFixed(4)}`
        });
      });
    }
  };

  const severityOptions = [
    { value: 'Low', label: 'Low Severity', icon: Info, color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200' },
    { value: 'Medium', label: 'Medium Severity', icon: AlertTriangle, color: 'text-yellow-600', bg: 'bg-yellow-50', border: 'border-yellow-200' },
    { value: 'High', label: 'High Severity', icon: ShieldAlert, color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200' },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center space-x-3 mb-2">
        <div className="p-2 bg-primary-100 rounded-lg">
          <ShieldAlert className="w-6 h-6 text-primary-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Report Safety Incident</h2>
          <p className="text-sm text-gray-500">Provide details of the hazard or accident observed.</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <form onSubmit={handleSubmit} className="p-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Incident Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Oil Spill in Corridor B"
                  value={formData.title}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                  className="block w-full border-gray-200 rounded-xl shadow-sm py-3 px-4 focus:ring-primary-500 focus:border-primary-500 text-sm transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Description</label>
                <textarea
                  required
                  rows={5}
                  placeholder="Describe the incident in detail..."
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  className="block w-full border-gray-200 rounded-xl shadow-sm py-3 px-4 focus:ring-primary-500 focus:border-primary-500 text-sm transition-all"
                />
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Severity Level</label>
                <div className="grid grid-cols-1 gap-3">
                  {severityOptions.map((opt) => (
                    <label 
                      key={opt.value}
                      className={`flex items-center p-3 rounded-xl border-2 cursor-pointer transition-all ${
                        formData.severity === opt.value 
                          ? `${opt.border} ${opt.bg} ring-2 ring-primary-500/20` 
                          : 'border-gray-50 bg-gray-50/50 hover:bg-gray-50 hover:border-gray-100'
                      }`}
                    >
                      <input 
                        type="radio" 
                        name="severity" 
                        className="sr-only" 
                        value={opt.value} 
                        checked={formData.severity === opt.value}
                        onChange={(e) => setFormData({...formData, severity: e.target.value})}
                      />
                      <opt.icon className={`w-5 h-5 mr-3 ${opt.color}`} />
                      <span className={`text-sm font-bold ${formData.severity === opt.value ? opt.color : 'text-gray-500'}`}>
                        {opt.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Location</label>
                <div className="relative flex items-center">
                  <div className="absolute left-4 text-gray-400">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <input
                    type="text"
                    required
                    value={formData.location}
                    onChange={e => setFormData({...formData, location: e.target.value})}
                    className="block w-full pl-11 pr-24 py-3 border-gray-200 rounded-xl shadow-sm focus:ring-primary-500 focus:border-primary-500 text-sm"
                    placeholder="Identify location..."
                  />
                  <button
                    type="button"
                    onClick={getLocation}
                    className="absolute right-2 bg-gray-900 text-white text-[10px] font-bold py-1.5 px-3 rounded-lg hover:bg-black transition-colors"
                  >
                    GET GPS
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-50 pt-8">
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 text-center">Visual Evidence</label>
            
            {imagePreview ? (
              <div className="relative w-full h-64 rounded-3xl overflow-hidden shadow-inner group">
                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <button 
                    type="button" 
                    onClick={removeImage}
                    className="bg-red-500 text-white p-3 rounded-full hover:bg-red-600 transition-transform hover:scale-110"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>
            ) : (
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-48 border-2 border-dashed border-gray-200 rounded-3xl flex flex-col items-center justify-center space-y-3 hover:bg-gray-50 hover:border-primary-300 transition-all cursor-pointer group"
              >
                <div className="p-4 bg-gray-50 rounded-2xl group-hover:bg-primary-50 transition-colors">
                  <UploadCloud className="w-8 h-8 text-gray-400 group-hover:text-primary-500" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-bold text-gray-600">Drop your file here, or <span className="text-primary-600">browse</span></p>
                  <p className="text-xs text-gray-400 mt-1">Supports JPG, PNG up to 10MB</p>
                </div>
                <input 
                  type="file" 
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden" 
                  accept="image/*" 
                />
              </div>
            )}
          </div>

          <div className="pt-4 flex items-center justify-between border-t border-gray-50 mt-8">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="text-sm font-bold text-gray-400 hover:text-gray-600 transition-colors"
            >
              Discard Report
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-8 py-3 bg-primary-600 text-white rounded-xl font-bold shadow-lg shadow-primary-200 hover:bg-primary-700 hover:shadow-xl transition-all disabled:opacity-50"
            >
              {isSubmitting ? 'Sending...' : 'Submit Incident Report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default IncidentForm;
