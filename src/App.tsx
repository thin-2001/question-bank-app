import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Plus, Trash2, Edit3, Download, FileText, Layout, BookOpen, Search,
  Printer, Database, Upload, ChevronRight, Settings, Menu, X, Save, RotateCcw
} from 'lucide-react';
import { Question, QuestionType, Difficulty, ExportConfig } from './types';
import { db } from './db';
import QuestionForm from './components/QuestionForm';
import QuestionCard from './components/QuestionCard';
import ExportModal from './components/ExportModal';
import ExamPreview from './components/ExamPreview';
import ImportModal from './components/ImportModal';
import BulkEditModal from './components/BulkEditModal';

const App: React.FC = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isBulkEditOpen, setIsBulkEditOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGradeFilter, setSelectedGradeFilter] = useState<string | null>(null);
  const [filterDifficulty, setFilterDifficulty] = useState<string>('All');
  const [exportConfig, setExportConfig] = useState<ExportConfig | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const refreshData = async () => {
    const data = await db.getAll();
    setQuestions(data.sort((a, b) => b.createdAt - a.createdAt));
  };

  useEffect(() => {
    const initApp = async () => {
      try {
        // Kiểm tra electronAPI có tồn tại không
        if (!window.electronAPI) {
          console.error('electronAPI is not defined!');
          alert('Lỗi: Không thể kết nối với hệ thống database. Vui lòng khởi động lại ứng dụng.');
          setLoading(false);
          return;
        }

        console.log('electronAPI is available');
        await db.init();
        await refreshData();
      } catch (err) {
        console.error('Init error:', err);
        alert('Lỗi khởi động: ' + err.message);
      } finally {
        setLoading(false);
      }
    };
    initApp();
  }, []);

  const uniqueGrades = useMemo(() => {
    const grades = questions.map(q => q.grade);
    return Array.from(new Set(grades)).sort((a: string, b: string) => a.localeCompare(b, undefined, { numeric: true }));
  }, [questions]);

  const handleSaveQuestion = async (q: Question) => {
    await db.save(q);
    await refreshData();
  };

  const handleImport = async (newQuestions: Question[]) => {
    for (const q of newQuestions) {
      await db.save(q);
    }
    await refreshData();
    alert(`Đã nhập thành công ${newQuestions.length} câu hỏi!`);
  };

  const handleExport = (config: ExportConfig) => {
    setExportConfig(config);
    // Don't close ExportModal immediately so it's there if preview is cancelled
    setIsPreviewOpen(true);
  };

  const handleExported = () => {
    setIsExportOpen(false);
    setIsPreviewOpen(false);
  };

  const handleBackup = async () => {
    const ok = await db.backup();
    if (ok) {
      alert('Đã sao lưu database (.db)');
    }
  };

  const handleRestoreClick = async () => {
    const ok = await window.electronAPI.restoreMerge();

    if (ok) {
      alert('Khôi phục dữ liệu thành công (không mất dữ liệu cũ)');
      window.location.reload();
    }
  };


  const filteredQuestions = useMemo(() => {
    return questions.filter(q => {
      const matchesSearch = q.content.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesGrade = !selectedGradeFilter || q.grade === selectedGradeFilter;
      const matchesDifficulty = filterDifficulty === 'All' || q.difficulty === filterDifficulty;
      return matchesSearch && matchesGrade && matchesDifficulty;
    });
  }, [questions, searchQuery, selectedGradeFilter, filterDifficulty]);

  if (loading) return <div className="flex h-screen items-center justify-center font-bold text-slate-500">Đang khởi động hệ thống...</div>;

  const SidebarContent = () => (
    <>
      <div className="p-6 md:p-8 border-b border-slate-100 bg-indigo-700 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 font-black text-xl md:text-2xl tracking-tighter">
            <Database size={24} />
            <span>CATECHISM QUESTIONS</span>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden p-1 hover:bg-white/20 rounded-lg">
            <X size={20} />
          </button>
        </div>
        <p className="text-indigo-200 text-[10px] mt-2 font-bold uppercase tracking-widest">Lưu Trữ Câu Hỏi Giáo Lý</p>
      </div>

      <nav className="flex-1 p-4 md:p-6 space-y-6 overflow-y-auto">
        <div>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Điều hướng</p>
          <button
            onClick={() => { setSelectedGradeFilter(null); setIsSidebarOpen(false); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold transition-all mb-2 ${!selectedGradeFilter ? 'bg-indigo-50 text-indigo-700 shadow-sm' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            <Layout size={18} />
            Tất cả câu hỏi
          </button>
          <button
            onClick={() => { setIsBulkEditOpen(true); setIsSidebarOpen(false); }}
            className="w-full flex items-center gap-3 px-4 py-3 text-slate-500 hover:bg-amber-50 hover:text-amber-700 rounded-2xl font-bold transition-all mb-2"
          >
            <Settings size={18} />
            Sửa hàng loạt
          </button>
        </div>

        <div>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Lớp / Khối</p>
          <div className="space-y-1">
            {uniqueGrades.length > 0 ? uniqueGrades.map(grade => (
              <button
                key={grade}
                onClick={() => { setSelectedGradeFilter(grade); setIsSidebarOpen(false); }}
                className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${selectedGradeFilter === grade ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'}`}
              >
                <div className="flex items-center gap-2">
                  <ChevronRight size={14} className={selectedGradeFilter === grade ? 'opacity-100' : 'opacity-30'} />
                  Lớp {grade}
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded-full ${selectedGradeFilter === grade ? 'bg-white/20' : 'bg-slate-100'}`}>
                  {questions.filter(q => q.grade === grade).length}
                </span>
              </button>
            )) : (
              <p className="text-xs text-slate-400 italic px-4">Chưa có dữ liệu lớp</p>
            )}
          </div>
        </div>

        <div>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 pt-4 border-t border-slate-100">Dữ liệu hệ thống</p>
          <button
            onClick={handleBackup}
            className="w-full flex items-center gap-3 px-4 py-3 text-slate-500 hover:bg-slate-50 rounded-2xl font-bold transition-all mb-2 text-sm"
          >
            <Save size={16} className="text-indigo-500" />
            Sao lưu toàn bộ
          </button>
          <button
            onClick={handleRestoreClick}
            className="w-full flex items-center gap-3 px-4 py-3 text-slate-500 hover:bg-slate-50 rounded-2xl font-bold transition-all mb-2 text-sm"
          >
            <RotateCcw size={16} className="text-amber-500" />
            Khôi phục dữ liệu
          </button>
        </div>
      </nav>

      <div className="p-3 md:p-4 border-t border-slate-100">
        <button onClick={() => { setIsImportOpen(true); setIsSidebarOpen(false); }} className="w-full flex items-center justify-center gap-2 px-3 py-2.5 bg-slate-800 text-white rounded-lg font-bold hover:bg-black transition-all shadow-md text-sm">
          <Upload size={16} />
          Nhập JSON (Gộp)
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50 overflow-hidden h-screen">
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <aside className={`fixed inset-y-0 left-0 w-72 bg-white border-r border-slate-200 flex flex-col no-print shadow-xl z-50 transition-transform duration-300 transform lg:relative lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <SidebarContent />
      </aside>

      <main className="flex-1 overflow-y-auto flex flex-col h-full w-full">
        <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-30 px-4 md:px-8 lg:px-10 py-4 md:py-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden p-2 hover:bg-slate-100 rounded-xl">
              <Menu size={24} className="text-slate-600" />
            </button>
            <div>
              <h1 className="text-lg md:text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
                <BookOpen className="text-indigo-600 hidden xs:block" size={20} />
                <span className="truncate">{selectedGradeFilter ? `Lớp ${selectedGradeFilter}` : 'Tất cả câu hỏi'}</span>
              </h1>
              <p className="text-[10px] md:text-xs text-slate-400 font-bold">Tìm thấy {filteredQuestions.length} kết quả</p>
            </div>
          </div>

          <div className="flex gap-2 md:gap-4 w-full sm:w-auto">
            <button onClick={() => setIsExportOpen(true)} className="flex-1 sm:flex-none px-4 md:px-6 py-2.5 md:py-3 bg-slate-100 text-slate-700 rounded-xl md:rounded-2xl font-black hover:bg-slate-200 transition-all flex items-center justify-center gap-2 shadow-sm text-sm">
              <Printer size={16} className="hidden xs:block" /> Xuất đề
            </button>
            <button onClick={() => { setEditingQuestion(null); setIsFormOpen(true); }} className="flex-1 sm:flex-none px-4 md:px-8 py-2.5 md:py-3 bg-indigo-600 text-white rounded-xl md:rounded-2xl font-black hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 shadow-xl shadow-indigo-100 text-sm">
              <Plus size={18} /> Thêm mới
            </button>
          </div>
        </header>

        <div className="p-4 md:p-8 lg:p-10 max-w-6xl mx-auto w-full">
          <div className="flex flex-col sm:flex-row gap-4 mb-6 md:mb-10">
            <div className="flex-1 relative group">
              <Search className="absolute left-4 md:left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={20} />
              <input
                type="text"
                placeholder="Tìm nội dung câu hỏi theo từ trong câu..."
                className="w-full pl-12 md:pl-14 pr-6 py-3 md:py-4 rounded-xl md:rounded-[1.5rem] border border-slate-200 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 bg-white shadow-sm font-medium transition-all text-sm md:text-base"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <select value={filterDifficulty} onChange={e => setFilterDifficulty(e.target.value)} className="px-4 md:px-6 py-3 md:py-4 rounded-xl md:rounded-2xl border border-slate-200 font-bold text-slate-600 shadow-sm outline-none bg-white text-sm">
              <option value="All">Tất cả mức độ</option>
              {Object.values(Difficulty).map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 md:gap-6">
            {filteredQuestions.length > 0 ? (
              filteredQuestions.map(q => (
                <QuestionCard
                  key={q.id}
                  question={q}
                  onEdit={(q) => { setEditingQuestion(q); setIsFormOpen(true); }}
                  onDelete={async (id) => { if (confirm('Xóa câu hỏi này?')) { await db.delete(id); refreshData(); } }}
                />
              ))
            ) : (
              <div className="text-center py-20 md:py-32 bg-white rounded-3xl border-2 border-dashed border-slate-200">
                <FileText className="mx-auto text-slate-300 mb-6" size={60} />
                <h3 className="text-xl md:text-2xl font-black text-slate-800">Không tìm thấy câu hỏi</h3>
                <p className="text-slate-500 mt-2 font-medium text-sm">Hãy điều chỉnh bộ lọc hoặc thêm mới.</p>
              </div>
            )}
          </div>
        </div>
      </main>

      {isFormOpen && <QuestionForm question={editingQuestion} allQuestions={questions} onSave={handleSaveQuestion} onClose={() => setIsFormOpen(false)} />}
      {isImportOpen && <ImportModal onImport={handleImport} onClose={() => setIsImportOpen(false)} />}

      {isExportOpen && (<ExportModal allQuestions={questions} onExport={handleExport} onClose={() => setIsExportOpen(false)}
      />
      )}
      {isBulkEditOpen && <BulkEditModal allQuestions={questions} onSave={handleSaveQuestion} onClose={() => { setIsBulkEditOpen(false); refreshData(); }} />}
      {isPreviewOpen && exportConfig && <ExamPreview allQuestions={questions} config={exportConfig} onClose={() => setIsPreviewOpen(false)} onExport={handleExported} />}
    </div>
  );
};

export default App;