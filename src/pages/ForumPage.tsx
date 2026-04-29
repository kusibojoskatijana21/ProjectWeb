import { useState, useMemo } from 'react';
import { useLang } from '../context/LanguageContext';
import { MessageCircle, ThumbsUp, Send, ChevronDown, ChevronUp, Plus, BookOpen, HelpCircle, User } from 'lucide-react';

interface ForumPost {
  id: string; category: 'exam_experience' | 'qa'; subject: string; title: string; content: string;
  difficulty?: string; professorBehavior?: string; questionsAppeared?: string;
  author: string; likes: number; date: string; replies: ForumReply[];
}
interface ForumReply { id: string; author: string; content: string; likes: number; date: string; }

const mkPosts: ForumPost[] = [
  { id: '1', category: 'exam_experience', subject: 'Бази на податоци', title: 'Испит по бази на податоци зима 2024', content: 'Испитот се состоеше од 5 прашања кои покриваа SQL упити, нормализација и ER дијаграми. Времето беше доволно ако сте вежбале добро.', difficulty: 'medium', professorBehavior: 'Коректен и помошен', questionsAppeared: 'SQL JOIN, 3НФ нормализација, CREATE TABLE синтакса', author: 'Студент1', likes: 24, date: '2024-12-15', replies: [{ id: 'r1', author: 'Студент3', content: 'Се согласувам, SQL делот беше најважен. Обезбедете се дека ги знаете JOIN добро!', likes: 8, date: '2024-12-16' }] },
  { id: '2', category: 'exam_experience', subject: 'Микроекономија', title: 'Искуство од испит по микроекономија', content: 'Најмногу теоретски прашања со некои пресметки на криви на понуда и побарувачка. Проучете ги графиконите внимателно.', difficulty: 'hard', professorBehavior: 'Строг но коректен', questionsAppeared: 'Еластичност, пазарна рамнотежа, потрошувачки вишок', author: 'Студент2', likes: 18, date: '2024-11-20', replies: [] },
  { id: '3', category: 'qa', subject: 'Статистика', title: 'Како да се пресметаат интервали на доверба?', content: 'Не разбирам како да се пресметаат интервалите на доверба за средната вредност на популацијата. Може ли некој да ја објасни формулата и кога да се користи z наспроти t дистрибуција?', author: 'Студент4', likes: 12, date: '2024-12-01', replies: [{ id: 'r2', author: 'Студент5', content: 'Користете z кога n>30 или стандардна девијација на популацијата е позната. Користете t кога n<30 и стандардна девијација е непозната. Формулата е: x\u0304 \u00b1 z*(\u03c3/\u221an) или x\u0304 \u00b1 t*(s/\u221an)', likes: 15, date: '2024-12-02' }] },
  { id: '4', category: 'qa', subject: 'Сметководство', title: 'Разлика помеѓу accrual и cash сметководство?', content: 'Може ли некој да ја објасни главната разлика помеѓу accrual и cash основа сметководство со едноставен пример?', author: 'Студент6', likes: 7, date: '2024-11-10', replies: [] },
];

const enPosts: ForumPost[] = [
  { id: '1', category: 'exam_experience', subject: 'Databases', title: 'Database exam winter 2024', content: 'The exam consisted of 5 questions covering SQL queries, normalization and ER diagrams. Time was sufficient if you practiced well.', difficulty: 'medium', professorBehavior: 'Fair and helpful', questionsAppeared: 'SQL JOIN, 3NF normalization, CREATE TABLE syntax', author: 'Student1', likes: 24, date: '2024-12-15', replies: [{ id: 'r1', author: 'Student3', content: 'I agree, the SQL part was the most important. Make sure you know JOINs well!', likes: 8, date: '2024-12-16' }] },
  { id: '2', category: 'exam_experience', subject: 'Microeconomics', title: 'Microeconomics exam experience', content: 'Mostly theoretical questions with some calculations on supply and demand curves. Study the graphs carefully.', difficulty: 'hard', professorBehavior: 'Strict but fair', questionsAppeared: 'Elasticity, market equilibrium, consumer surplus', author: 'Student2', likes: 18, date: '2024-11-20', replies: [] },
  { id: '3', category: 'qa', subject: 'Statistics', title: 'How to calculate confidence intervals?', content: "I don't understand how to calculate confidence intervals for the population mean. Can someone explain the formula and when to use z vs t distribution?", author: 'Student4', likes: 12, date: '2024-12-01', replies: [{ id: 'r2', author: 'Student5', content: 'Use z when n>30 or population standard deviation is known. Use t when n<30 and standard deviation is unknown. Formula: x\u0304 \u00b1 z*(\u03c3/\u221an) or x\u0304 \u00b1 t*(s/\u221an)', likes: 15, date: '2024-12-02' }] },
  { id: '4', category: 'qa', subject: 'Accounting', title: 'Difference between accrual and cash accounting?', content: 'Can someone explain the main difference between accrual and cash basis accounting with a simple example?', author: 'Student6', likes: 7, date: '2024-11-10', replies: [] },
];

export default function ForumPage() {
  const { lang, t } = useLang();
  const [activeTab, setActiveTab] = useState<'exam_experience' | 'qa'>('exam_experience');
  const [userPosts, setUserPosts] = useState<ForumPost[]>([]);
  const [expandedPost, setExpandedPost] = useState<string | null>(null);
  const [showNewPost, setShowNewPost] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newSubject, setNewSubject] = useState('');
  const [newDifficulty, setNewDifficulty] = useState('medium');
  const [replyTexts, setReplyTexts] = useState<Record<string, string>>({});
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());
  const [likedReplies, setLikedReplies] = useState<Set<string>>(new Set());
  const [postLikes, setPostLikes] = useState<Record<string, number>>({});
  const [replyLikes, setReplyLikes] = useState<Record<string, number>>({});
  const [extraReplies, setExtraReplies] = useState<Record<string, ForumReply[]>>({});

  const basePosts = lang === 'en' ? enPosts : mkPosts;
  const posts = useMemo(() => [...userPosts, ...basePosts].map(p => ({
    ...p,
    likes: postLikes[p.id] ?? p.likes,
    replies: [...(extraReplies[p.id] ?? []), ...p.replies.map(r => ({ ...r, likes: replyLikes[r.id] ?? r.likes }))],
  })), [userPosts, basePosts, postLikes, replyLikes, extraReplies]);

  const filteredPosts = posts.filter(p => p.category === activeTab);

  const handleSubmitPost = () => {
    if (!newTitle.trim() || !newContent.trim()) return;
    setUserPosts([{ id: Date.now().toString(), category: activeTab, subject: newSubject, title: newTitle, content: newContent, difficulty: activeTab === 'exam_experience' ? newDifficulty : undefined, author: t.forum.you, likes: 0, date: new Date().toISOString().split('T')[0], replies: [] }, ...userPosts]);
    setNewTitle(''); setNewContent(''); setNewSubject(''); setNewDifficulty('medium'); setShowNewPost(false);
  };

  const handleLikePost = (postId: string) => {
    if (likedPosts.has(postId)) return;
    setLikedPosts(prev => new Set(prev).add(postId));
    setPostLikes(prev => ({ ...prev, [postId]: (prev[postId] ?? posts.find(p => p.id === postId)?.likes ?? 0) + 1 }));
  };

  const handleLikeReply = (replyId: string, currentLikes: number) => {
    if (likedReplies.has(replyId)) return;
    setLikedReplies(prev => new Set(prev).add(replyId));
    setReplyLikes(prev => ({ ...prev, [replyId]: (prev[replyId] ?? currentLikes) + 1 }));
  };

  const handleReply = (postId: string) => {
    const text = replyTexts[postId];
    if (!text?.trim()) return;
    const newReply: ForumReply = { id: Date.now().toString(), author: t.forum.you, content: text, likes: 0, date: new Date().toISOString().split('T')[0] };
    const addReply = (list: ForumPost[]) => list.map(p => p.id !== postId ? p : { ...p, replies: [newReply, ...p.replies] });
    setUserPosts(addReply(userPosts));
    setExtraReplies(prev => ({ ...prev, [postId]: [newReply, ...(prev[postId] ?? [])] }));
    setReplyTexts({ ...replyTexts, [postId]: '' });
  };

  const difficultyColor = (d?: string) => { switch (d) { case 'easy': return 'bg-green-50 text-green-700 border-green-200'; case 'medium': return 'bg-amber-50 text-amber-700 border-amber-200'; case 'hard': return 'bg-red-50 text-red-700 border-red-200'; default: return ''; } };
  const difficultyLabel = (d?: string) => { if (!d) return ''; switch (d) { case 'easy': return t.forum.easy; case 'medium': return t.forum.medium; case 'hard': return t.forum.hard; default: return d; } };

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <section className="bg-gradient-to-br from-teal-700 to-emerald-800 py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-4 flex items-center gap-3"><MessageCircle className="w-8 h-8" />{t.forum.title}</h1>
          <p className="text-teal-100 max-w-3xl leading-relaxed">{t.forum.description}</p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center gap-2 mb-6 flex-wrap">
          <button onClick={() => setActiveTab('exam_experience')} className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${activeTab === 'exam_experience' ? 'bg-teal-600 text-white shadow-md' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}><BookOpen className="w-4 h-4" />{t.forum.examExperiences}</button>
          <button onClick={() => setActiveTab('qa')} className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${activeTab === 'qa' ? 'bg-teal-600 text-white shadow-md' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}><HelpCircle className="w-4 h-4" />{t.forum.qa}</button>
          <div className="flex-1" />
          <button onClick={() => setShowNewPost(!showNewPost)} className="flex items-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-sm font-medium transition-colors"><Plus className="w-4 h-4" />{t.forum.newPost}</button>
        </div>

        {showNewPost && (
          <div className="bg-white rounded-xl border border-teal-200 p-6 mb-6 animate-fade-in">
            <h3 className="font-bold text-gray-900 mb-4">{t.forum.newPost}</h3>
            <div className="space-y-3">
              <input type="text" value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder={t.forum.postTitle} className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm outline-none focus:border-teal-400" />
              <input type="text" value={newSubject} onChange={e => setNewSubject(e.target.value)} placeholder={t.materials.subject} className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm outline-none focus:border-teal-400" />
              <textarea value={newContent} onChange={e => setNewContent(e.target.value)} placeholder={t.forum.postContent} rows={4} className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm outline-none focus:border-teal-400 resize-none" />
              {activeTab === 'exam_experience' && (
                <div><label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">{t.forum.difficulty}</label>
                  <div className="flex gap-2">{(['easy', 'medium', 'hard'] as const).map(d => <button key={d} onClick={() => setNewDifficulty(d)} className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${newDifficulty === d ? difficultyColor(d) : 'border-gray-200 text-gray-500'}`}>{difficultyLabel(d)}</button>)}</div>
                </div>
              )}
              <button onClick={handleSubmitPost} className="px-6 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2"><Send className="w-4 h-4" />{t.forum.submit}</button>
            </div>
          </div>
        )}

        {filteredPosts.length === 0 ? (
          <div className="text-center py-16 text-gray-400"><MessageCircle className="w-12 h-12 mx-auto mb-3" /><p>{t.forum.noPosts}</p></div>
        ) : (
          <div className="space-y-4">
            {filteredPosts.map(post => (
              <div key={post.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
                <div className="p-5">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200">{post.subject}</span>
                      {post.difficulty && <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${difficultyColor(post.difficulty)}`}>{difficultyLabel(post.difficulty)}</span>}
                    </div>
                    <span className="text-xs text-gray-400">{post.date}</span>
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">{post.title}</h3>
                  <p className="text-sm text-gray-600 mb-3">{post.content}</p>
                  {post.category === 'exam_experience' && (post.questionsAppeared || post.professorBehavior) && (
                    <div className="bg-gray-50 rounded-lg p-3 mb-3 text-sm space-y-1">
                      {post.questionsAppeared && <p className="text-gray-600"><span className="font-medium text-gray-700">{t.forum.whatQuestions}:</span> {post.questionsAppeared}</p>}
                      {post.professorBehavior && <p className="text-gray-600"><span className="font-medium text-gray-700">{t.forum.professorBehavior}:</span> {post.professorBehavior}</p>}
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1 text-xs text-gray-500"><User className="w-3.5 h-3.5" />{post.author}</div>
                      <button onClick={() => handleLikePost(post.id)} className={`flex items-center gap-1 text-xs transition-colors ${likedPosts.has(post.id) ? 'text-teal-600' : 'text-gray-500 hover:text-teal-600'}`}><ThumbsUp className="w-3.5 h-3.5" />{post.likes}</button>
                      <span className="text-xs text-gray-400">{post.replies.length} {t.forum.replies}</span>
                    </div>
                    <button onClick={() => setExpandedPost(expandedPost === post.id ? null : post.id)} className="flex items-center gap-1 text-xs text-teal-600 hover:text-teal-700 font-medium transition-colors">
                      {post.replies.length} {t.forum.reply}{expandedPost === post.id ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    </button>
                  </div>
                </div>
                {expandedPost === post.id && (
                  <div className="border-t border-gray-100 p-5 bg-gray-50 animate-fade-in">
                    {post.replies.map(reply => (
                      <div key={reply.id} className="mb-3 pb-3 border-b border-gray-200 last:border-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-semibold text-gray-700">{reply.author}</span>
                          <span className="text-xs text-gray-400">{reply.date}</span>
                          <button onClick={() => handleLikeReply(reply.id, reply.likes)} className={`flex items-center gap-1 text-xs transition-colors ml-auto ${likedReplies.has(reply.id) ? 'text-teal-600' : 'text-gray-400 hover:text-teal-600'}`}><ThumbsUp className="w-3 h-3" />{reply.likes}</button>
                        </div>
                        <p className="text-sm text-gray-600">{reply.content}</p>
                      </div>
                    ))}
                    <div className="mt-3 pt-3 border-t border-gray-200 flex gap-2">
                      <input type="text" value={replyTexts[post.id] || ''} onChange={e => setReplyTexts({ ...replyTexts, [post.id]: e.target.value })} placeholder={t.forum.reply} className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-sm outline-none focus:border-teal-400" onKeyDown={e => e.key === 'Enter' && handleReply(post.id)} />
                      <button onClick={() => handleReply(post.id)} className="p-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg transition-colors"><Send className="w-4 h-4" /></button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
