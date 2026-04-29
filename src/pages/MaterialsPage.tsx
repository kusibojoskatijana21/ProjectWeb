import { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import { useLang } from '../context/LanguageContext';
import {
  Search, Filter, Download, Upload, Star, FileText, BookOpen,
  Presentation, ChevronDown, X, MessageSquare, Send, BookMarked,
  CheckCircle, AlertCircle, Loader2, Paperclip, Trash2
} from 'lucide-react';
import { sampleMaterials, facultyOfEconomicsSubjects } from '../lib/data';
import { supabase } from '../lib/supabase';

type MaterialType = 'script' | 'exam' | 'presentation';

interface MaterialRecord {
  id: string;
  title: string;
  description: string;
  subject: string;
  type: MaterialType;
  year: number;
  faculty: string;
  file_name: string;
  file_url: string;
  file_type: string;
  file_size: number;
  download_count: number;
  average_rating: number;
  rating_count: number;
  created_at: string;
}

interface CommentRecord {
  id: string;
  comment: string;
  rating: number;
  created_at: string;
  user_id: string;
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

export default function MaterialsPage() {
  const { t } = useLang();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterYear, setFilterYear] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [expandedMaterial, setExpandedMaterial] = useState<string | null>(null);

  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadDesc, setUploadDesc] = useState('');
  const [uploadSubject, setUploadSubject] = useState('');
  const [uploadType, setUploadType] = useState<MaterialType>('script');
  const [uploadYear, setUploadYear] = useState('1');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const [commentText, setCommentText] = useState('');
  const [commentRating, setCommentRating] = useState(5);
  const [commentsMap, setCommentsMap] = useState<Record<string, CommentRecord[]>>({});
  const [loadingComments, setLoadingComments] = useState<string | null>(null);

  const [dbMaterials, setDbMaterials] = useState<MaterialRecord[]>([]);
  const [loadingMaterials, setLoadingMaterials] = useState(true);
  const [fetchError, setFetchError] = useState('');

  const subjects = facultyOfEconomicsSubjects;
  const allSubjects = useMemo(() => subjects.flatMap(g => g.subjects), [subjects]);

  useEffect(() => {
    fetchMaterials();
  }, []);

  async function fetchMaterials() {
    setLoadingMaterials(true);
    setFetchError('');
    try {
      const { data, error } = await supabase
        .from('materials')
        .select('id, title, description, subject, type, year, faculty, file_name, file_url, file_type, file_size, download_count, average_rating, rating_count, created_at')
        .order('created_at', { ascending: false });

      if (error) {
        setFetchError(error.message);
      } else if (data) {
        setDbMaterials(data as MaterialRecord[]);
      }
    } catch (err) {
      setFetchError(err instanceof Error ? err.message : 'Failed to load');
    }
    setLoadingMaterials(false);
  }

  const allMaterials = useMemo(() => {
    if (dbMaterials.length > 0) return dbMaterials;
    return sampleMaterials.map(m => ({
      id: m.id,
      title: m.title,
      description: m.description,
      subject: m.subject,
      type: m.type as MaterialType,
      year: m.year,
      faculty: m.faculty,
      file_name: '',
      file_url: '',
      file_type: '',
      file_size: 0,
      download_count: m.downloads,
      average_rating: m.rating,
      rating_count: 1,
      created_at: new Date().toISOString(),
    }));
  }, [dbMaterials]);

  const filteredMaterials = useMemo(() => {
    return allMaterials.filter(m => {
      if (searchQuery && !m.title.toLowerCase().includes(searchQuery.toLowerCase()) && !m.subject.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      if (filterType !== 'all' && m.type !== filterType) return false;
      if (filterYear !== 'all' && m.year !== parseInt(filterYear)) return false;
      if (selectedSubject && m.subject !== selectedSubject) return false;
      return true;
    });
  }, [searchQuery, filterType, filterYear, selectedSubject, allMaterials]);

  const yearOptions = [
    { value: 'all', label: t.materials.all }, { value: '1', label: t.materials.year1 },
    { value: '2', label: t.materials.year2 }, { value: '3', label: t.materials.year3 },
    { value: '4', label: t.materials.year4 },
  ];
  const typeOptions = [
    { value: 'all', label: t.materials.all }, { value: 'script', label: t.materials.script },
    { value: 'exam', label: t.materials.exam }, { value: 'presentation', label: t.materials.presentation },
  ];

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const allowedTypes = [
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      ];
      const allowedExtensions = ['.pdf', '.docx', '.pptx'];
      const ext = '.' + file.name.split('.').pop()?.toLowerCase();
      const typeOk = allowedTypes.includes(file.type);
      const extOk = allowedExtensions.includes(ext);
      if (!typeOk && !extOk) {
        setUploadError(t.materials.fileTypes);
        return;
      }
      if (file.size > 50 * 1024 * 1024) {
        setUploadError(t.materials.maxFileSize);
        return;
      }
      setUploadFile(file);
      setUploadError('');
    }
  };

  const handleUpload = async () => {
    if (!uploadFile || !uploadTitle.trim() || !uploadSubject) return;

    setUploading(true);
    setUploadError('');
    setUploadSuccess(false);

    try {
      const fileExt = uploadFile.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const safeFolder = uploadSubject.replace(/[^a-zA-Z0-9._-]/g, '_');
      const filePath = `${safeFolder}/${fileName}`;

      const { error: uploadErr } = await supabase.storage
        .from('materials')
        .upload(filePath, uploadFile);

      if (uploadErr) throw uploadErr;

      const { data: urlData } = supabase.storage
        .from('materials')
        .getPublicUrl(filePath);

      const { error: insertErr } = await supabase
        .from('materials')
        .insert({
          title: uploadTitle,
          description: uploadDesc,
          subject: uploadSubject,
          type: uploadType,
          year: parseInt(uploadYear),
          file_name: uploadFile.name,
          file_url: urlData.publicUrl,
          file_type: uploadFile.type,
          file_size: uploadFile.size,
        });

      if (insertErr) throw insertErr;

      setUploadSuccess(true);
      setUploadTitle('');
      setUploadDesc('');
      setUploadSubject('');
      setUploadType('script');
      setUploadYear('1');
      setUploadFile(null);
      await fetchMaterials();
      setTimeout(() => {
        setShowUpload(false);
        setUploadSuccess(false);
      }, 2000);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = useCallback(async (mat: MaterialRecord) => {
    if (!mat.file_url) return;

    try {
      const { error } = await supabase
        .from('materials')
        .update({ download_count: mat.download_count + 1 })
        .eq('id', mat.id);

      if (!error) {
        setDbMaterials(prev =>
          prev.map(m => m.id === mat.id ? { ...m, download_count: m.download_count + 1 } : m)
        );
      }

      const response = await fetch(mat.file_url);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = mat.file_name || 'download';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch {
      window.open(mat.file_url, '_blank');
    }
  }, []);

  const loadComments = useCallback(async (materialId: string) => {
    setLoadingComments(materialId);
    try {
      const { data } = await supabase
        .from('material_comments')
        .select('*')
        .eq('material_id', materialId)
        .order('created_at', { ascending: false });

      if (data) {
        setCommentsMap(prev => ({ ...prev, [materialId]: data as CommentRecord[] }));
      }
    } catch {
      // ignore comment load errors
    }
    setLoadingComments(null);
  }, []);

  const handleAddComment = async (materialId: string) => {
    if (!commentText.trim()) return;

    const { data: { session } } = await supabase.auth.getSession();
    const userId = session?.user?.id;
    if (!userId) {
      setUploadError(t.materials.mustBeLoggedIn);
      return;
    }

    await supabase
      .from('material_comments')
      .insert({
        material_id: materialId,
        user_id: userId,
        comment: commentText,
        rating: commentRating,
      });

    setCommentText('');
    setCommentRating(5);
    await loadComments(materialId);
  };

  const toggleExpand = (id: string) => {
    if (expandedMaterial === id) {
      setExpandedMaterial(null);
    } else {
      setExpandedMaterial(id);
      loadComments(id);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'script': return <FileText className="w-5 h-5 text-blue-500" />;
      case 'exam': return <BookOpen className="w-5 h-5 text-amber-500" />;
      case 'presentation': return <Presentation className="w-5 h-5 text-emerald-500" />;
      default: return <FileText className="w-5 h-5 text-gray-500" />;
    }
  };
  const getTypeColor = (type: string) => {
    switch (type) {
      case 'script': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'exam': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'presentation': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      default: return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <section className="bg-gradient-to-br from-teal-700 to-emerald-800 py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-4 flex items-center gap-3">
            <BookMarked className="w-8 h-8" />{t.materials.title}
          </h1>
          <p className="text-teal-100 max-w-3xl leading-relaxed">{t.materials.description}</p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <aside className="lg:col-span-1">
            <div className="bg-white rounded-xl border border-gray-200 p-5 sticky top-24">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-teal-600" />{t.materials.subjects}
              </h3>
              {subjects.map(group => (
                <div key={group.year} className="mb-4">
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    {group.year}{t.materials.yearSuffix} {t.materials.year.toLowerCase()}
                  </h4>
                  <div className="space-y-1">
                    {group.subjects.map(subject => (
                      <button
                        key={subject}
                        onClick={() => setSelectedSubject(selectedSubject === subject ? null : subject)}
                        className={`block w-full text-left text-sm px-3 py-1.5 rounded-lg transition-colors ${selectedSubject === subject ? 'bg-teal-50 text-teal-700 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}
                      >
                        {subject}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </aside>

          <main className="lg:col-span-3">
            <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2">
                  <Search className="w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder={t.home.searchPlaceholder}
                    className="flex-1 bg-transparent outline-none text-sm text-gray-700"
                  />
                </div>
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${showFilters ? 'bg-teal-50 border-teal-200 text-teal-700' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                >
                  <Filter className="w-4 h-4" />{t.materials.filters}
                  <ChevronDown className={`w-3 h-3 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
                </button>
                <button
                  onClick={() => setShowUpload(!showUpload)}
                  className="flex items-center gap-2 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-sm font-medium transition-colors"
                >
                  <Upload className="w-4 h-4" />{t.materials.upload}
                </button>
              </div>
              {showFilters && (
                <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-3 gap-4 animate-fade-in">
                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">{t.materials.year}</label>
                    <select value={filterYear} onChange={e => setFilterYear(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm bg-white outline-none focus:border-teal-400">
                      {yearOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">{t.materials.type}</label>
                    <select value={filterType} onChange={e => setFilterType(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm bg-white outline-none focus:border-teal-400">
                      {typeOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">{t.materials.subject}</label>
                    <select value={selectedSubject || 'all'} onChange={e => setSelectedSubject(e.target.value === 'all' ? null : e.target.value)} className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm bg-white outline-none focus:border-teal-400">
                      <option value="all">{t.materials.all}</option>
                      {allSubjects.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
              )}
            </div>

            {showUpload && (
              <div className="bg-white rounded-xl border border-teal-200 p-6 mb-6 animate-fade-in">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-gray-900 flex items-center gap-2">
                    <Upload className="w-5 h-5 text-teal-600" />{t.materials.upload}
                  </h3>
                  <button onClick={() => { setShowUpload(false); setUploadSuccess(false); setUploadError(''); }} className="p-1 hover:bg-gray-100 rounded-lg">
                    <X className="w-4 h-4 text-gray-400" />
                  </button>
                </div>

                {uploadSuccess && (
                  <div className="mb-4 flex items-center gap-2 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm animate-fade-in">
                    <CheckCircle className="w-5 h-5" />{t.materials.uploadButton}!
                  </div>
                )}

                {uploadError && (
                  <div className="mb-4 flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm animate-fade-in">
                    <AlertCircle className="w-5 h-5" />{uploadError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">{t.materials.uploadTitle}</label>
                    <input type="text" value={uploadTitle} onChange={e => setUploadTitle(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm outline-none focus:border-teal-400" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">{t.materials.subject}</label>
                    <select value={uploadSubject} onChange={e => setUploadSubject(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm bg-white outline-none focus:border-teal-400">
                      <option value="">{t.materials.chooseSubject}</option>
                      {allSubjects.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">{t.materials.type}</label>
                    <select value={uploadType} onChange={e => setUploadType(e.target.value as MaterialType)} className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm bg-white outline-none focus:border-teal-400">
                      <option value="script">{t.materials.script}</option>
                      <option value="exam">{t.materials.exam}</option>
                      <option value="presentation">{t.materials.presentation}</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">{t.materials.year}</label>
                    <select value={uploadYear} onChange={e => setUploadYear(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm bg-white outline-none focus:border-teal-400">
                      <option value="1">{t.materials.year1}</option>
                      <option value="2">{t.materials.year2}</option>
                      <option value="3">{t.materials.year3}</option>
                      <option value="4">{t.materials.year4}</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">{t.materials.uploadDescription}</label>
                    <textarea value={uploadDesc} onChange={e => setUploadDesc(e.target.value)} rows={3} className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm outline-none focus:border-teal-400 resize-none" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">{t.materials.uploadFile}</label>
                    <input ref={fileInputRef} type="file" onChange={handleFileSelect} className="hidden" accept=".pdf,.docx,.pptx" />
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="border-2 border-dashed border-gray-200 rounded-lg p-6 text-center hover:border-teal-300 transition-colors cursor-pointer"
                    >
                      {uploadFile ? (
                        <div className="flex items-center justify-center gap-3">
                          <Paperclip className="w-5 h-5 text-teal-600" />
                          <div className="text-left">
                            <p className="text-sm font-medium text-gray-700">{uploadFile.name}</p>
                            <p className="text-xs text-gray-400">{formatFileSize(uploadFile.size)}</p>
                          </div>
                          <button onClick={e => { e.stopPropagation(); setUploadFile(null); if(fileInputRef.current) fileInputRef.current.value = ''; }} className="p-1 hover:bg-red-50 rounded-lg transition-colors">
                            <Trash2 className="w-4 h-4 text-red-400" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <Upload className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                          <p className="text-sm text-gray-500">{t.materials.fileTypes}</p>
                          <p className="text-xs text-gray-400 mt-1">{t.materials.maxFileSize}</p>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  onClick={handleUpload}
                  disabled={uploading || !uploadFile || !uploadTitle.trim() || !uploadSubject}
                  className="mt-4 px-6 py-2.5 bg-teal-600 hover:bg-teal-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
                >
                  {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  {uploading ? '...' : t.materials.uploadButton}
                </button>
              </div>
            )}

            {(selectedSubject || filterType !== 'all' || filterYear !== 'all') && (
              <div className="flex flex-wrap gap-2 mb-4">
                {selectedSubject && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 bg-teal-50 text-teal-700 rounded-full text-xs font-medium">
                    {selectedSubject}<button onClick={() => setSelectedSubject(null)}><X className="w-3 h-3" /></button>
                  </span>
                )}
                {filterType !== 'all' && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 bg-teal-50 text-teal-700 rounded-full text-xs font-medium">
                    {t.materials[filterType as 'script' | 'exam' | 'presentation']}<button onClick={() => setFilterType('all')}><X className="w-3 h-3" /></button>
                  </span>
                )}
                {filterYear !== 'all' && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 bg-teal-50 text-teal-700 rounded-full text-xs font-medium">
                    {yearOptions.find(y => y.value === filterYear)?.label}<button onClick={() => setFilterYear('all')}><X className="w-3 h-3" /></button>
                  </span>
                )}
              </div>
            )}

            {loadingMaterials ? (
              <div className="text-center py-16">
                <Loader2 className="w-8 h-8 text-teal-500 mx-auto mb-3 animate-spin" />
                <p className="text-gray-400 text-sm">{t.materials.loading}</p>
              </div>
            ) : fetchError ? (
              <div className="text-center py-16">
                <AlertCircle className="w-12 h-12 text-red-300 mx-auto mb-3" />
                <p className="text-gray-500 text-sm">{fetchError}</p>
                <button onClick={fetchMaterials} className="mt-3 px-4 py-2 bg-teal-600 text-white rounded-lg text-sm hover:bg-teal-700 transition-colors">
                  {t.materials.retry}
                </button>
              </div>
            ) : filteredMaterials.length === 0 ? (
              <div className="text-center py-16 text-gray-400">
                <FileText className="w-12 h-12 mx-auto mb-3" />
                <p>{t.materials.noMaterials}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {filteredMaterials.map(mat => (
                  <div key={mat.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg hover:border-teal-200 transition-all duration-300 group">
                    <div className="p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          {getTypeIcon(mat.type)}
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${getTypeColor(mat.type)}`}>
                            {t.materials[mat.type as 'script' | 'exam' | 'presentation']}
                          </span>
                        </div>
                        <span className="text-xs text-gray-400">{mat.year}{t.materials.yearSuffix} {t.materials.year.toLowerCase()}</span>
                      </div>
                      <h3 className="font-semibold text-gray-900 mb-1 group-hover:text-teal-700 transition-colors">{mat.title}</h3>
                      <p className="text-xs text-gray-500 mb-1">{mat.subject}</p>
                      <p className="text-sm text-gray-600 mb-3">{mat.description}</p>

                      {mat.file_name && (
                        <div className="flex items-center gap-2 mb-3 px-3 py-2 bg-gray-50 rounded-lg">
                          <Paperclip className="w-4 h-4 text-gray-400" />
                          <span className="text-xs text-gray-600 truncate flex-1">{mat.file_name}</span>
                          <span className="text-xs text-gray-400">{formatFileSize(mat.file_size)}</span>
                        </div>
                      )}

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                            <span className="text-sm font-medium text-gray-700">{Number(mat.average_rating || 0).toFixed(1)}</span>
                          </div>
                          <span className="text-xs text-gray-400">{mat.download_count} {t.materials.downloads}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button onClick={() => toggleExpand(mat.id)} className="p-2 hover:bg-gray-50 rounded-lg transition-colors" title={t.materials.comments}>
                            <MessageSquare className="w-4 h-4 text-gray-400" />
                          </button>
                          <button
                            onClick={() => mat.file_url && handleDownload(mat)}
                            disabled={!mat.file_url}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                              mat.file_url
                                ? 'bg-teal-600 hover:bg-teal-700 text-white'
                                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                            }`}
                          >
                            <Download className="w-3.5 h-3.5" />{t.materials.download}
                          </button>
                        </div>
                      </div>
                    </div>

                    {expandedMaterial === mat.id && (
                      <div className="border-t border-gray-100 p-5 bg-gray-50 animate-fade-in">
                        <h4 className="font-semibold text-gray-900 text-sm mb-3">{t.materials.comments}</h4>
                        {loadingComments === mat.id ? (
                          <div className="flex justify-center py-4"><Loader2 className="w-5 h-5 text-teal-500 animate-spin" /></div>
                        ) : (
                          <>
                            {(commentsMap[mat.id] || []).length === 0 ? (
                              <p className="text-sm text-gray-400 mb-3">{t.materials.noComments}</p>
                            ) : (
                              (commentsMap[mat.id] || []).map(comment => (
                                <div key={comment.id} className="mb-3 pb-3 border-b border-gray-200 last:border-0">
                                  <div className="flex items-center gap-2 mb-1">
                                    <span className="text-xs font-semibold text-gray-700">{comment.user_id.substring(0, 8)}...</span>
                                    <div className="flex">
                                      {[1, 2, 3, 4, 5].map(s => (
                                        <Star key={s} className={`w-3 h-3 ${s <= comment.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-200'}`} />
                                      ))}
                                    </div>
                                    <span className="text-xs text-gray-400">{new Date(comment.created_at).toLocaleDateString()}</span>
                                  </div>
                                  <p className="text-sm text-gray-600">{comment.comment}</p>
                                </div>
                              ))
                            )}
                            <div className="mt-3 pt-3 border-t border-gray-200">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="text-xs font-medium text-gray-500">{t.materials.rating}:</span>
                                {[1, 2, 3, 4, 5].map(s => (
                                  <button key={s} onClick={() => setCommentRating(s)}>
                                    <Star className={`w-4 h-4 ${s <= commentRating ? 'text-amber-400 fill-amber-400' : 'text-gray-200'} hover:text-amber-400 transition-colors`} />
                                  </button>
                                ))}
                              </div>
                              <div className="flex gap-2">
                                <input type="text" value={commentText} onChange={e => setCommentText(e.target.value)} placeholder={t.materials.addComment} className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-sm outline-none focus:border-teal-400" />
                                <button onClick={() => handleAddComment(mat.id)} className="p-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg transition-colors">
                                  <Send className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
