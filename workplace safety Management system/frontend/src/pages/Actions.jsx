import React, { useState, useEffect, useContext } from 'react';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import { Calendar, Clock, MoreVertical, Flag } from 'lucide-react';

const Actions = () => {
  const { user } = useContext(AuthContext);
  const [actions, setActions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActions = async () => {
      try {
        const { data } = await api.get('/actions');
        // Let's add a fake "priority" to actions since we didn't add it to the backend model yet.
        // In a real scenario, this would come from the API.
        const actionsWithPriority = data.map(a => ({
          ...a,
          priority: ['High', 'Medium', 'Low'][Math.floor(Math.random() * 3)]
        }));
        setActions(actionsWithPriority);
      } catch (error) {
        console.error('Error fetching actions', error);
      }
      setLoading(false);
    };

    fetchActions();
  }, []);

  const handleStatusChange = async (actionId, newStatus) => {
    try {
      await api.put(`/actions/${actionId}`, { status: newStatus });
      setActions(actions.map(a => a._id === actionId ? { ...a, status: newStatus } : a));
    } catch (error) {
      console.error('Error updating status', error);
      alert('Failed to update status');
    }
  };

  const columns = [
    { id: 'Pending', title: 'Pending', color: 'bg-gray-100', border: 'border-gray-200' },
    { id: 'In Progress', title: 'In Progress', color: 'bg-blue-50', border: 'border-blue-200' },
    { id: 'Completed', title: 'Completed', color: 'bg-green-50', border: 'border-green-200' }
  ];

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High': return 'text-red-600 bg-red-100';
      case 'Medium': return 'text-orange-600 bg-orange-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="h-[calc(100vh-10rem)] flex flex-col">
      {/* Action Board Header */}
      <div className="mb-4 flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-800">Action Board</h2>
        <div className="text-sm text-gray-500">
          Viewing {actions.length} assigned actions
        </div>
      </div>

      {loading ? (
        <div className="animate-pulse flex space-x-6 h-full">
          {[1, 2, 3].map(i => <div key={i} className="flex-1 bg-white rounded-xl border border-gray-200"></div>)}
        </div>
      ) : (
        <div className="flex-1 flex overflow-x-auto pb-4 space-x-6">
          {columns.map(column => {
            const columnActions = actions.filter(a => a.status === column.id);
            
            return (
              <div key={column.id} className={`flex flex-col w-80 min-w-[320px] rounded-2xl border ${column.border} ${column.color} shadow-sm overflow-hidden`}>
                <div className="p-4 border-b border-gray-200/50 flex justify-between items-center bg-white/50 backdrop-blur-sm">
                  <h3 className="font-semibold text-gray-800">{column.title}</h3>
                  <span className="bg-white text-gray-600 text-xs font-bold px-2 py-1 rounded-full shadow-sm">
                    {columnActions.length}
                  </span>
                </div>
                
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {columnActions.length === 0 ? (
                    <div className="text-center p-4 text-sm text-gray-400 border-2 border-dashed border-gray-200 rounded-xl">
                      Drop items here
                    </div>
                  ) : (
                    columnActions.map(action => (
                      <div key={action._id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-grab active:cursor-grabbing">
                        <div className="flex justify-between items-start mb-2">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getPriorityColor(action.priority)}`}>
                            <Flag className="w-3 h-3 mr-1" /> {action.priority}
                          </span>
                          <button className="text-gray-400 hover:text-gray-600">
                            <MoreVertical className="w-4 h-4" />
                          </button>
                        </div>
                        
                        <h4 className="font-medium text-gray-900 mb-1 text-sm leading-tight">
                          {action.incidentId?.title || 'Unknown Incident'}
                        </h4>
                        
                        <p className="text-xs text-gray-600 mb-4 line-clamp-2">
                          {action.description}
                        </p>
                        
                        <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-100">
                          <div className="flex items-center text-xs text-gray-500">
                            <Calendar className="w-3 h-3 mr-1" />
                            {new Date(action.deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                          </div>
                          <div className="h-6 w-6 rounded-full bg-primary-100 flex items-center justify-center text-[10px] text-primary-700 font-bold uppercase shadow-sm" title={action.assignedTo?.name}>
                            {action.assignedTo?.name?.charAt(0) || '?'}
                          </div>
                        </div>

                        {/* Status Quick Actions */}
                        <div className="mt-3 flex gap-2">
                          {column.id !== 'Pending' && (
                            <button 
                              onClick={() => handleStatusChange(action._id, 'Pending')}
                              className="flex-1 bg-gray-50 hover:bg-gray-100 text-gray-600 text-[10px] py-1 rounded border border-gray-200 transition"
                            >
                              Move to Pending
                            </button>
                          )}
                          {column.id !== 'In Progress' && (
                            <button 
                              onClick={() => handleStatusChange(action._id, 'In Progress')}
                              className="flex-1 bg-blue-50 hover:bg-blue-100 text-blue-700 text-[10px] py-1 rounded border border-blue-200 transition"
                            >
                              Start Progress
                            </button>
                          )}
                          {column.id !== 'Completed' && (
                            <button 
                              onClick={() => handleStatusChange(action._id, 'Completed')}
                              className="flex-1 bg-green-50 hover:bg-green-100 text-green-700 text-[10px] py-1 rounded border border-green-200 transition"
                            >
                              Mark Done
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Actions;
