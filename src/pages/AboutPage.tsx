import { useState } from 'react';
import { useLang } from '../context/LanguageContext';
import { Info, ChevronDown, ChevronUp, Target, Eye, Users, BookOpen, Lightbulb } from 'lucide-react';

export default function AboutPage() {
  const { t } = useLang();
  const [openDropdown, setOpenDropdown] = useState<'mission' | 'vision' | null>('mission');

  const toggle = (key: 'mission' | 'vision') => setOpenDropdown(openDropdown === key ? null : key);

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <section className="bg-gradient-to-br from-teal-700 to-emerald-800 py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-4 flex items-center gap-3"><Info className="w-8 h-8" />{t.about.title}</h1>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-2xl border border-gray-200 p-8 mb-8 shadow-sm">
          <p className="text-gray-700 leading-relaxed text-lg mb-6">{t.about.description}</p>
          <p className="text-gray-600 leading-relaxed mb-6">{t.about.problem}</p>
          <p className="text-gray-600 leading-relaxed mb-6">{t.about.solution}</p>
          <p className="text-gray-600 leading-relaxed">{t.about.community}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {[
            { icon: <BookOpen className="w-6 h-6 text-teal-600" />, bg: 'bg-teal-50', hoverBg: 'group-hover:bg-teal-100', title: t.about.materialsFeature, desc: t.about.materialsFeatureDesc },
            { icon: <Users className="w-6 h-6 text-emerald-600" />, bg: 'bg-emerald-50', hoverBg: 'group-hover:bg-emerald-100', title: t.about.communityFeature, desc: t.about.communityFeatureDesc },
            { icon: <Lightbulb className="w-6 h-6 text-amber-600" />, bg: 'bg-amber-50', hoverBg: 'group-hover:bg-amber-100', title: t.about.experiencesFeature, desc: t.about.experiencesFeatureDesc },
            { icon: <Target className="w-6 h-6 text-blue-600" />, bg: 'bg-blue-50', hoverBg: 'group-hover:bg-blue-100', title: t.about.organizationFeature, desc: t.about.organizationFeatureDesc },
          ].map((f, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 p-6 text-center hover:shadow-lg hover:border-teal-200 transition-all group">
              <div className={`w-12 h-12 ${f.bg} rounded-xl flex items-center justify-center mx-auto mb-4 ${f.hoverBg} transition-colors`}>{f.icon}</div>
              <h3 className="font-semibold text-gray-900 mb-1">{f.title}</h3>
              <p className="text-sm text-gray-500">{f.desc}</p>
            </div>
          ))}
        </div>

        <div className="space-y-4">
          {(['mission', 'vision'] as const).map(key => {
            const isMission = key === 'mission';
            return (
              <div key={key} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <button onClick={() => toggle(key)} className="w-full flex items-center justify-between p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 ${isMission ? 'bg-teal-50' : 'bg-emerald-50'} rounded-xl flex items-center justify-center`}>
                      {isMission ? <Target className="w-5 h-5 text-teal-600" /> : <Eye className="w-5 h-5 text-emerald-600" />}
                    </div>
                    <h2 className="text-xl font-bold text-gray-900">{isMission ? t.about.mission : t.about.vision}</h2>
                  </div>
                  {openDropdown === key ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
                </button>
                {openDropdown === key && (
                  <div className="px-6 pb-6 animate-fade-in">
                    <div className="border-t border-gray-100 pt-4">
                      <p className="text-gray-600 leading-relaxed text-lg">{isMission ? t.about.missionText : t.about.visionText}</p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
