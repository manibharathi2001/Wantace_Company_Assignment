import { Link, Navigate, Route, Routes } from 'react-router-dom';
import EstimatorPage from './pages/EstimatorPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminPanelPage from './pages/AdminPanelPage';
import { getStoredToken } from './api/client';

function ProtectedAdmin({ children }) {
  const token = getStoredToken();
  if (!token) return <Navigate to="/admin/login" replace />;
  return children;
}

export default function App() {
  return (
    <>
      <header className="site-header">
        <div className="container-wide">
          <h1>Northline Roofing & Exteriors</h1>
          <p>Columbus, OH · Free roof replacement estimate</p>
          <nav>
            <Link to="/">Get an estimate</Link>
            {' · '}
            <Link to="/admin">Owner panel</Link>
          </nav>
        </div>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<EstimatorPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/admin"
            element={
              <ProtectedAdmin>
                <AdminPanelPage />
              </ProtectedAdmin>
            }
          />
        </Routes>
      </main>
    </>
  );
}
