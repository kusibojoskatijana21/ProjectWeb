import { LanguageProvider } from './context/LanguageContext';
import { PageProvider, usePage } from './context/PageContext';
import Header from './components/Header';
import Footer from './components/Footer';
import BackToTop from './components/BackToTop';
import HomePage from './pages/HomePage';
import MaterialsPage from './pages/MaterialsPage';
import ForumPage from './pages/ForumPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';

function PageRouter() {
  const { page } = usePage();
  switch (page) {
    case 'home': return <HomePage />;
    case 'materials': return <MaterialsPage />;
    case 'forum': return <ForumPage />;
    case 'about': return <AboutPage />;
    case 'contact': return <ContactPage />;
    default: return <HomePage />;
  }
}

function App() {
  return (
    <LanguageProvider>
      <PageProvider>
        <div className="min-h-screen flex flex-col">
          <Header />
          <main className="flex-1">
            <PageRouter />
          </main>
          <Footer />
          <BackToTop />
        </div>
      </PageProvider>
    </LanguageProvider>
  );
}

export default App;
