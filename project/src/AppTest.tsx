import React from 'react';

function AppTest() {
  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>Burger House POS - Test Page</h1>
      <p>If you can see this, React is working!</p>
      <p>Backend API: <a href="http://localhost:4001" target="_blank">http://localhost:4001</a></p>
      <p>Frontend: <a href="http://localhost:5173" target="_blank">http://localhost:5173</a></p>
      
      <div style={{ marginTop: '20px' }}>
        <h2>Test API Connection</h2>
        <button onClick={async () => {
          try {
            const response = await fetch('http://localhost:4001/api/products');
            const data = await response.json();
            alert('API Working! Products: ' + data.length);
          } catch (error) {
            alert('API Error: ' + error.message);
          }
        }}>
          Test Products API
        </button>
      </div>
    </div>
  );
}

export default AppTest;
