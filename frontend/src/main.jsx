import React from 'react';
import ReactDOM from 'react-dom/client'; 
import App from './app.jsx';
import './input.css';
// Import module đăng ký Service Worker để bật tính năng PWA
import * as serviceWorkerRegistration from './serviceWorkerRegistration'; 

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* Component chính chứa logic quét và các trang quản trị */}
    <App /> 
  </React.StrictMode>,
);

serviceWorkerRegistration.register();