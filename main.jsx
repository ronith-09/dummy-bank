import React from 'react';
import './styles.css';
import ReactDOM from 'react-dom/client';
import DummyBankDashboard from './DummyBankDashboard.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <DummyBankDashboard onBack={() => {}} />
  </React.StrictMode>
);
