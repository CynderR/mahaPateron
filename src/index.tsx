import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import { applyNativeAppClass } from './native/nativeChrome';
import { ensureWebStorage } from './utils/ensureWebStorage';
import App from './App';
import reportWebVitals from './reportWebVitals';

ensureWebStorage();
applyNativeAppClass();

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
