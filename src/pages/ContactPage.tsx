import { useState } from 'react';
import { useLang } from '../context/LanguageContext';
import { Phone, Mail, Send, CheckCircle, MapPin } from 'lucide-react';

export default function ContactPage() {
  const { t } = useLang();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true); setName(''); setEmail(''); setMessage('');
    setTimeout(() => setSent(false), 4000);
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <section className="bg-gradient-to-br from-teal-700 to-emerald-800 py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-4 flex items-center gap-3"><Phone className="w-8 h-8" />{t.contact.title}</h1>
          <p className="text-teal-100 max-w-3xl leading-relaxed">{t.contact.description}</p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="space-y-5">
            {[
              { icon: <Mail className="w-5 h-5 text-teal-600" />, bg: 'bg-teal-50', title: t.contact.email, content: <a href="https://mail.google.com" target="_blank" rel="noopener noreferrer" className="text-teal-600 hover:text-teal-700 text-sm transition-colors">smartstudenthub@gmail.com</a> },
              { icon: <Phone className="w-5 h-5 text-emerald-600" />, bg: 'bg-emerald-50', title: t.contact.phone, content: <p className="text-gray-600 text-sm">+389 XX XXX XXX</p> },
              { icon: <MapPin className="w-5 h-5 text-amber-600" />, bg: 'bg-amber-50', title: t.contact.location, content: <p className="text-gray-600 text-sm">{t.contact.locationValue}</p> },
            ].map((item, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md transition-shadow">
                <div className="flex items-center gap-3 mb-3">
                  <div className={`w-10 h-10 ${item.bg} rounded-xl flex items-center justify-center`}>{item.icon}</div>
                  <h3 className="font-semibold text-gray-900">{item.title}</h3>
                </div>
                {item.content}
              </div>
            ))}
          </div>

          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl border border-gray-200 p-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6">{t.contact.sendMessage}</h2>
              {sent && (
                <div className="mb-6 flex items-center gap-2 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm animate-fade-in">
                  <CheckCircle className="w-5 h-5" />{t.contact.sent}
                </div>
              )}
              <form onSubmit={handleSubmit} className="space-y-5">
                <div><label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">{t.contact.name}</label><input type="text" value={name} onChange={e => setName(e.target.value)} required className="w-full px-4 py-3 rounded-lg border border-gray-200 text-sm outline-none focus:border-teal-400 transition-colors" /></div>
                <div><label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">{t.contact.yourEmail}</label><input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full px-4 py-3 rounded-lg border border-gray-200 text-sm outline-none focus:border-teal-400 transition-colors" /></div>
                <div><label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">{t.contact.message}</label><textarea value={message} onChange={e => setMessage(e.target.value)} required rows={5} className="w-full px-4 py-3 rounded-lg border border-gray-200 text-sm outline-none focus:border-teal-400 transition-colors resize-none" /></div>
                <button type="submit" className="flex items-center gap-2 px-6 py-3 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-medium text-sm transition-colors"><Send className="w-4 h-4" />{t.contact.send}</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
