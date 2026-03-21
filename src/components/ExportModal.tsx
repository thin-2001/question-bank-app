
import React, { useState, useMemo } from 'react';
import { X, FileDown } from 'lucide-react';
import { Question, ExportConfig, QuestionType, Difficulty } from '../types';

interface ExportModalProps {
  allQuestions: Question[];
  onExport: (config: ExportConfig) => void;
  onClose: () => void;
}

const ExportModal: React.FC<ExportModalProps> = ({ allQuestions, onExport, onClose }) => {
  const [selectedGrade, setSelectedGrade] = useState<string>('');
  const [numMcqEasy, setNumMcqEasy] = useState(0);
  const [numMcqMedium, setNumMcqMedium] = useState(0);
  const [numMcqHard, setNumMcqHard] = useState(0);
  const [numEssayEasy, setNumEssayEasy] = useState(0);
  const [numEssayMedium, setNumEssayMedium] = useState(0);
  const [numEssayHard, setNumEssayHard] = useState(0);
  const [lessonRange, setLessonRange] = useState('');
  const [shuffleChoices, setShuffleChoices] = useState(true);

  const uniqueGrades = useMemo(() => {
    const grades = allQuestions.map(q => q.grade);
    return Array.from(new Set(grades)).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  }, [allQuestions]);

  const lessonRangeLabel = useMemo(() => {
    if (!selectedGrade) return '';
    const lessons = allQuestions.filter(q => q.grade === selectedGrade).map(q => q.lesson);
    if (lessons.length === 0) return '(Chưa có bài nào)';
    
    const sorted = Array.from(new Set(lessons)).sort((a, b) => a.localeCompare(b, undefined, {numeric: true}));
    const first = sorted[0];
    const last = sorted[sorted.length - 1];
    
    if (first === last) return `(Đang có bài ${first})`;
    return `(Đang có từ bài ${first} đến bài ${last})`;
  }, [allQuestions, selectedGrade]);

  const uniqueLessonsForGrade = useMemo(() => {
    if (!selectedGrade) return [];
    const lessons = allQuestions.filter(q => q.grade === selectedGrade).map(q => q.lesson);
    return Array.from(new Set(lessons)).sort((a, b) => a.localeCompare(b, undefined, {numeric: true}));
  }, [allQuestions, selectedGrade]);

  const parsedLessonRange = useMemo(() => {
    const lessons = new Set<string>();
    if (!lessonRange.trim()) return lessons;

    const parts = lessonRange.split(',');
    for (const part of parts) {
      if (part.includes('-')) {
        const [startStr, endStr] = part.split('-');
        const start = startStr?.trim();
        const end = endStr?.trim();
        
        if (start && end) {
          for (const l of uniqueLessonsForGrade) {
            const cmpStart = l.localeCompare(start, undefined, {numeric: true});
            const cmpEnd = l.localeCompare(end, undefined, {numeric: true});
            if (cmpStart >= 0 && cmpEnd <= 0) {
              lessons.add(l);
            }
          }
        }
      } else {
        const val = part.trim();
        if (val) lessons.add(val);
      }
    }
    return lessons;
  }, [lessonRange, uniqueLessonsForGrade]);

  const availableQuestions = useMemo(() => {
    const filterByGradeAndLesson = (q: Question) => {
      if (!selectedGrade) return false;
      const gradeMatch = q.grade === selectedGrade;
      const qLesson = q.lesson.trim();

      const lessonMatch = lessonRange.trim() === '' ? true : parsedLessonRange.has(qLesson);

      return gradeMatch && lessonMatch;
    };

    const mcqEasy = allQuestions.filter(q =>
      q.type === QuestionType.MULTIPLE_CHOICE &&
      q.difficulty === Difficulty.EASY &&
      filterByGradeAndLesson(q)
    ).length;

    const mcqMedium = allQuestions.filter(q =>
      q.type === QuestionType.MULTIPLE_CHOICE &&
      q.difficulty === Difficulty.MEDIUM &&
      filterByGradeAndLesson(q)
    ).length;

    const mcqHard = allQuestions.filter(q =>
      q.type === QuestionType.MULTIPLE_CHOICE &&
      q.difficulty === Difficulty.HARD &&
      filterByGradeAndLesson(q)
    ).length;

    const essayEasy = allQuestions.filter(q =>
      q.type === QuestionType.ESSAY &&
      q.difficulty === Difficulty.EASY &&
      filterByGradeAndLesson(q)
    ).length;

    const essayMedium = allQuestions.filter(q =>
      q.type === QuestionType.ESSAY &&
      q.difficulty === Difficulty.MEDIUM &&
      filterByGradeAndLesson(q)
    ).length;

    const essayHard = allQuestions.filter(q =>
      q.type === QuestionType.ESSAY &&
      q.difficulty === Difficulty.HARD &&
      filterByGradeAndLesson(q)
    ).length;

    return { mcqEasy, mcqMedium, mcqHard, essayEasy, essayMedium, essayHard };
  }, [allQuestions, selectedGrade, lessonRange, parsedLessonRange]);

  const handleExport = () => {
    const config: ExportConfig = {
      difficulties: Object.values(Difficulty),
      types: Object.values(QuestionType),
      shuffleChoices,
      includeSources: true,
      grades: selectedGrade ? [selectedGrade] : [],
      numMcqEasy,
      numMcqMedium,
      numMcqHard,
      numEssayEasy,
      numEssayMedium,
      numEssayHard,
      lessonRange
    };

    onExport(config);
  };

  const totalQuestions = numMcqEasy + numMcqMedium + numMcqHard + numEssayEasy + numEssayMedium + numEssayHard;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden my-8">
        <div className="px-8 py-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-black">Cấu hình xuất đề thi</h2>
            <p className="text-indigo-100 text-sm font-medium mt-1">Tùy chỉnh đề thi theo yêu cầu của bạn</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="p-8 max-h-[70vh] overflow-y-auto space-y-6">
          {/* Chọn lớp */}
          <div className="space-y-3">
            <h3 className="text-sm font-black text-slate-700 uppercase tracking-wider">Chọn lớp/khối</h3>
            <select
              value={selectedGrade}
              onChange={e => setSelectedGrade(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 font-bold text-sm bg-white"
            >
              <option value="" disabled>-- Chọn một lớp --</option>
              {uniqueGrades.map(grade => (
                <option key={grade} value={grade}>Lớp {grade}</option>
              ))}
            </select>
            {uniqueGrades.length === 0 && (
              <p className="text-sm text-slate-400 italic mt-1">Chưa có dữ liệu lớp</p>
            )}
          </div>

          {/* Phạm vi bài học */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-black text-slate-700 uppercase tracking-wider">Phạm vi bài học</h3>
              {selectedGrade && <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">{lessonRangeLabel}</span>}
            </div>
            <div>
              <input
                type="text"
                value={lessonRange}
                onChange={e => setLessonRange(e.target.value)}
                disabled={!selectedGrade}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 text-sm font-medium disabled:bg-slate-50 disabled:text-slate-400"
                placeholder="VD: 1-5 Hoặc 1, 3, 5 (Để trống để chọn tất cả các bài trong lớp)"
              />
            </div>
          </div>

          {/* Số lượng câu hỏi trắc nghiệm */}
          <div className="space-y-3">
            <h3 className="text-sm font-black text-slate-700 uppercase tracking-wider">
              Câu hỏi trắc nghiệm
            </h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-bold text-green-600 mb-1 block">
                  Dễ (có {availableQuestions.mcqEasy})
                </label>
                <input
                  type="number"
                  value={numMcqEasy}
                  onChange={e => setNumMcqEasy(Math.min(parseInt(e.target.value) || 0, availableQuestions.mcqEasy))}
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:border-green-500 text-sm"
                  min="0"
                  max={availableQuestions.mcqEasy}
                />
              </div>
              <div>
                <label className="text-xs font-bold text-amber-600 mb-1 block">
                  Trung bình (có {availableQuestions.mcqMedium})
                </label>
                <input
                  type="number"
                  value={numMcqMedium}
                  onChange={e => setNumMcqMedium(Math.min(parseInt(e.target.value) || 0, availableQuestions.mcqMedium))}
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:border-amber-500 text-sm"
                  min="0"
                  max={availableQuestions.mcqMedium}
                />
              </div>
              <div>
                <label className="text-xs font-bold text-rose-600 mb-1 block">
                  Khó (có {availableQuestions.mcqHard})
                </label>
                <input
                  type="number"
                  value={numMcqHard}
                  onChange={e => setNumMcqHard(Math.min(parseInt(e.target.value) || 0, availableQuestions.mcqHard))}
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:border-rose-500 text-sm"
                  min="0"
                  max={availableQuestions.mcqHard}
                />
              </div>
            </div>
          </div>

          {/* Số lượng câu hỏi tự luận */}
          <div className="space-y-3">
            <h3 className="text-sm font-black text-slate-700 uppercase tracking-wider">
              Câu hỏi tự luận
            </h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-bold text-green-600 mb-1 block">
                  Dễ (có {availableQuestions.essayEasy})
                </label>
                <input
                  type="number"
                  value={numEssayEasy}
                  onChange={e => setNumEssayEasy(Math.min(parseInt(e.target.value) || 0, availableQuestions.essayEasy))}
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:border-green-500 text-sm"
                  min="0"
                  max={availableQuestions.essayEasy}
                />
              </div>
              <div>
                <label className="text-xs font-bold text-amber-600 mb-1 block">
                  Trung bình (có {availableQuestions.essayMedium})
                </label>
                <input
                  type="number"
                  value={numEssayMedium}
                  onChange={e => setNumEssayMedium(Math.min(parseInt(e.target.value) || 0, availableQuestions.essayMedium))}
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:border-amber-500 text-sm"
                  min="0"
                  max={availableQuestions.essayMedium}
                />
              </div>
              <div>
                <label className="text-xs font-bold text-rose-600 mb-1 block">
                  Khó (có {availableQuestions.essayHard})
                </label>
                <input
                  type="number"
                  value={numEssayHard}
                  onChange={e => setNumEssayHard(Math.min(parseInt(e.target.value) || 0, availableQuestions.essayHard))}
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:border-rose-500 text-sm"
                  min="0"
                  max={availableQuestions.essayHard}
                />
              </div>
            </div>
          </div>

          {/* Tùy chọn */}
          <div className="space-y-3">
            <h3 className="text-sm font-black text-slate-700 uppercase tracking-wider">Tùy chọn</h3>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={shuffleChoices}
                onChange={e => setShuffleChoices(e.target.checked)}
                className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span className="text-sm font-bold text-slate-700">Xáo trộn thứ tự đáp án</span>
            </label>
          </div>

          {/* Tổng kết */}
          <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-2xl border-2 border-indigo-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-black text-slate-500 uppercase">Tổng số câu hỏi</p>
                <p className="text-4xl font-black text-indigo-600">{totalQuestions}</p>
              </div>
              <div className="text-right text-sm">
                <p className="text-slate-600 font-bold">Trắc nghiệm: {numMcqEasy + numMcqMedium + numMcqHard}</p>
                <p className="text-slate-600 font-bold">Tự luận: {numEssayEasy + numEssayMedium + numEssayHard}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="px-8 py-6 bg-slate-50 border-t border-slate-100 flex gap-4">
          <button
            onClick={onClose}
            className="flex-1 py-4 font-bold text-slate-500 hover:bg-slate-100 rounded-2xl transition-all"
          >
            Hủy
          </button>
          <button
            onClick={handleExport}
            disabled={totalQuestions === 0}
            className="flex-[2] py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-black rounded-2xl hover:from-indigo-700 hover:to-purple-700 shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <FileDown size={20} />
            Xem trước & Xuất đề ({totalQuestions} câu)
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExportModal;