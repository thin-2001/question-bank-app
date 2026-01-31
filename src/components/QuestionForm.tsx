
import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { Question, QuestionType, Difficulty, Choice } from '../types';

interface QuestionFormProps {
  question: Question | null;
  onSave: (q: Question) => void;
  onClose: () => void;
}

const QuestionForm: React.FC<QuestionFormProps> = ({ question, onSave, onClose }) => {
  const [type, setType] = useState<QuestionType>(question?.type || QuestionType.MULTIPLE_CHOICE);
  const [content, setContent] = useState(question?.content || '');
  const [difficulty, setDifficulty] = useState<Difficulty>(question?.difficulty || Difficulty.EASY);
  const [grade, setGrade] = useState(question?.grade || '');
  const [lesson, setLesson] = useState(question?.lesson || '');
  const [source, setSource] = useState(question?.source || '');
  const [choices, setChoices] = useState<Choice[]>(question?.choices || [
    { id: '1', text: '' },
    { id: '2', text: '' },
    { id: '3', text: '' },
    { id: '4', text: '' },
  ]);
  const [correctAnswer, setCorrectAnswer] = useState(question?.correctAnswer || (type === QuestionType.MULTIPLE_CHOICE ? '1' : ''));
  const [showSuccess, setShowSuccess] = useState(false);

  const handleAddChoice = () => {
    setChoices([...choices, { id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`, text: '' }]);
  };

  const handleRemoveChoice = (id: string) => {
    if (choices.length <= 2) return;
    setChoices(choices.filter(c => c.id !== id));
    if (correctAnswer === id) setCorrectAnswer(choices[0].id);
  };

  const handleChoiceChange = (id: string, text: string) => {
    setChoices(choices.map(c => c.id === id ? { ...c, text } : c));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newQuestion: Question = {
      id: question?.id || `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type,
      content,
      difficulty,
      grade,
      lesson,
      source,
      choices: type === QuestionType.MULTIPLE_CHOICE ? choices : [],
      correctAnswer,
      createdAt: question?.createdAt || Date.now()
    };
    
    onSave(newQuestion);

    if (!question) {
      setContent('');
      const resetChoices = [
        { id: '1', text: '' },
        { id: '2', text: '' },
        { id: '3', text: '' },
        { id: '4', text: '' },
      ];
      setChoices(resetChoices);
      setCorrectAnswer(type === QuestionType.MULTIPLE_CHOICE ? '1' : '');
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 2000);
    } else {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-3xl rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col my-auto relative max-h-[95vh]">
        {showSuccess && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-green-600 text-white px-4 py-2 rounded-full shadow-lg z-[70] flex items-center gap-2 animate-bounce text-sm">
            <CheckCircle2 size={16} />
            <span className="font-bold">Đã lưu!</span>
          </div>
        )}
        
        <div className="px-6 py-4 sm:px-8 sm:py-6 bg-slate-50 border-b border-slate-100 flex items-center justify-between sticky top-0 z-10">
          <h2 className="text-xl sm:text-2xl font-black text-slate-800">
            {question ? 'Sửa câu hỏi' : 'Thêm câu hỏi'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6 overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-wider">Loại câu hỏi</label>
              <div className="flex bg-slate-100 p-1 rounded-xl">
                {Object.values(QuestionType).map(t => (
                  <button 
                    key={t}
                    type="button"
                    onClick={() => {
                      setType(t);
                      if (!question) setCorrectAnswer(t === QuestionType.MULTIPLE_CHOICE ? '1' : '');
                    }}
                    className={`flex-1 py-2 text-xs font-black rounded-lg transition-all ${type === t ? 'bg-white shadow text-indigo-600' : 'text-slate-500'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-wider">Mức độ</label>
              <select 
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 font-bold bg-white text-sm"
              >
                {Object.values(Difficulty).map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-wider">Lớp</label>
              <input required className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 font-bold text-sm" value={grade} onChange={(e) => setGrade(e.target.value)} placeholder="VD: 10" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-wider">Bài học</label>
              <input required type="number" className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 font-bold text-sm" value={lesson} onChange={(e) => setLesson(e.target.value)} placeholder="VD: 1" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-wider">Nguồn</label>
              <input className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 font-bold text-sm" value={source} onChange={(e) => setSource(e.target.value)} placeholder="VD: SGK" />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-wider">Nội dung câu hỏi</label>
            <textarea required rows={4} className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 font-medium resize-none text-sm" value={content} onChange={(e) => setContent(e.target.value)} placeholder="Nhập nội dung..." />
          </div>

          {type === QuestionType.MULTIPLE_CHOICE ? (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <label className="text-xs font-black text-slate-400 uppercase tracking-wider">Các phương án</label>
                <button type="button" onClick={handleAddChoice} className="text-indigo-600 text-[10px] font-black hover:underline">+ THÊM</button>
              </div>
              <div className="grid gap-3">
                {choices.map((choice, index) => (
                  <div key={choice.id} className="flex items-center gap-3">
                    <button 
                      type="button"
                      onClick={() => setCorrectAnswer(choice.id)}
                      className={`w-10 h-10 flex-shrink-0 rounded-xl font-black transition-all text-sm ${correctAnswer === choice.id ? 'bg-indigo-600 text-white shadow-lg' : 'bg-slate-100 text-slate-400'}`}
                    >
                      {String.fromCharCode(65 + index)}
                    </button>
                    <input required className="flex-1 px-4 py-2 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 font-medium text-sm" value={choice.text} onChange={(e) => handleChoiceChange(choice.id, e.target.value)} />
                    <button type="button" onClick={() => handleRemoveChoice(choice.id)} className="text-slate-300 hover:text-red-500 transition-colors"><Trash2 size={18}/></button>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-wider">Hướng dẫn / Đáp án</label>
              <textarea rows={3} className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 font-medium resize-none text-sm" value={correctAnswer} onChange={(e) => setCorrectAnswer(e.target.value)} placeholder="Giải chi tiết..." />
            </div>
          )}

          <div className="pt-6 flex flex-col sm:flex-row gap-3 sticky bottom-0 bg-white pb-2">
            <button type="button" onClick={onClose} className="w-full sm:flex-1 py-3 sm:py-4 font-bold text-slate-500 hover:bg-slate-50 rounded-xl transition-all text-sm">Đóng</button>
            <button type="submit" className="w-full sm:flex-[2] py-3 sm:py-4 bg-indigo-600 text-white font-black rounded-xl hover:bg-indigo-700 shadow-xl transition-all active:scale-95 text-sm">
              {question ? 'Cập nhật' : 'Lưu và tiếp tục'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default QuestionForm;