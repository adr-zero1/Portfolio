import { useState } from 'react';
import About from './components/About';
import Contact from './components/Contact';
import Hero from './components/Hero';
import Knowledge from './components/Knowledge';
import Nav from './components/Nav';
import Projects from './components/Projects';
import Services from './components/Services';
import Skills from './components/Skills';
import Terminal from './components/Terminal';

const App = () => {
  const [topic, setTopic] = useState(null);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Nav />
      <Hero />
      <main id="main" tabIndex={-1}>
        <About />
        <Services onChoose={setTopic} />
        <Skills />
        <Projects />
        <Knowledge />
        <Terminal />
        <Contact topic={topic} onChoose={setTopic} />
      </main>
      <footer className="footer container">
        <p>Abderrahmani Hamza</p>
        <p>No cookies, no trackers, no third-party requests.</p>
      </footer>
    </>
  );
};

export default App;
