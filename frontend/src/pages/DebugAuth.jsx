import React, { useState } from 'react';

export default function DebugAuth() {
  const [info, setInfo] = useState('');

  const checkLocalStorage = () => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    const role = localStorage.getItem('role');
    const username = localStorage.getItem('username');

    const result = `
Local Storage Contents:
- Token: ${token ? token.substring(0, 50) + '...' : 'NOT FOUND'}
- User: ${user || 'NOT FOUND'}
- Role: ${role || 'NOT FOUND'}
- Username: ${username || 'NOT FOUND'}

Token starts with: ${token ? token.substring(0, 20) : 'N/A'}
    `;
    
    setInfo(result);
    console.log('LocalStorage Debug:', { token, user, role, username });
  };

  const clearStorage = () => {
    localStorage.clear();
    setInfo('Local Storage cleared! Please login again.');
    console.log('Local storage cleared');
  };

  const testAPI = async () => {
    const token = localStorage.getItem('token');
    
    try {
      const response = await fetch('http://localhost:8080/api/achievements/my', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setInfo(`✅ API Success! Found ${data.length} achievements:\n${JSON.stringify(data, null, 2)}`);
      } else {
        const error = await response.text();
        setInfo(`❌ API Error (${response.status}): ${error}`);
      }
    } catch (error) {
      setInfo(`❌ Network Error: ${error.message}`);
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'monospace' }}>
      <h1>AchieveHub Auth Debugger</h1>
      
      <div style={{ marginTop: '20px' }}>
        <button onClick={checkLocalStorage} style={{ marginRight: '10px', padding: '10px' }}>
          Check LocalStorage
        </button>
        <button onClick={clearStorage} style={{ marginRight: '10px', padding: '10px', background: 'red', color: 'white' }}>
          Clear LocalStorage
        </button>
        <button onClick={testAPI} style={{ padding: '10px', background: 'green', color: 'white' }}>
          Test API Call
        </button>
      </div>

      <pre style={{ 
        marginTop: '20px', 
        padding: '20px', 
        background: '#f0f0f0', 
        border: '1px solid #ccc',
        whiteSpace: 'pre-wrap',
        wordWrap: 'break-word'
      }}>
        {info || 'Click a button to see debug info...'}
      </pre>

      <div style={{ marginTop: '20px', padding: '20px', background: '#fffacd', border: '1px solid #ffd700' }}>
        <h3>Test Credentials:</h3>
        <p><strong>Username:</strong> student1</p>
        <p><strong>Password:</strong> password123</p>
        <p><a href="/login">Go to Login Page</a></p>
      </div>
    </div>
  );
}
