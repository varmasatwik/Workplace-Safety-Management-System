import React, { useState } from 'react';
import { BookOpen, FileText, Download, ShieldCheck } from 'lucide-react';

const Guidelines = () => {
  const [activeTab, setActiveTab] = useState('protocols');

  // Dummy guidelines data
  const guidelines = {
    protocols: [
      { id: 1, title: 'Emergency Evacuation Procedure', description: 'Step-by-step guide for safely evacuating the building during a fire or earthquake.', date: '2025-01-15', category: 'Emergency' },
      { id: 2, title: 'Hazardous Material Handling (Hazmat)', description: 'Proper protocols for moving, storing, and disposing of chemical agents.', date: '2025-02-20', category: 'Chemical' },
      { id: 3, title: 'Heavy Machinery Operation Safety', description: 'Mandatory checks before operating forklifts or cranes on site.', date: '2025-03-05', category: 'Equipment' },
    ],
    manuals: [
      { id: 4, title: 'Employee Safety Handbook 2025', size: '2.4 MB', format: 'PDF' },
      { id: 5, title: 'First Aid Kit Usage Guide', size: '1.1 MB', format: 'PDF' },
      { id: 6, title: 'Ergonomics in the Workplace', size: '3.5 MB', format: 'PDF' },
    ]
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center">
            <ShieldCheck className="w-6 h-6 mr-2 text-primary-600" />
            Safety Guidelines & Resources
          </h2>
          <p className="text-gray-600 mt-1">Access important workplace safety manuals and protocols.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('protocols')}
            className={`${
              activeTab === 'protocols'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center transition-colors`}
          >
            <BookOpen className="w-4 h-4 mr-2" />
            Standard Operating Protocols
          </button>
          <button
            onClick={() => setActiveTab('manuals')}
            className={`${
              activeTab === 'manuals'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center transition-colors`}
          >
            <FileText className="w-4 h-4 mr-2" />
            Manuals & Handbooks
          </button>
        </nav>
      </div>

      {/* Content */}
      <div className="mt-6">
        {activeTab === 'protocols' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {guidelines.protocols.map(protocol => (
              <div key={protocol.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {protocol.category}
                    </span>
                    <span className="text-xs text-gray-500">{new Date(protocol.date).toLocaleDateString()}</span>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{protocol.title}</h3>
                  <p className="text-gray-600 text-sm mb-6">{protocol.description}</p>
                  <button className="text-primary-600 font-medium text-sm hover:text-primary-700 hover:underline">
                    Read Protocol &rarr;
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <ul className="divide-y divide-gray-200">
              {guidelines.manuals.map(manual => (
                <li key={manual.id} className="p-6 flex items-center justify-between hover:bg-gray-50 transition-colors">
                  <div className="flex items-center">
                    <div className="p-3 bg-red-50 text-red-600 rounded-lg mr-4">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="text-md font-bold text-gray-900">{manual.title}</h4>
                      <p className="text-sm text-gray-500">{manual.format} • {manual.size}</p>
                    </div>
                  </div>
                  <button className="inline-flex items-center p-2 border border-gray-300 rounded-lg shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none transition-colors" title="Download">
                    <Download className="w-5 h-5" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default Guidelines;
