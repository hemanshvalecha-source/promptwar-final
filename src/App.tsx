import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Footer, Guide, Nav, Toasts, ZoomRoutes } from './components/Shell';
import { useAutoMotion } from './lib/motion';
import { useStore } from './lib/store';
import Home from './pages/Home';
import Try from './pages/Try';
import ResultPage from './pages/ResultPage';
import Saved from './pages/Saved';
import How from './pages/How';
import Login from './pages/Login';
import QrPage from './pages/QrPage';

function Need({ children }: { children: JSX.Element }) {
  const u = useStore((s) => s.user); const loc = useLocation();
  return u ? children : <Navigate to={`/login?next=${encodeURIComponent(loc.pathname + loc.search)}`} replace />;
}

export default function App() {
  const loc = useLocation(); const lang = useStore((s) => s.lang);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useAutoMotion(loc.pathname);
  return <>
    <a href="#main" className="skip">Skip to content</a>
    <Nav />
    <main id="main">
      <ZoomRoutes>{(l) => <Routes location={l}>
        <Route path="/" element={<Home />} />
        <Route path="/app" element={<Need><Try /></Need>} />
        <Route path="/result/:id" element={<Need><ResultPage /></Need>} />
        <Route path="/saved" element={<Need><Saved /></Need>} />
        <Route path="/how" element={<How />} />
        <Route path="/login" element={<Login />} />
        <Route path="/qr" element={<QrPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>}</ZoomRoutes>
    </main>
    <Footer /><Guide /><Toasts />
  </>;
}
