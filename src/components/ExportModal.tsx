
import React, { useState, useMemo } from 'react';
import { X, FileDown } from 'lucide-react';
import { Question, ExportConfig, QuestionType, Difficulty } from '../types';

interface ExportModalProps {
  allQuestions: Question[];
  onExport: (config: ExportConfig) => void;
  onClose: () => void;
}

const ExportModal: React.FC<ExportModalProps> = ({ allQuestions, onExport, onClose }) => {
  const [selectedGrades, setSelectedGrades] = useState<string[]>([]);
  const [numMcqEasy, setNumMcqEasy] = useState(0);
  const [numMcqMedium, setNumMcqMedium] = useState(0);
  const [numMcqHard, setNumMcqHard] = useState(0);
  const [numEssayEasy, setNumEssayEasy] = useState(0);
  const [numEssayMedium, setNumEssayMedium] = useState(0);
  const [numEssayHard, setNumEssayHard] = useState(0);
  const [lessonStart, setLessonStart] = useState('1');
  const [lessonEnd, setLessonEnd] = useState('999');
  const [shuffleChoices, setShuffleChoices] = useState(true);
  const [schoolName, setSchoolName] = useState('GIÁO PHẬN VINH');
  const [examName, setExamName] = useState('ĐỀ KIỂM TRA');
  const [academicYear, setAcademicYear] = useState('');
  const [duration, setDuration] = useState('45 phút');
  const [customFooter, setCustomFooter] = useState('Chúc các em làm bài tốt!');

  const uniqueGrades = useMemo(() => {
    const grades = allQuestions.map(q => q.grade);
    return Array.from(new Set(grades)).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  }, [allQuestions]);

  const handleGradeToggle = (grade: string) => {
    setSelectedGrades(prev => 
      prev.includes(grade) ? prev.filter(g => g !== grade) : [...prev, grade]
    );
  };

  const availableQuestions = useMemo(() => {
    const filterByGradeAndLesson = (q: Question) => {
      const gradeMatch = selectedGrades.length === 0 || selectedGrades.includes(q.grade);
      const lStart = parseInt(lessonStart) || 0;
      const lEnd = parseInt(lessonEnd) || 999;
      const qLesson = parseInt(q.lesson) || 0;
      return gradeMatch && qLesson >= lStart && qLesson <= lEnd;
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
  }, [allQuestions, selectedGrades, lessonStart, lessonEnd]);

  const handleExport = () => {
    const config: ExportConfig = {
      difficulties: Object.values(Difficulty),
      types: Object.values(QuestionType),
      shuffleChoices,
      includeSources: true,
      grades: selectedGrades,
      numMcqEasy,
      numMcqMedium,
      numMcqHard,
      numEssayEasy,
      numEssayMedium,
      numEssayHard,
      lessonStart,
      lessonEnd,
      schoolName,
      examName,
      academicYear,
      duration,
      customFooter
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
          {/* Thông tin đề thi */}
          <div className="space-y-4">
            <h3 className="text-sm font-black text-slate-700 uppercase tracking-wider">Thông tin đề thi</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-600 mb-1 block">Tên trường</label>
                <input 
                  value={schoolName}
                  onChange={e => setSchoolName(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 text-sm"
                  placeholder="GIÁO PHẬN VINH"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600 mb-1 block">Tên kỳ thi</label>
                <input 
                  value={examName}
                  onChange={e => setExamName(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 text-sm"
                  placeholder="GIÁO XỨ "
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600 mb-1 block">Năm học</label>
                <input 
                  value={academicYear}
                  onChange={e => setAcademicYear(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 text-sm"
                  placeholder="NHẬP NĂM HỌC"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600 mb-1 block">Thời gian</label>
                <input 
                  value={duration}
                  onChange={e => setDuration(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 text-sm"
                  placeholder="45 phút"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 mb-1 block">Lời chúc (Footer)</label>
              <input 
                value={customFooter}
                onChange={e => setCustomFooter(e.target.value)}
                className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 text-sm"
                placeholder="Chúc các em làm bài tốt!"
              />
            </div>
          </div>

          {/* Chọn lớp */}
          <div className="space-y-3">
            <h3 className="text-sm font-black text-slate-700 uppercase tracking-wider">Chọn lớp/khối</h3>
            <div className="flex flex-wrap gap-2">
              {uniqueGrades.map(grade => (
                <button
                  key={grade}
                  onClick={() => handleGradeToggle(grade)}
                  className={`px-4 py-2 rounded-xl font-bold text-sm transition-all ${
                    selectedGrades.includes(grade)
                      ? 'bg-indigo-600 text-white shadow-lg'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Lớp {grade}
                </button>
              ))}
              {uniqueGrades.length === 0 && (
                <p className="text-sm text-slate-400 italic">Chưa có dữ liệu lớp</p>
              )}
            </div>
          </div>

          {/* Phạm vi bài học */}
          <div className="space-y-3">
            <h3 className="text-sm font-black text-slate-700 uppercase tracking-wider">Phạm vi bài học</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-600 mb-1 block">Từ bài</label>
                <input 
                  type="number"
                  value={lessonStart}
                  onChange={e => setLessonStart(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 text-sm"
                  min="1"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600 mb-1 block">Đến bài</label>
                <input 
                  type="number"
                  value={lessonEnd}
                  onChange={e => setLessonEnd(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 text-sm"
                  min="1"
                />
              </div>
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