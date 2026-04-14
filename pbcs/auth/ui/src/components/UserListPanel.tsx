import React, { useState, useEffect } from 'react';

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  createdAt: string;
}

const sdk = () => (window as any).__PBC_SDK__;

const UserListPanel: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await sdk().callAPI('auth', 'GET', '/auth/users');
        setUsers(data as User[]);
      } catch (err) {
        console.error('Failed to load users:', err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <div style={{ padding: 20, color: '#71717a' }}>Loading users...</div>;

  return (
    <div style={{ padding: '20px' }}>
      <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#e4e4e7', marginBottom: '16px' }}>User Management</h2>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #27272a' }}>
              <th style={thStyle}>Name</th>
              <th style={thStyle}>Email</th>
              <th style={thStyle}>Role</th>
              <th style={thStyle}>Registered</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} style={{ borderBottom: '1px solid #1e1e21' }}>
                <td style={tdStyle}>{u.name}</td>
                <td style={tdStyle}>{u.email}</td>
                <td style={tdStyle}>
                  <span style={{ padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600, background: u.role === 'admin' ? '#312e81' : '#1e1e21', color: u.role === 'admin' ? '#a5b4fc' : '#a1a1aa' }}>
                    {u.role.toUpperCase()}
                  </span>
                </td>
                <td style={tdStyle}>{new Date(u.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const thStyle: React.CSSProperties = { textAlign: 'left', padding: '10px 12px', color: '#a1a1aa', fontWeight: 600 };
const tdStyle: React.CSSProperties = { padding: '10px 12px', color: '#d4d4d8' };

export default UserListPanel;
