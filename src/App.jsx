import Contact from './components/Contact';
import Hero from './components/Hero';
import Nav from './components/Nav';
import Projects from './components/Projects';
import Resources from './components/Resources';
import Skills from './components/Skills';

const App = () => (
  <>
    <Nav />
    <Hero />
    <main className="container">
      <Projects />
      <Skills />
      <Resources />
      <Contact />
    </main>
  </>
);

export default App;
