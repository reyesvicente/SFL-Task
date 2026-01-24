import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

const TaskList = () => {
  const { user } = useAuth();
  const storageKey = user ? `vibe-tasks-${user.username}` : 'vibe-tasks-guest';

  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState('');

  // Load tasks whenever the user (storage key) changes
  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    setTasks(saved ? JSON.parse(saved) : []);
  }, [storageKey]);

  // Save tasks whenever they change
  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
  }, [tasks, storageKey]);

  const addTask = (e) => {
    e.preventDefault();
    if (!newTask.trim()) return;

    setTasks([...tasks, { id: Date.now(), text: newTask, completed: false }]);
    setNewTask('');
  };

  const toggleTask = (id) => {
    setTasks(tasks.map(t =>
      t.id === id ? { ...t, completed: !t.completed } : t
    ));
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  return (
    <div className="glass-panel" style={{ height: '100%', minWidth: '300px', display: 'flex', flexDirection: 'column' }}>
      <h3 style={{ marginBottom: '1.5rem', fontWeight: '400', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <span style={{ fontSize: '1.2rem' }}>📝</span> Session Goals
      </h3>

      <form onSubmit={addTask} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <input
          type="text"
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          placeholder="I want to achieve..."
          style={{
            flex: 1,
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid var(--glass-border)',
            padding: '0.75rem',
            borderRadius: '12px',
            color: 'white',
            outline: 'none',
            fontFamily: 'inherit'
          }}
        />
        <button type="submit" className="btn-icon" style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'var(--primary-color)' }}>
          +
        </button>
      </form>

      <ul style={{ listStyle: 'none', overflowY: 'auto', flex: 1, paddingRight: '0.5rem' }}>
        {tasks.map(task => (
          <li
            key={task.id}
            className="fade-in"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.75rem',
              background: 'rgba(255,255,255,0.03)',
              marginBottom: '0.5rem',
              borderRadius: '8px',
              transition: 'all 0.2s ease',
              opacity: task.completed ? 0.5 : 1
            }}
          >
            <div
              onClick={() => toggleTask(task.id)}
              style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', flex: 1 }}
            >
              <div style={{
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                border: task.completed ? 'none' : '2px solid var(--text-secondary)',
                background: task.completed ? 'var(--success-color)' : 'transparent',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                {task.completed && <span style={{ fontSize: '10px', color: '#000' }}>✓</span>}
              </div>
              <span style={{
                textDecoration: task.completed ? 'line-through' : 'none',
                color: task.completed ? 'var(--text-secondary)' : 'var(--text-primary)'
              }}>
                {task.text}
              </span>
            </div>
            <button
              onClick={() => deleteTask(task.id)}
              style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', opacity: 0.6 }}
            >
              ×
            </button>
          </li>
        ))}
        {tasks.length === 0 && (
          <li style={{ textAlign: 'center', color: 'var(--text-secondary)', fontStyle: 'italic', marginTop: '2rem' }}>
            No active tasks. <br /> Set a goal to stay focused.
          </li>
        )}
      </ul>
    </div>
  );
};

export default TaskList;
