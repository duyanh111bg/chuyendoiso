const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const fs = require('fs').promises;
const { OpenAI } = require('openai');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = 3000;

// Tạo folder uploads nếu chưa tồn tại
const UPLOAD_DIR = 'uploads';
fs.mkdir(UPLOAD_DIR, { recursive: true }).catch(console.error);

// Multer setup
const upload = multer({ dest: UPLOAD_DIR });

// Middleware
app.use(express.json());
app.use(express.static('public'));

// MongoDB connection
mongoose.connect('mongodb://localhost:27017/cvdb', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 5000
})
.then(() => console.log('Connected to MongoDB'))
.catch(err => console.error('MongoDB connection error:', err));

// CV Schema
const CVSchema = new mongoose.Schema({
  userId: String,
  skills: [String],
  jobs: [String],
  gaps: [String],
  roadmap: String,
  salary: String,
  createdAt: { type: Date, default: Date.now }
});
const CV = mongoose.model('CV', CVSchema);

// OpenAI setup
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Adzuna API setup
const ADZUNA_APP_ID = process.env.ADZUNA_APP_ID;
const ADZUNA_APP_KEY = process.env.ADZUNA_APP_KEY;

// Call Adzuna API
const getAdzunaTrends = async () => {
  try {
    const response = await axios.get(`https://api.adzuna.com/v1/api/jobs/vn/search/1`, {
      params: {
        app_id: ADZUNA_APP_ID,
        app_key: ADZUNA_APP_KEY,
        results_per_page: 5,
        what: 'software engineer'
      }
    });
    const jobs = response.data.results.map(job => job.title);
    const hotSkills = ['Python', 'AI', 'Data Analysis']; // placeholder
    return { hotSkills, jobTrends: jobs };
  } catch (error) {
    console.error('Adzuna API error:', error.message);
    return { hotSkills: ['Python'], jobTrends: ['Software Engineer'] };
  }
};

// Route upload CV
app.post('/upload', upload.single('cv'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const filePath = req.file.path;

  try {
    // Fake OCR for demo
    const cvText = 'Extracted text: Skills - Python, Communication';

    // Call OpenAI
    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'user', content: `Analyze CV: ${cvText}. Suggest jobs, missing skills, development path, future salary in Vietnam.` }
      ]
    });

    const analysis = response.choices?.[0]?.message?.content || '';

    // Fake parsing
    const jobs = ['Software Engineer'];
    const gaps = ['Machine Learning'];
    const roadmap = 'Junior -> Senior in 3 years';
    const salary = '15-25M VND/year';

    const trends = await getAdzunaTrends();

    // Lưu vào DB
    const userId = req.body.userId || `user_${Date.now()}`;
    const cv = new CV({ userId, skills: ['Python'], jobs, gaps, roadmap, salary });
    await cv.save();

    // Xóa file upload
    await fs.unlink(filePath).catch(console.error);

    res.json({ userId, jobs, gaps, roadmap, salary, trends, analysis });
  } catch (error) {
    console.error('Upload route error:', error.message);
    await fs.unlink(filePath).catch(console.error);
    res.status(500).json({ error: 'Failed to analyze CV' });
  }
});

// Route lấy kết quả
app.get('/results/:userId', async (req, res) => {
  try {
    const cv = await CV.findOne({ userId: req.params.userId });
    if (!cv) return res.status(404).json({ error: 'CV not found' });
    res.json(cv);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Route test server
app.get('/', (req, res) => res.send('Server is running ✅'));

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
// Thêm vào server.js (sau các route khác)
app.post('/chat', async (req, res) => {
  const { message } = req.body;
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: `Bạn là trợ lý nghề nghiệp. Trả lời: ${message}` }]
    });
    res.json({ reply: response.choices[0].message.content });
  } catch (error) {
    res.status(500).json({ error: 'OpenAI call failed' });
  }
});