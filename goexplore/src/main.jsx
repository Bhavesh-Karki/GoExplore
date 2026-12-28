import React from 'react';
import ReactDOM from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import './index.css';
import './App.css';
import App from './App.jsx';
import { BrowserRouter } from 'react-router-dom';
import { DestinationsProvider } from './context/DestinationsContext';

const basename = import.meta.env.BASE_URL.replace(/\/+$/, '') || '/';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <BrowserRouter basename={basename}>
    <DestinationsProvider>
      <App />
    </DestinationsProvider>
  </BrowserRouter>
);