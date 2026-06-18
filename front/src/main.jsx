import { StrictMode, Component } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, info) {
    console.error('React Error Boundary caught:', error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '40px', fontFamily: 'monospace', background: '#1e1e1e', color: '#f87171', minHeight: '100vh' }}>
          <h1 style={{ color: '#f87171', marginBottom: '16px' }}>⚠ Application Crashed</h1>
          <p style={{ color: '#fbbf24', marginBottom: '12px' }}>{this.state.error?.message}</p>
          <pre style={{ whiteSpace: 'pre-wrap', color: '#94a3b8', fontSize: '12px' }}>{this.state.error?.stack}</pre>
          <a href="/" onClick={() => localStorage.removeItem('token')}
            style={{ display: 'inline-block', textDecoration: 'none', marginTop: '24px', padding: '10px 20px', background: '#4f46e5', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '6px' }}>
            Clear Session & Reload
          </a>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </BrowserRouter>
  </StrictMode>,
)
