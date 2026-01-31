const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const { app } = require('electron');

class QuestionDatabase {
  constructor() {
    const userDataPath = app.getPath('userData');
    
    // Ensure the directory exists
    if (!fs.existsSync(userDataPath)) {
      fs.mkdirSync(userDataPath, { recursive: true });
    }
    
    const dbPath = path.join(userDataPath, 'questions.db');
    this.dbPath = dbPath;
    console.log('Database path:', dbPath);
    
    try {
      this.db = new Database(dbPath, { 
        verbose: console.log,
        fileMustExist: false
      });
      
      // Enable WAL mode for better performance
      this.db.pragma('journal_mode = WAL');
      
      this.init();
      console.log('Database connected successfully');
    } catch (error) {
      console.error('Failed to open database:', error);
      throw error;
    }
  }

  init() {
    try {
      this.db.exec(`
        CREATE TABLE IF NOT EXISTS questions (
          id TEXT PRIMARY KEY,
          content TEXT NOT NULL,
          type TEXT NOT NULL,
          difficulty TEXT NOT NULL,
          grade TEXT NOT NULL,
          lesson TEXT NOT NULL,
          source TEXT,
          choices TEXT,
          correctAnswer TEXT,
          createdAt INTEGER
        )
      `);
      
      console.log('Database table initialized');
    } catch (error) {
      console.error('Failed to initialize database:', error);
      throw error;
    }
  }

  async getAll() {
    try {
      const rows = this.db.prepare('SELECT * FROM questions ORDER BY createdAt DESC').all();
      return rows.map(row => ({
        ...row,
        choices: JSON.parse(row.choices || '[]')
      }));
    } catch (error) {
      console.error('Error getting all questions:', error);
      return [];
    }
  }

  async save(question) {
    try {
      const stmt = this.db.prepare(`
        INSERT OR REPLACE INTO questions 
        (id, content, type, difficulty, grade, lesson, source, choices, correctAnswer, createdAt)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      
      stmt.run(
        question.id,
        question.content,
        question.type,
        question.difficulty,
        question.grade,
        question.lesson,
        question.source || '',
        JSON.stringify(question.choices || []),
        question.correctAnswer,
        question.createdAt || Date.now()
      );
      
      console.log('Question saved:', question.id);
      return true;
    } catch (error) {
      console.error('Error saving question:', error);
      throw error;
    }
  }

  async delete(id) {
    try {
      const stmt = this.db.prepare('DELETE FROM questions WHERE id = ?');
      const result = stmt.run(id);
      console.log('Question deleted:', id);
      return true;
    } catch (error) {
      console.error('Error deleting question:', error);
      throw error;
    }
  }

  async clearAll() {
    try {
      this.db.prepare('DELETE FROM questions').run();
      console.log('All questions cleared');
      return true;
    } catch (error) {
      console.error('Error clearing database:', error);
      throw error;
    }
  }

  async backup(savePath) {
    try {

        // Checkpoint WAL để đưa tất cả dữ liệu vào file .db chính
        this.db.pragma('wal_checkpoint(TRUNCATE)');
        
        const fs = require('fs');
        fs.copyFileSync(this.dbPath, savePath);
        console.log('Backup created:', savePath);
        return savePath;
        } 
    catch (error) {
        console.error('Error backing up database:', error);
        throw error;
      }
  }


  async restoreMerge(backupDbPath) {
  try {
    // Mở database backup để đọc
    const backupDb = new Database(backupDbPath, { readonly: true });
    
    // Lấy tất cả câu hỏi từ backup
    const backupQuestions = backupDb.prepare('SELECT * FROM questions').all();
    
    // Đóng backup database
    backupDb.close();
    
    // Prepare statement để insert vào database hiện tại
    // INSERT OR IGNORE sẽ bỏ qua nếu id đã tồn tại
    const insert = this.db.prepare(`
      INSERT OR IGNORE INTO questions (
        id,
        content,
        type,
        difficulty,
        grade,
        lesson,
        source,
        choices,
        correctAnswer,
        createdAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    // Dùng transaction để tăng hiệu suất
    const insertMany = this.db.transaction((questions) => {
      for (const q of questions) {
        insert.run(
          q.id,
          q.content,
          q.type,
          q.difficulty,
          q.grade,
          q.lesson,
          q.source,
          q.choices,
          q.correctAnswer,
          q.createdAt
        );
      }
    });

    insertMany(backupQuestions);
    
    console.log('Restore merge completed successfully');
    return true;
  } catch (err) {
    console.error('Restore merge failed:', err);
    throw err;
  }
}



  close() {
    if (this.db) {
      this.db.close();
      console.log('Database connection closed');
    }
  }
}

module.exports = QuestionDatabase;