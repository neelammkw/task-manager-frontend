import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';
import Spinner from './components/Spinner';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('All');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem('token') || '';

  const headers = token ? { Authorization: 'Bearer ' + token } : {};

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/api/tasks`, { headers });
      setTasks(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const addTask = async () => {
    if (!title.trim()) {
      toast.error('Title is required');
      return;
    }
    setLoading(true);
    try {
      const res = await axios.post(`${API}/api/tasks`, { title: title.trim(), description: description.trim() }, { headers });
      setTasks(prev => [res.data, ...prev]);
      setTitle(''); setDescription('');
      toast.success('Task added');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add task');
    } finally {
      setLoading(false);
    }
  };

  const markCompleted = async (id) => {
    setLoading(true);
    try {
      const res = await axios.put(`${API}/api/tasks/${id}`, { status: 'Completed' }, { headers });
      setTasks(prev => prev.map(t => t._id === id ? res.data : t));
      toast.success('Marked completed');
    } catch (err) {
      toast.error('Failed to update');
    } finally {
      setLoading(false);
    }
  };

  const deleteTask = async (id) => {
    if (!confirm('Delete this task?')) return;
    setLoading(true);
    try {
      await axios.delete(`${API}/api/tasks/${id}`, { headers });
      setTasks(prev => prev.filter(t => t._id !== id));
      toast.success('Task deleted');
    } catch (err) {
      toast.error('Failed to delete');
    } finally {
      setLoading(false);
    }
  };

  const filtered = tasks.filter(t => filter === 'All' ? true : t.status === filter);

  return (
    <div className="min-h-screen bg-gradient-to-r from-indigo-50 to-white p-6">
      <Toaster position="top-center" reverseOrder={false} />
      <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-lg p-6 fade-in">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h1 className="text-3xl font-bold">Todo Manager</h1>
            <p className="text-sm text-gray-500">Nice UI with toasts & loading states</p>
          </div>
        </div>

        <div className="mb-4">
          <input className="w-full p-3 mb-2 border rounded-lg" placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} />
          <textarea className="w-full p-3 mb-2 border rounded-lg" placeholder="Description (optional)" value={description} onChange={e => setDescription(e.target.value)} />
          <div className="flex items-center gap-3">
            <button onClick={addTask} className="px-4 py-2 bg-gradient-to-r from-green-500 to-teal-400 text-white rounded-lg shadow">
              Add Task
            </button>
            {loading && <Spinner size={6} />}
          </div>
        </div>

        <div className="flex gap-2 items-center my-4">
          {['All','Pending','Completed'].map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1 rounded-full ${filter===f ? 'bg-indigo-600 text-white' : 'bg-gray-100'}`}>
              {f}
            </button>
          ))}
          <div className="ml-auto text-sm text-gray-500">{tasks.length} tasks</div>
        </div>

        {loading && tasks.length === 0 ? (
          <div className="flex justify-center p-6"><Spinner size={8} /></div>
        ) : (
          <ul className="space-y-3">
            {filtered.map(task => (
              <li key={task._id} className="p-4 border rounded-xl flex justify-between items-start bg-white hover:shadow-md">
                <div>
                  <div className="flex items-center gap-3">
                    <h3 className={`text-lg font-semibold ${task.status === 'Completed' ? 'line-through text-gray-400' : ''}`}>{task.title}</h3>
                    <span className={`text-xs px-2 py-1 rounded-full ${task.status === 'Completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                      {task.status}
                    </span>
                  </div>
                  {task.description && <p className="text-sm text-gray-600 mt-1">{task.description}</p>}
                  <p className="text-xs mt-2 text-gray-400">Created: {new Date(task.createdAt).toLocaleString()}</p>
                </div>
                <div className="flex flex-col gap-2">
                  {task.status !== 'Completed' && (
                    <button onClick={() => markCompleted(task._id)} className="px-3 py-1 bg-blue-600 text-white rounded-md text-sm">Mark Completed</button>
                  )}
                  <button onClick={() => deleteTask(task._id)} className="px-3 py-1 bg-red-500 text-white rounded-md text-sm">Delete</button>
                </div>
              </li>
            ))}
          </ul>
        )}

      </div>
    </div>
  );
}
