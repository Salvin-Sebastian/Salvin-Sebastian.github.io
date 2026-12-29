import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import BackgroundEffects from './components/BackgroundEffects';
import FloatingContact from './components/FloatingContact';


import Home from './pages/Home';
import About from './pages/About';
import Skills from './pages/Skills';
import Projects from './pages/Projects';
import Certificates from './pages/Certificates';
import Gallery from './pages/Gallery';
import Contact from './pages/Contact';
import { useEffect } from 'react';
import hubsConfig from '../custom-hubs.config.json';

function HubRedirect({ targetPath }) {
  useEffect(() => {
    window.location.replace(`/${targetPath}/`);
  }, [targetPath]);
  return null;
}

function App() {
  return (
    <HelmetProvider>
      <Router>

      <BackgroundEffects />
      
      {/* ░░ CURSOR ░░ */}
      <div className="cursor"></div>
      <div className="cursor-follower"></div>
      <div id="scroll-progress"></div>

      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/skills" element={<Skills />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/certificates" element={<Certificates />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/contact" element={<Contact />} />
        {(hubsConfig.hubs || [])
          .filter((hub) => hub.enabled !== false && hub.path)
          .flatMap((hub) => {
            const clean = hub.path.replace(/^\/+|\/+$/g, '');
            const variants = Array.from(
              new Set([
                clean,
                clean.toLowerCase(),
                clean.toUpperCase(),
                clean.charAt(0).toUpperCase() + clean.slice(1).toLowerCase(),
              ])
            );
            return variants.flatMap((variant) => [
              <Route
                key={`${variant}-root`}
                path={`/${variant}`}
                element={<HubRedirect targetPath={clean} />}
              />,
              <Route
                key={`${variant}-sub`}
                path={`/${variant}/*`}
                element={<HubRedirect targetPath={clean} />}
              />,
            ]);
          })}
      </Routes>
      <Footer />

      {/* Floating Contact Speed Dial */}
      <FloatingContact />
      </Router>
    </HelmetProvider>
  );
}

export default App;
