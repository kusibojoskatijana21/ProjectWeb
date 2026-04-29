import { useLang } from '../context/LanguageContext';
import { usePage } from '../context/PageContext';
import { BookOpen, Facebook, Instagram, Twitter, Mail } from 'lucide-react';

export default function Footer() {
  const { t } = useLang();
  const { setPage } = usePage();

  const handleNav = (key: 'home' | 'materials' | 'forum' | 'about' | 'contact') => {
    setPage(key);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-gradient-to-br from-teal-500 to-emerald-600 rounded-xl flex items-center justify-center">
                <BookOpen className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-bold text-white">
                Smart <span className="text-teal-400">Student</span> Hub
              </span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed">{t.footer.tagline}</p>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">{t.footer.quickLinks}</h3>
            <div className="space-y-2">
              {(['home', 'materials', 'forum', 'about', 'contact'] as const).map(key => (
                <button key={key} onClick={() => handleNav(key)} className="block text-sm text-gray-400 hover:text-teal-400 transition-colors">
                  {t.nav[key]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">{t.footer.followUs}</h3>
            <div className="flex gap-3">
              <a href="https://www.facebook.com/smartstudenthub" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-lg bg-gray-800 hover:bg-blue-600 flex items-center justify-center transition-colors" aria-label="Facebook"><Facebook className="w-4 h-4" /></a>
              <a href="https://www.instagram.com/smartstudenthub" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-lg bg-gray-800 hover:bg-pink-600 flex items-center justify-center transition-colors" aria-label="Instagram"><Instagram className="w-4 h-4" /></a>
              <a href="https://twitter.com/smartstudenthub" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-lg bg-gray-800 hover:bg-sky-500 flex items-center justify-center transition-colors" aria-label="Twitter"><Twitter className="w-4 h-4" /></a>
              <a href="https://mail.google.com" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-lg bg-gray-800 hover:bg-teal-600 flex items-center justify-center transition-colors" aria-label="Email"><Mail className="w-4 h-4" /></a>
            </div>
            <a href="https://mail.google.com" target="_blank" rel="noopener noreferrer" className="text-sm text-gray-400 hover:text-teal-400 mt-4 block transition-colors">smartstudenthub@gmail.com</a>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-500">
          &copy; {new Date().getFullYear()} Smart Student Hub. {t.footer.rights}
        </div>
      </div>
    </footer>
  );
}
