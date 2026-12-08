import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Footer, Guide, Nav, Toasts, ZoomRoutes } from './components/Shell';
import Magnifier from './components/Magnifier';
import { useAutoMotion } from './lib/motion';
import { useStore } from './lib/store';
import Home from './pages/Home';
import Simulator from './pages/Simulator';
import ReportPage from './pages/Report';
import River from './pages/River';
import Compare from './pages/Compare';
import Admin from './pages/Admin';
import City from './pages/City';
import LiveMap from './pages/LiveMap';
import Narmada from './pages/Narmada';
import { loadReports } from './lib/reports';
import Try from './pages/Try';
import ResultPage from './pages/ResultPage';
import Saved from './pages/Saved';
import How from './pages/How';
import Login from './pages/Login';
import QrPage from './pages/QrPage';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function Need({ children }: { children: JSX.Element }) {
  const u = useStore((s) => s.user); const loc = useLocation();
  return u ? children : <Navigate to={`/login?next=${encodeURIComponent(loc.pathname + loc.search)}`} replace />;
}

export default function App() {
  const loc = useLocation(); const lang = useStore((s) => s.lang);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useAutoMotion(loc.pathname);
  useEffect(() => { loadReports(); }, []);
  return <>
    <a href="#main" className="skip">Skip to content</a>
    <Nav />
    <main id="main">
      <ZoomRoutes>{(l) => <Routes location={l}>
        <Route path="/" element={<Home />} />
        <Route path="/report" element={<ReportPage />} />
        <Route path="/simulator" element={<Simulator />} />
        <Route path="/river" element={<River />} />
        <Route path="/compare" element={<Compare />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/city" element={<City />} />
        <Route path="/live-map" element={<LiveMap />} />
        <Route path="/narmada" element={<Narmada />} />
        <Route path="/storm" element={<Navigate to="/simulator?demo=1" replace />} />
        <Route path="/app" element={<Try />} />
        <Route path="/result/:id" element={<ResultPage />} />
        <Route path="/saved" element={<Saved />} />
        <Route path="/how" element={<How />} />
        <Route path="/login" element={<Login />} />
        <Route path="/qr" element={<QrPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>}</ZoomRoutes>
    </main>
    <Footer /><Guide /><Toasts /><Magnifier />
  </>;
}
