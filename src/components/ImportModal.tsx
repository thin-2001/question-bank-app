
import React, { useState } from 'react';
import { X, Upload, FileJson, FileText, AlertCircle } from 'lucide-react';
import { Question, QuestionType, Difficulty } from '../types';

interface ImportModalProps {
  onImport: (questions: Question[]) => void;
  onClose: () => void;
}

const ImportModal: React.FC<ImportModalProps> = ({ onImport, onClose }) => {
  const [importData, setImportData] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleImport = () => {
    try {
      const parsed = JSON.parse(importData);
      const questions: Question[] = (Array.isArray(parsed) ? parsed : [parsed]).map(q => ({
        ...q,
        id: q.id || Date.now().toString() + Math.random(),
        createdAt: q.createdAt || Date.now(),
        type: q.type || QuestionType.MULTIPLE_CHOICE,
        difficulty: q.difficulty || Difficulty.EASY,
        grade: q.grade || '10',
        lesson: q.lesson || '1',
      }));
      onImport(questions);
      onClose();
    } catch (e) {
      setError('Định dạng dữ liệu JSON không hợp lệ. Vui lòng kiểm tra lại.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col">
        <div className="px-8 py-6 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Upload className="text-indigo-600" size={24} />
            <h2 className="text-xl font-bold text-slate-800">Nhập dữ liệu hàng loạt</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors"><X size={24} /></button>
        </div>

        <div className="p-8 space-y-6">
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl flex gap-3 text-amber-800 text-sm">
            <AlertCircle className="flex-shrink-0" size={20} />
            <div>
              <p className="font-bold">Hướng dẫn:</p>
              <p>Dán dữ liệu dưới dạng danh sách đối tượng JSON. Mỗi đối tượng cần có các trường: <code>content</code>, <code>type</code>, <code>difficulty</code>, <code>grade</code>, <code>lesson</code>.</p>
            </div>
          </div>

          <textarea 
            className="w-full h-64 p-4 rounded-2xl border border-slate-200 font-mono text-sm outline-none focus:border-indigo-500 bg-slate-50"
            placeholder='[{"content": "Câu hỏi 1", "type": "Trắc nghiệm", "choices": [{"id": "1", "text": "A"}, ...], "correctAnswer": "1"}]'
            value={importData}
            onChange={(e) => {setImportData(e.target.value); setError(null);}}
          />

          {error && <p className="text-rose-500 text-sm font-bold">{error}</p>}

          <div className="flex gap-4">
            <button onClick={onClose} className="flex-1 py-4 font-bold text-slate-500 hover:bg-slate-50 rounded-2xl transition-all">Hủy</button>
            <button 
              onClick={handleImport}
              disabled={!importData.trim()}
              className="flex-[2] py-4 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 shadow-xl transition-all disabled:opacity-50"
            >
              Nhập câu hỏi
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImportModal;