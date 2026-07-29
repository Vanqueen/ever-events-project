import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Services from './components/Services';
import ThemeStudio from './components/ThemeStudio';
import Gallery from './components/Gallery';
import Testimonials from './components/Testimonials';
import Contact from './components/Contact';
import Footer from './components/Footer';
import { AppProvider } from './lib/AppContext';
import AmbientSound from './components/AmbientSound';

export default function App() {
  return (
    <AppProvider>
      <div className="relative min-h-screen bg-pearl-100 transition-colors duration-500 dark:bg-ink-900">
        <Navbar />
        <main>
          <Hero />
          <About />
          <Services />
          <ThemeStudio />
          <Gallery />
          <Testimonials />
          <Contact />
        </main>
        <Footer />
        <AmbientSound />
      </div>
    </AppProvider>
  );
}
