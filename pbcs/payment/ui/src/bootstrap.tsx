import React from 'react';
import ReactDOM from 'react-dom/client';
import PaymentPanel from './components/PaymentPanel';

const root = ReactDOM.createRoot(document.getElementById('root')!);
root.render(
  <React.StrictMode>
    <PaymentPanel />
  </React.StrictMode>,
);
