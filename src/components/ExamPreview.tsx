import React, { useMemo, useState } from 'react';
import { X, Printer, Download, FileCode } from 'lucide-react';
import { Question, ExportConfig, QuestionType, Difficulty } from '../types';

interface ExamPreviewProps {
  allQuestions: Question[];
  config: ExportConfig;
  onClose: () => void;
  onExport?: (config: ExportConfig) => void;  // Add this line
}

const ExamPreview: React.FC<ExamPreviewProps> = ({ allQuestions, config, onExport, onClose }) => {
  const [activeTab, setActiveTab] = useState<'exam' | 'answers'>('exam');
  const [hasExported, setHasExported] = useState(false);

  const uniqueLessonsForGrade = useMemo(() => {
    if (!config.grades || config.grades.length === 0) return [];
    const lessons = allQuestions.filter(q => config.grades.includes(q.grade)).map(q => q.lesson);
    return Array.from(new Set(lessons)).sort((a, b) => a.localeCompare(b, undefined, {numeric: true}));
  }, [allQuestions, config.grades]);

  const parsedLessonRange = useMemo(() => {
    const lessons = new Set<string>();
    if (!config.lessonRange?.trim()) return lessons;

    const parts = config.lessonRange.split(',');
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
  }, [config.lessonRange, uniqueLessonsForGrade]);

  const handleCloseClick = () => {
    if (hasExported && onExport) {
      onExport(config);
    } else {
      onClose();
    }
  };

  const selectedQuestions = useMemo(() => {
    const filterPool = (type: QuestionType, difficulty: Difficulty) => {
      return allQuestions.filter(q => {
        const gradeMatch = config.grades.length === 0 || config.grades.includes(q.grade);
        const qLesson = q.lesson.trim();
        const lessonMatch = (!config.lessonRange || config.lessonRange.trim() === '') ? true : parsedLessonRange.has(qLesson);
        return q.type === type && q.difficulty === difficulty && gradeMatch && lessonMatch;
      });
    };

    const selectRandom = (arr: Question[], n: number) => [...arr].sort(() => Math.random() - 0.5).slice(0, n);

    const finalMcqs = [
      ...selectRandom(filterPool(QuestionType.MULTIPLE_CHOICE, Difficulty.EASY), config.numMcqEasy),
      ...selectRandom(filterPool(QuestionType.MULTIPLE_CHOICE, Difficulty.MEDIUM), config.numMcqMedium),
      ...selectRandom(filterPool(QuestionType.MULTIPLE_CHOICE, Difficulty.HARD), config.numMcqHard)
    ].map(q => config.shuffleChoices ? { ...q, choices: [...q.choices].sort(() => Math.random() - 0.5) } : q);

    const finalEssays = [
      ...selectRandom(filterPool(QuestionType.ESSAY, Difficulty.EASY), config.numEssayEasy),
      ...selectRandom(filterPool(QuestionType.ESSAY, Difficulty.MEDIUM), config.numEssayMedium),
      ...selectRandom(filterPool(QuestionType.ESSAY, Difficulty.HARD), config.numEssayHard)
    ];

    return {
      mcqs: finalMcqs,
      essays: finalEssays,
      all: [...finalMcqs, ...finalEssays]
    };
  }, [allQuestions, config]);

  const getTimestamp = () => {
    const now = new Date();
    return now.getFullYear().toString() + 
           (now.getMonth() + 1).toString().padStart(2, '0') + 
           now.getDate().toString().padStart(2, '0') + "_" + 
           now.getHours().toString().padStart(2, '0') + 
           now.getMinutes().toString().padStart(2, '0');
  };

  const getFileGradeLabel = () => {
    return config.grades.length > 0 ? `Lop_${config.grades.join('_')}` : "TuDo";
  };

  const downloadFile = (content: string, fileName: string, contentType: string) => {
    const a = document.createElement("a");
    const file = new Blob([content], { type: contentType });
    a.href = URL.createObjectURL(file);
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  // Logic sinh nội dung văn bản thuần túy (.txt)
  const generateTxtContent = (mode: 'exam' | 'answers') => {
    let text = mode === 'exam' ? 'ĐỀ THI ĐỊNH KỲ\n' : 'ĐÁP ÁN & HƯỚNG DẪN CHẤM\n';
    text += `Lớp: ${config.grades.join(', ')} | Phạm vi bài: ${config.lessonRange || 'Tất cả'}\n`;
    text += '---------------------------------\n\n';

    if (mode === 'exam') {
      if (selectedQuestions.mcqs.length > 0) {
        text += 'PHẦN I: TRẮC NGHIỆM\n\n';
        selectedQuestions.mcqs.forEach((q, i) => {
          text += `Câu ${i + 1}: ${q.content}\n`;
          q.choices.forEach((c, idx) => {
            text += `${String.fromCharCode(65 + idx)}. ${c.text}\n`;
          });
          text += '\n';
        });
      }
      if (selectedQuestions.essays.length > 0) {
        text += '\nPHẦN II: TỰ LUẬN\n\n';
        selectedQuestions.essays.forEach((q, i) => {
          const qIdx = selectedQuestions.mcqs.length + i + 1;
          text += `Câu ${qIdx}: ${q.content}\n`;
          text += '(Trả lời: ....................................................)\n\n';
        });
      }
    } else {
      text += 'I. BẢNG ĐÁP ÁN TRẮC NGHIỆM\n';
      text += `Câu\t| Đáp án\t| Bài\t| Nguồn\n`;
      text += `------------------------------------------------------\n`;
      selectedQuestions.mcqs.forEach((q, i) => {
        const ansIdx = q.choices.findIndex(c => c.id === q.correctAnswer);
        text += `${i + 1}\t| ${String.fromCharCode(65 + ansIdx)}\t| ${q.lesson}\t| ${q.source || ''}\n`;
      });
      text += '\nII. BẢNG ĐÁP ÁN TỰ LUẬN\n';
      text += `Câu\t| Đáp án / Hướng dẫn\t| Bài\t| Nguồn\n`;
      text += `------------------------------------------------------\n`;
      selectedQuestions.essays.forEach((q, i) => {
        const qIdx = selectedQuestions.mcqs.length + i + 1;
        text += `${qIdx}\t| ${q.correctAnswer}\t| ${q.lesson}\t| ${q.source || ''}\n`;
      });
    }
    return text;
  };

  const handleDownloadAllTxt = async () => {
    const timestamp = getTimestamp();
    const grade = getFileGradeLabel();
    const examText = generateTxtContent('exam');
    const answerText = generateTxtContent('answers');
    
    if (window.electronAPI && window.electronAPI.saveExamFiles) {
      const success = await window.electronAPI.saveExamFiles({
        examFilename: `DE_THI_${grade}_${timestamp}.txt`,
        examContent: examText,
        ansFilename: `DAP_AN_${grade}_${timestamp}.txt`,
        ansContent: answerText,
        ext: 'txt'
      });
      if (success) setHasExported(true);
    } else {
      downloadFile(examText, `DE_THI_${grade}_${timestamp}.txt`, 'text/plain');
      setTimeout(() => {
        downloadFile(answerText, `DAP_AN_${grade}_${timestamp}.txt`, 'text/plain');
        setHasExported(true);
      }, 400);
    }
  };

  // Logic sinh nội dung HTML cho Word (.doc)
  const generateDocHtml = (mode: 'exam' | 'answers') => {
    const header = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head><meta charset='utf-8'><title>Export Word</title>
      <style>
        body { font-family: 'Times New Roman', serif; line-height: 1.5; font-size: 12pt; }
        .center { text-align: center; }
        .bold { font-weight: bold; }
        .exam-header { width: 100%; margin-bottom: 20px; }
        .exam-title { font-size: 14pt; font-weight: bold; text-transform: uppercase; text-align: center; margin-bottom: 10px; }
        .section-title { font-weight: bold; text-transform: uppercase; margin-top: 20px; margin-bottom: 10px; border-bottom: 1px solid black; }
        .question { margin-bottom: 10px; page-break-inside: avoid; }
        .choices-grid { display: block; margin-left: 20px; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        th, td { border: 1px solid black; padding: 6px; }
        .t-center { text-align: center; }
      </style>
      </head><body>
    `;
    const footer = "</body></html>";

    let body = `
      <div class="exam-title">${mode === 'exam' ? 'ĐỀ THI ĐỊNH KỲ' : 'HƯỚNG DẪN CHẤM & ĐÁP ÁN'}</div>
      <div class="center" style="font-style:italic; margin-bottom: 20px;">
        Lớp: ${config.grades.join(', ')} | Phạm vi bài: ${config.lessonRange || 'Tất cả'}
      </div>
    `;

    if (mode === 'exam') {
      body += `
        <div style="border: 1px solid black; padding: 10px; margin-bottom: 20px;">
          Họ và tên: ..................................................................................... SBD: ......................
        </div>
      `;

      if (selectedQuestions.mcqs.length > 0) {
        body += `<div class="section-title">PHẦN I: CÂU HỎI TRẮC NGHIỆM</div>`;
        selectedQuestions.mcqs.forEach((q, index) => {
          body += `<div class="question"><b>Câu ${index + 1}:</b> ${q.content}</div>`;
          body += `<div class="choices-grid">`;
          q.choices.forEach((c, idx) => {
            body += `<div><b>${String.fromCharCode(65 + idx)}.</b> ${c.text}</div>`;
          });
          body += `</div>`;
        });
      }

      if (selectedQuestions.essays.length > 0) {
        body += `<div class="section-title" style="margin-top:30px;">PHẦN II: CÂU HỎI TỰ LUẬN</div>`;
        selectedQuestions.essays.forEach((q, index) => {
          const qIdx = selectedQuestions.mcqs.length + index + 1;
          body += `<div class="question"><b>Câu ${qIdx}:</b> ${q.content}</div>`;
          body += `<div style="height: 120px; border-bottom: 1px dashed #ccc; margin-bottom: 10px;"></div>`;
        });
      }
    } else {
      // Đáp án
      if (selectedQuestions.mcqs.length > 0) {
        body += `<div class="section-title">I. BẢNG ĐÁP ÁN TRẮC NGHIỆM</div>`;
        body += `<table>
          <thead><tr style="background-color:#eee;"><th style="width:10%">Câu</th><th style="width:15%">Đáp án</th><th style="width:15%">Bài học</th><th>Nguồn câu hỏi</th></tr></thead>
          <tbody>`;
        selectedQuestions.mcqs.forEach((q, i) => {
          const ansIdx = q.choices.findIndex(c => c.id === q.correctAnswer);
          body += `<tr><td class="t-center">${i + 1}</td><td class="t-center"><b>${String.fromCharCode(65 + ansIdx)}</b></td><td class="t-center">${q.lesson}</td><td>${q.source || ''}</td></tr>`;
        });
        body += `</tbody></table>`;
      }

      if (selectedQuestions.essays.length > 0) {
        body += `<div class="section-title" style="margin-top:30px;">II. BẢNG ĐÁP ÁN TỰ LUẬN</div>`;
        body += `<table>
          <thead><tr style="background-color:#eee;"><th style="width:10%">Câu</th><th>Đáp án / Hướng dẫn gợi ý</th><th style="width:15%">Bài</th><th style="width:20%">Nguồn</th></tr></thead>
          <tbody>`;
        selectedQuestions.essays.forEach((q, i) => {
          const qIdx = selectedQuestions.mcqs.length + i + 1;
          body += `<tr><td class="t-center">${qIdx}</td><td style="text-align:left;">${q.correctAnswer}</td><td class="t-center">${q.lesson}</td><td class="t-center">${q.source || ''}</td></tr>`;
        });
        body += `</tbody></table>`;
      }
    }

    body += `<div style="text-align:center; margin-top:40px; font-weight:bold; letter-spacing:8px;">--- HẾT ---</div>`;

    return header + body + footer;
  };

  const handleDownloadAllDoc = async () => {
    const timestamp = getTimestamp();
    const grade = getFileGradeLabel();
    const examDoc = generateDocHtml('exam');
    const answerDoc = generateDocHtml('answers');
    
    if (window.electronAPI && window.electronAPI.saveExamFiles) {
      const success = await window.electronAPI.saveExamFiles({
        examFilename: `DE_THI_${grade}_${timestamp}.doc`,
        examContent: examDoc,
        ansFilename: `DAP_AN_${grade}_${timestamp}.doc`,
        ansContent: answerDoc,
        ext: 'doc'
      });
      if (success) setHasExported(true);
    } else {
      downloadFile(examDoc, `DE_THI_${grade}_${timestamp}.doc`, 'application/msword');
      setTimeout(() => {
        downloadFile(answerDoc, `DAP_AN_${grade}_${timestamp}.doc`, 'application/msword');
        setHasExported(true);
      }, 400);
    }
  };

  const handlePrint = () => {
    window.print();
    setHasExported(true);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-white flex flex-col no-print-modal">
      <div className="bg-slate-900 text-white px-4 md:px-8 py-3 flex items-center justify-between no-print shadow-xl overflow-x-auto gap-4">
        <div className="flex items-center gap-3 md:gap-6 flex-shrink-0">
          <h2 className="hidden lg:block text-sm md:text-lg font-black">Xem trước xuất bản</h2>
          <div className="flex bg-slate-800 p-1 rounded-xl">
            <button onClick={() => setActiveTab('exam')} className={`px-3 md:px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${activeTab === 'exam' ? 'bg-indigo-600' : 'text-slate-400 hover:text-white'}`}>Đề thi</button>
            <button onClick={() => setActiveTab('answers')} className={`px-3 md:px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${activeTab === 'answers' ? 'bg-indigo-600' : 'text-slate-400 hover:text-white'}`}>Đáp án</button>
          </div>
        </div>
        
        <div className="flex gap-2 flex-shrink-0">
          <div className="bg-slate-800 p-1 rounded-xl flex gap-1">
             <button onClick={handleDownloadAllTxt} title="Tải Đề & Đáp án (.txt)" className="flex items-center gap-2 px-3 py-1.5 hover:bg-slate-700 rounded-lg text-slate-300 hover:text-white transition-colors text-xs font-bold">
              <FileCode size={16} /> <span className="hidden xs:inline">Tải .txt</span>
            </button>
            <button onClick={handleDownloadAllDoc} title="Tải Đề & Đáp án (.doc)" className="flex items-center gap-2 px-3 py-1.5 hover:bg-slate-700 rounded-lg text-slate-300 hover:text-white transition-colors text-xs font-bold">
              <Download size={16} /> <span className="hidden xs:inline">Tải .doc</span>
            </button>
          </div>
          
          <button onClick={handlePrint} className="flex items-center gap-2 px-4 md:px-6 py-2 bg-indigo-600 text-white font-black rounded-xl hover:bg-indigo-500 text-xs md:text-sm shadow-lg shadow-indigo-900/20">
            <Printer size={16} /> <span className="hidden xs:inline">In ngay</span>
          </button>
          <button onClick={handleCloseClick} className="p-2 hover:bg-slate-700 rounded-full transition-colors"><X size={20} /></button>
        </div>
      </div>

      <div className="flex-1 overflow-auto bg-slate-200 p-2 md:p-8 print:p-0 print:bg-white flex flex-col items-center">
        <div className="min-w-fit md:min-w-0 md:w-full flex justify-center">
          <div 
            id="printable-exam-content" 
            className="bg-white w-[210mm] p-8 md:p-12 shadow-2xl print:shadow-none print:w-full min-h-[297mm] flex flex-col" 
            style={{ fontFamily: "'Times New Roman', Times, serif" }}
          >
            {/* Header Simplified */}
            <div className="text-center mb-6 pb-4 border-b border-black">
              <h1 className="text-xl font-black uppercase tracking-widest">{activeTab === 'exam' ? 'ĐỀ THI ĐỊNH KỲ' : 'HƯỚNG DẪN CHẤM & ĐÁP ÁN'}</h1>
              <p className="mt-2 font-bold text-[11pt]">Lớp: {config.grades.join(', ')}</p>
              <p className="font-bold text-[11pt]">Phạm vi bài: {config.lessonRange || 'Tất cả'}</p>
            </div>

            <div className="flex-1 text-[11pt] leading-relaxed">
              {activeTab === 'exam' ? (
                <div className="space-y-6">
                  <div className="border border-black p-3 mb-6 flex justify-between text-[10pt]">
                    <p>Họ và tên: .....................................................................................</p>
                    <p>SBD: ......................</p>
                  </div>

                  {selectedQuestions.mcqs.length > 0 && (
                    <div className="mb-8">
                      <div className="font-bold uppercase text-[12pt] mb-4 border-b border-black">PHẦN I: CÂU HỎI TRẮC NGHIỆM</div>
                      {selectedQuestions.mcqs.map((q, index) => (
                        <div key={q.id} className="mb-4 break-inside-avoid question">
                          <p><span className="font-bold">Câu {index + 1}:</span> {q.content}</p>
                          <div className="grid grid-cols-2 gap-x-10 mt-1 pl-6">
                            {q.choices.map((choice, i) => (
                              <p key={choice.id}><span className="font-bold">{String.fromCharCode(65 + i)}.</span> {choice.text}</p>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {selectedQuestions.essays.length > 0 && (
                    <div>
                      <div className="font-bold uppercase text-[12pt] mb-4 border-b border-black">PHẦN II: CÂU HỎI TỰ LUẬN</div>
                      {selectedQuestions.essays.map((q, index) => (
                        <div key={q.id} className="mb-4 break-inside-avoid question">
                          <p><span className="font-bold">Câu {selectedQuestions.mcqs.length + index + 1}:</span> {q.content}</p>
                          <div className="mt-4 border-b border-dashed border-slate-300 h-24 print:h-32"></div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-8">
                  {selectedQuestions.mcqs.length > 0 && (
                    <div>
                      <h3 className="font-black mb-3 border-b border-black">I. BẢNG ĐÁP ÁN TRẮC NGHIỆM</h3>
                      <table className="w-full border-collapse border border-black text-center text-[10pt]">
                        <thead><tr className="bg-slate-50">
                          <th className="border border-black p-1 w-12">Câu</th>
                          <th className="border border-black p-1 w-16">Đáp án</th>
                          <th className="border border-black p-1 w-16">Bài học</th>
                          <th className="border border-black p-1">Nguồn câu hỏi</th>
                        </tr></thead>
                        <tbody>
                          {selectedQuestions.mcqs.map((q, i) => {
                            const ansIdx = q.choices.findIndex(c => c.id === q.correctAnswer);
                            return (
                              <tr key={q.id}>
                                <td className="border border-black p-1 font-bold">{i + 1}</td>
                                <td className="border border-black p-1 font-bold">{String.fromCharCode(65 + ansIdx)}</td>
                                <td className="border border-black p-1 font-bold">{q.lesson}</td>
                                <td className="border border-black p-1 italic text-slate-500 text-[9pt]">{q.source || ''}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                  {selectedQuestions.essays.length > 0 && (
                    <div>
                      <h3 className="font-black mb-3 border-b border-black">II. BẢNG ĐÁP ÁN TỰ LUẬN</h3>
                      <table className="w-full border-collapse border border-black text-left text-[10pt]">
                         <thead><tr className="bg-slate-50">
                          <th className="border border-black p-1 w-12 text-center">Câu</th>
                          <th className="border border-black p-1">Đáp án gợi ý</th>
                          <th className="border border-black p-1 w-16 text-center">Bài</th>
                          <th className="border border-black p-1 w-24 text-center">Nguồn</th>
                        </tr></thead>
                        <tbody>
                        {selectedQuestions.essays.map((q, i) => (
                          <tr key={q.id}>
                            <td className="border border-black p-1 text-center font-bold">{selectedQuestions.mcqs.length + i + 1}</td>
                            <td className="border border-black p-1">{q.correctAnswer}</td>
                            <td className="border border-black p-1 text-center font-bold">{q.lesson}</td>
                            <td className="border border-black p-1 text-center italic text-slate-500 text-[9pt]">{q.source || ''}</td>
                          </tr>
                        ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Strip Footer for Preview */}
            <div className="mt-8 pt-8 text-center" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExamPreview;