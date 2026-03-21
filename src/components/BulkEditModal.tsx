
import React, { useState, useMemo, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, Save, Settings2, Trash2, Plus, CheckCircle2 } from 'lucide-react';
import { Question, QuestionType, Difficulty, Choice } from '../types';

interface BulkEditModalProps {
  allQuestions: Question[];
  onSave: (q: Question) => Promise<void>;
  onClose: () => void;
}

const BulkEditModal: React.FC<BulkEditModalProps> = ({ allQuestions, onSave, onClose }) => {
  const [filterGrade, setFilterGrade] = useState<string>('All');
  const [filterDifficulty, setFilterDifficulty] = useState<string>('All');
  const [isEditing, setIsEditing] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [editingQuestions, setEditingQuestions] = useState<Question[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [showNotice, setShowNotice] = useState(false);

  const uniqueGrades = useMemo(() => {
    const grades = allQuestions.map(q => q.grade);
    return Array.from(new Set(grades)).sort((a: string, b: string) => a.localeCompare(b, undefined, {numeric: true}));
  }, [allQuestions]);

  const handleStartEditing = () => {
    const filtered = allQuestions.filter(q => {
      const gradeMatch = filterGrade === 'All' || q.grade === filterGrade;
      const diffMatch = filterDifficulty === 'All' || q.difficulty === filterDifficulty;
      return gradeMatch && diffMatch;
    });

    if (filtered.length === 0) {
      alert("Không tìm thấy câu hỏi nào phù hợp với điều kiện đã chọn!");
      return;
    }

    filtered.sort((a, b) => {
      const cmp = a.lesson.localeCompare(b.lesson, undefined, {numeric: true});
      if (cmp !== 0) return cmp;
      return a.createdAt - b.createdAt;
    });

    setEditingQuestions(JSON.parse(JSON.stringify(filtered))); // Deep copy for editing
    setCurrentIndex(0);
    setIsEditing(true);
  };

  const currentQ = editingQuestions[currentIndex];

  const handleUpdateCurrent = async () => {
    setIsSaving(true);
    try {
      await onSave(currentQ);
      setShowNotice(true);
      setTimeout(() => setShowNotice(false), 2000);
    } finally {
      setIsSaving(false);
    }
  };

  const updateField = (field: keyof Question, value: any) => {
    const updated = [...editingQuestions];
    updated[currentIndex] = { ...updated[currentIndex], [field]: value };
    setEditingQuestions(updated);
  };

  const updateChoice = (id: string, text: string) => {
    const updated = [...editingQuestions];
    const q = updated[currentIndex];
    q.choices = q.choices.map(c => c.id === id ? { ...c, text } : c);
    setEditingQuestions(updated);
  };

  const handleAddChoice = () => {
    const updated = [...editingQuestions];
    const q = updated[currentIndex];
    q.choices = [...q.choices, { id: Date.now().toString(), text: '' }];
    setEditingQuestions(updated);
  };

  const handleRemoveChoice = (id: string) => {
    const updated = [...editingQuestions];
    const q = updated[currentIndex];
    if (q.choices.length <= 2) return;
    q.choices = q.choices.filter(c => c.id !== id);
    if (q.correctAnswer === id) q.correctAnswer = q.choices[0].id;
    setEditingQuestions(updated);
  };

  if (!isEditing) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
        <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden">
          <div className="px-8 py-6 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
              <Settings2 size={20} className="text-indigo-600" />
              Sửa hàng loạt
            </h2>
            <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors"><X size={20} /></button>
          </div>
          <div className="p-8 space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Chọn Lớp</label>
              <select 
                value={filterGrade} 
                onChange={e => setFilterGrade(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 font-bold bg-white"
              >
                <option value="All">Tất cả các lớp</option>
                {uniqueGrades.map(g => <option key={g} value={g}>Lớp {g}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Chọn Mức độ khó</label>
              <select 
                value={filterDifficulty} 
                onChange={e => setFilterDifficulty(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 font-bold bg-white"
              >
                <option value="All">Tất cả mức độ</option>
                {Object.values(Difficulty).map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <button 
              onClick={handleStartEditing}
              className="w-full py-4 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 shadow-xl transition-all active:scale-95"
            >
              Bắt đầu chỉnh sửa
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden flex flex-col my-8 h-[90vh] relative">
        {showNotice && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 bg-green-600 text-white px-6 py-2 rounded-full shadow-lg z-[60] flex items-center gap-2 animate-in fade-in slide-in-from-top-4 duration-300">
            <CheckCircle2 size={18} />
            <span className="font-bold">Đã cập nhật dữ liệu!</span>
          </div>
        )}

        {/* Header */}
        <div className="px-8 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-indigo-600 text-white px-3 py-1 rounded-full text-xs font-black">
              {currentIndex + 1} / {editingQuestions.length}
            </div>
            <h2 className="text-lg font-black text-slate-800">Chỉnh sửa nội dung</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors"><X size={20} /></button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase">Lớp</label>
              <input 
                value={currentQ.grade}
                onChange={e => updateField('grade', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 font-bold text-sm outline-none focus:border-indigo-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase">Bài học</label>
              <input 
                type="text"
                value={currentQ.lesson}
                onChange={e => updateField('lesson', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 font-bold text-sm outline-none focus:border-indigo-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase">Loại</label>
              <select 
                value={currentQ.type}
                onChange={e => updateField('type', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 font-bold text-sm outline-none focus:border-indigo-500"
              >
                {Object.values(QuestionType).map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase">Mức độ</label>
              <select 
                value={currentQ.difficulty}
                onChange={e => updateField('difficulty', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 font-bold text-sm outline-none focus:border-indigo-500"
              >
                {Object.values(Difficulty).map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase">Nguồn</label>
              <input 
                value={currentQ.source}
                onChange={e => updateField('source', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 font-bold text-sm outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase">Nội dung câu hỏi</label>
            <textarea 
              rows={4}
              value={currentQ.content}
              onChange={e => updateField('content', e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 font-medium outline-none focus:border-indigo-500 resize-none"
            />
          </div>

          {currentQ.type === QuestionType.MULTIPLE_CHOICE ? (
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-black text-slate-400 uppercase">Các lựa chọn</label>
                <button onClick={handleAddChoice} className="text-[10px] font-black text-indigo-600 hover:underline">+ THÊM</button>
              </div>
              <div className="space-y-2">
                {currentQ.choices.map((choice, idx) => (
                  <div key={choice.id} className="flex items-center gap-2">
                    <button 
                      onClick={() => updateField('correctAnswer', choice.id)}
                      className={`w-8 h-8 flex-shrink-0 rounded-lg font-black text-xs transition-all ${currentQ.correctAnswer === choice.id ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-100 text-slate-400'}`}
                    >
                      {String.fromCharCode(65 + idx)}
                    </button>
                    <input 
                      value={choice.text}
                      onChange={e => updateChoice(choice.id, e.target.value)}
                      className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-sm outline-none focus:border-indigo-500"
                    />
                    <button onClick={() => handleRemoveChoice(choice.id)} className="text-slate-300 hover:text-red-500"><Trash2 size={16}/></button>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase">Đáp án / Hướng dẫn</label>
              <textarea 
                rows={3}
                value={currentQ.correctAnswer}
                onChange={e => updateField('correctAnswer', e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 font-medium outline-none focus:border-indigo-500 resize-none"
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-8 py-6 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <div className="flex gap-2">
            <button 
              disabled={currentIndex === 0}
              onClick={() => { setCurrentIndex(prev => prev - 1); setShowNotice(false); }}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-30 transition-all"
            >
              <ChevronLeft size={18} /> Câu trước
            </button>
            <button 
              disabled={currentIndex === editingQuestions.length - 1}
              onClick={() => { setCurrentIndex(prev => prev + 1); setShowNotice(false); }}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-30 transition-all"
            >
              Kế tiếp <ChevronRight size={18} />
            </button>
          </div>

          <div className="flex gap-2">
            <button 
              onClick={onClose}
              className="px-6 py-2 bg-slate-200 text-slate-600 rounded-xl text-sm font-bold hover:bg-slate-300 transition-all"
            >
              Đóng
            </button>
            <button 
              onClick={handleUpdateCurrent}
              disabled={isSaving}
              className="flex items-center gap-2 px-8 py-2 bg-indigo-600 text-white rounded-xl text-sm font-black hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all disabled:opacity-50"
            >
              <Save size={18} />
              {isSaving ? 'Đang lưu...' : 'Cập nhật'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BulkEditModal;