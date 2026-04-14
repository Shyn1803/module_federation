import React from 'react';
import ReactDOM from 'react-dom/client';
import OrderPanel from './components/OrderPanel';

const root = ReactDOM.createRoot(document.getElementById('root')!);
root.render(
  <React.StrictMode>
    <OrderPanel />
  </React.StrictMode>,
);
