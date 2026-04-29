import { useState } from 'react';
import { useLang } from '../context/LanguageContext';
import { usePage } from '../context/PageContext';
import { Search, BookOpen, FileText, Presentation, ArrowRight, Download, Star, TrendingUp } from 'lucide-react';
import { sampleMaterials } from '../lib/data';

export default function HomePage() {
  const { t } = useLang();
  const { setPage } = usePage();
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredImg, setHoveredImg] = useState<number | null>(null);

  const handleSearch = () => {
    if (searchQuery.trim()) setPage('materials');
  };

  return (
    <div className="min-h-screen">
      <section className="relative bg-gradient-to-br from-gray-900 via-gray-800 to-teal-900 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-teal-500 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-emerald-500 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20 lg:pt-40 lg:pb-28">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
              Smart <span className="text-teal-400">Student</span> Hub
            </h1>
            <p className="text-lg text-gray-300 mb-10 leading-relaxed">{t.home.welcome}</p>
            <div className="relative max-w-2xl mx-auto">
              <div className="flex items-center bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-2 shadow-2xl focus-within:border-teal-400/50 transition-colors">
                <Search className="w-5 h-5 text-gray-400 ml-4" />
                <input
                  type="text" value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSearch()}
                  placeholder={t.home.searchPlaceholder}
                  className="flex-1 bg-transparent px-4 py-3 text-white placeholder-gray-400 outline-none text-sm"
                />
                <button onClick={handleSearch} className="px-6 py-2.5 bg-teal-600 hover:bg-teal-500 text-white rounded-xl font-medium text-sm transition-colors">
                  {t.nav.materials}
                </button>
              </div>
            </div>
            <div className="flex items-center justify-center gap-8 mt-10 text-sm text-gray-400">
              <div className="flex items-center gap-2"><FileText className="w-4 h-4 text-teal-400" /><span>150+ {t.home.materialsCount}</span></div>
              <div className="flex items-center gap-2"><BookOpen className="w-4 h-4 text-teal-400" /><span>20+ {t.home.subjectsCount}</span></div>
              <div className="flex items-center gap-2"><Download className="w-4 h-4 text-teal-400" /><span>5000+ {t.home.downloadsCount}</span></div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[1, 2].map(num => (
              <div key={num} className="relative group rounded-2xl overflow-hidden shadow-xl cursor-pointer"
                onMouseEnter={() => setHoveredImg(num)} onMouseLeave={() => setHoveredImg(null)}>
                <img
                  src={num === 1
                    ? 'https://images.pexels.com/photos/1432675/pexels-photo-1432675.jpeg?auto=compress&cs=tinysrgb&w=800'
                    : 'https://images.pexels.com/photos/1526440/pexels-photo-1526440.jpeg?auto=compress&cs=tinysrgb&w=800'}
                  alt={num === 1 ? 'Students studying' : 'University campus'}
                  className={`w-full h-72 object-cover transition-transform duration-700 ${hoveredImg === num ? 'scale-110' : 'scale-100'}`}
                />
                <div className={`absolute inset-0 bg-gradient-to-t from-gray-900/80 via-gray-900/20 to-transparent flex items-end p-6 transition-opacity duration-500 ${hoveredImg === num ? 'opacity-100' : 'opacity-70'}`}>
                  <div>
                    <h3 className="text-white font-bold text-lg mb-1">{num === 1 ? t.home.studentResources : t.home.studentCommunity}</h3>
                    <p className="text-gray-300 text-sm">{num === 1 ? t.home.studentResourcesDesc : t.home.studentCommunityDesc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-teal-600" />{t.home.popularMaterials}
            </h2>
            <button onClick={() => setPage('materials')} className="flex items-center gap-1 text-teal-600 hover:text-teal-700 font-medium text-sm transition-colors">
              {t.home.explore}<ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {sampleMaterials.slice(0, 4).map(mat => (
              <div key={mat.id} className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-lg hover:border-teal-200 transition-all duration-300 group">
                <div className="flex items-center gap-2 mb-3">
                  {mat.type === 'script' && <FileText className="w-4 h-4 text-blue-500" />}
                  {mat.type === 'exam' && <BookOpen className="w-4 h-4 text-amber-500" />}
                  {mat.type === 'presentation' && <Presentation className="w-4 h-4 text-emerald-500" />}
                  <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">{t.materials[mat.type as 'script' | 'exam' | 'presentation']}</span>
                </div>
                <h3 className="font-semibold text-gray-900 text-sm mb-1 group-hover:text-teal-700 transition-colors">{mat.title}</h3>
                <p className="text-xs text-gray-500 mb-3">{mat.subject}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1"><Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" /><span className="text-xs font-medium text-gray-600">{mat.rating}</span></div>
                  <span className="text-xs text-gray-400">{mat.downloads} {t.materials.downloads}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-gradient-to-r from-teal-600 to-emerald-600">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">{t.home.startLearning}</h2>
          <p className="text-teal-100 mb-8 text-lg">{t.home.joinCommunity}</p>
          <button onClick={() => setPage('materials')} className="px-8 py-3 bg-white text-teal-700 font-semibold rounded-xl hover:bg-gray-50 transition-colors shadow-lg">{t.home.explore}</button>
        </div>
      </section>
    </div>
  );
}
