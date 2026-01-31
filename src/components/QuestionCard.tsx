
import React, { useState } from 'react';
import { Edit3, Trash2, Book, Database, Layers, Copy, Check } from 'lucide-react';
import { Question, QuestionType, Difficulty } from '../types';

interface QuestionCardProps {
  question: Question;
  onEdit: (q: Question) => void;
  onDelete: (id: string) => void;
}

const QuestionCard: React.FC<QuestionCardProps> = ({ question, onEdit, onDelete }) => {
  const [copied, setCopied] = useState(false);

  const diffColors = {
    [Difficulty.EASY]: 'bg-green-100 text-green-700 border-green-200',
    [Difficulty.MEDIUM]: 'bg-amber-100 text-amber-700 border-amber-200',
    [Difficulty.HARD]: 'bg-rose-100 text-rose-700 border-rose-200',
  };

  const handleCopy = () => {
    let textToCopy = `${question.content}\n`;
    if (question.type === QuestionType.MULTIPLE_CHOICE) {
      question.choices.forEach((choice, index) => {
        textToCopy += `${String.fromCharCode(65 + index)}. ${choice.text}\n`;
      });
    }
    navigator.clipboard.writeText(textToCopy).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 md:p-6 hover:shadow-lg hover:shadow-slate-200/50 transition-all group flex flex-col md:flex-row gap-4 md:gap-6 relative">
      <div className="flex-1">
        <div className="flex flex-wrap gap-1.5 md:gap-2 mb-3">
          <span className={`px-2 py-0.5 rounded-full text-[9px] md:text-[10px] font-black uppercase border ${diffColors[question.difficulty]}`}>
            {question.difficulty}
          </span>
          <span className="px-2 py-0.5 rounded-full text-[9px] md:text-[10px] font-black uppercase bg-indigo-50 text-indigo-700 border border-indigo-100">
            {question.type}
          </span>
          <div className="flex items-center gap-1 text-[9px] md:text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full whitespace-nowrap">
            <Layers size={10} /> Lớp {question.grade}
          </div>
          <div className="flex items-center gap-1 text-[9px] md:text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full whitespace-nowrap">
            <Book size={10} /> Bài {question.lesson}
          </div>
          {question.source && (
            <div className="hidden xs:flex items-center gap-1 text-[9px] md:text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full whitespace-nowrap">
              <Database size={10} /> {question.source}
            </div>
          )}
        </div>
        
        <p className="text-slate-800 font-medium leading-relaxed mb-4 text-sm md:text-base whitespace-pre-wrap">
          {question.content}
        </p>

        {question.type === QuestionType.MULTIPLE_CHOICE && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-2 md:mb-0">
            {question.choices.map((choice, i) => (
              <div key={choice.id} className={`text-xs md:text-sm py-2 px-3 rounded-lg border flex gap-2 ${question.correctAnswer === choice.id ? 'bg-green-50 border-green-200 text-green-800 font-bold' : 'bg-slate-50 border-slate-100 text-slate-600'}`}>
                <span className="font-black opacity-60">{String.fromCharCode(65 + i)}.</span>
                <span className="truncate">{choice.text}</span>
              </div>
            ))}
          </div>
        )}

        {question.type === QuestionType.ESSAY && (
          <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-xs md:text-sm text-slate-600">
            <span className="font-black text-[10px] text-slate-400 uppercase block mb-1">Đáp án gợi ý:</span>
            {question.correctAnswer || '(Chưa có)'}
          </div>
        )}
      </div>

      <div className="flex md:flex-col gap-2 border-t md:border-t-0 md:border-l border-slate-100 pt-3 md:pt-0 md:pl-4">
        <button onClick={handleCopy} className={`flex-1 md:flex-none p-2 rounded-xl transition-all flex items-center justify-center ${copied ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>
          {copied ? <Check size={18} /> : <Copy size={18} />}
          <span className="md:hidden ml-2 text-xs font-bold">Copy</span>
        </button>
        <button onClick={() => onEdit(question)} className="flex-1 md:flex-none p-2 bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white rounded-xl transition-all flex items-center justify-center">
          <Edit3 size={18} />
          <span className="md:hidden ml-2 text-xs font-bold">Sửa</span>
        </button>
        <button onClick={() => onDelete(question.id)} className="flex-1 md:flex-none p-2 bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white rounded-xl transition-all flex items-center justify-center">
          <Trash2 size={18} />
          <span className="md:hidden ml-2 text-xs font-bold">Xóa</span>
        </button>
      </div>
    </div>
  );
};

export default QuestionCard;