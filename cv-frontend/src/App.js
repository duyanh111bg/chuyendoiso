import React, { useState, useRef } from 'react';
import { Upload, MessageCircle, FileText, TrendingUp, Users, Award, Camera, Send, X, ChevronRight, BarChart3, CheckCircle2, Sparkles, Target, BookOpen } from 'lucide-react';
import axios from 'axios';
// Uncomment nếu gọi OpenAI trực tiếp: import OpenAI from 'openai';

const CVAnalyzerSystem = () => {
  const [activeTab, setActiveTab] = useState('upload');
  const [uploadedFile, setUploadedFile] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [chatMessages, setChatMessages] = useState([
    { role: 'assistant', content: 'Xin chào! Tôi là trợ lý AI nghề nghiệp. Bạn cần tư vấn gì về sự nghiệp?' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [showMockInterview, setShowMockInterview] = useState(false);
  const [interviewQuestion, setInterviewQuestion] = useState('');
  const fileInputRef = useRef(null);

  // Upload CV (giữ nguyên, gọi backend)
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      setUploadedFile(file);
      setAnalyzing(true);
      
      const formData = new FormData();
      formData.append('cv', file);
      
      try {
        const response = await axios.post('http://localhost:3000/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        setAnalysisResult({
          name: 'Nguyễn Văn A',
          skills: ['Python', 'JavaScript', 'SQL'],
          missingSkills: ['Docker', 'AWS'],
          matchedJobs: [
            { title: response.data.jobs[0] || 'Software Engineer', match: 92, salary: '10-15 triệu', company: 'TechViet' }
          ],
          careerPath: [
            { stage: 'Hiện tại', position: 'Junior Developer', salary: '8-12 triệu' },
            { stage: '1 năm', position: 'Mid-level Developer', salary: '15-22 triệu' }
          ],
          recommendations: response.data.gaps || ['Học Docker']
        });
        setActiveTab('results');
      } catch (error) {
        console.error('Upload failed:', error);
        alert('Lỗi upload CV. Kiểm tra backend.');
      } finally {
        setAnalyzing(false);
      }
    }
  };

  // Chat với OpenAI (qua backend proxy - an toàn)
  const handleChatSend = async () => {
    if (!chatInput.trim()) return;
    const userMessage = chatInput;
    setChatInput('');
    const newMessages = [...chatMessages, { role: 'user', content: userMessage }];
    setChatMessages(newMessages);

    try {
      const response = await axios.post('http://localhost:3000/chat', { message: userMessage });
      setChatMessages([...newMessages, { role: 'assistant', content: response.data.reply }]);
    } catch (error) {
      console.error('Chat failed:', error);
      setChatMessages([...newMessages, { role: 'assistant', content: 'Xin lỗi, có lỗi xảy ra. Vui lòng thử lại.' }]);
    }
  };

  // Cách gọi OpenAI trực tiếp (không khuyến nghị - uncomment nếu muốn demo)
  // const handleChatSendDirect = async () => {
  //   if (!chatInput.trim()) return;
  //   const userMessage = chatInput;
  //   setChatInput('');
  //   const newMessages = [...chatMessages, { role: 'user', content: userMessage }];
  //   setChatMessages(newMessages);
  //   
  //   const openai = new OpenAI({ apiKey: 'YOUR_OPENAI_API_KEY', dangerouslyAllowBrowser: true }); // Lộ key!
  //   try {
  //     const response = await openai.chat.completions.create({
  //       model: 'gpt-3.5-turbo',
  //       messages: [{ role: 'user', content: `Bạn là trợ lý nghề nghiệp. Trả lời: ${userMessage}` }]
  //     });
  //     setChatMessages([...newMessages, { role: 'assistant', content: response.choices[0].message.content }]);
  //   } catch (error) {
  //     setChatMessages([...newMessages, { role: 'assistant', content: 'Lỗi OpenAI.' }]);
  //   }
  // };

  const startMockInterview = () => {
    const questions = ['Hãy giới thiệu về bản thân.'];
    setInterviewQuestion(questions[0]);
    setShowMockInterview(true);
  };

  const tabs = [
    { id: 'upload', label: 'Upload CV', icon: Upload },
    { id: 'results', label: 'Kết quả', icon: FileText },
    { id: 'chat', label: 'Chatbot AI', icon: MessageCircle },
    { id: 'trends', label: 'Xu hướng', icon: TrendingUp },
    { id: 'compare', label: 'So sánh', icon: Users },
    { id: 'optimize', label: 'Tối ưu CV', icon: Sparkles }
  ];

  const getTabColor = (tabId) => {
    const colors = { upload: 'blue', results: 'indigo', chat: 'purple', trends: 'green', compare: 'orange', optimize: 'pink' };
    return colors[tabId] || 'blue';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white shadow-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-2.5 rounded-xl shadow-lg">
                <Award className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  AI Career Advisor
                </h1>
                <p className="text-sm text-gray-600">Tư vấn nghề nghiệp thông minh với AI</p>
              </div>
            </div>
            <button
              onClick={startMockInterview}
              className="hidden md:flex items-center space-x-2 px-5 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:shadow-xl transition-all font-medium"
            >
              <Camera className="w-5 h-5" />
              <span>Mock Interview</span>
            </button>
          </div>
        </div>
      </header>

      {/* Tab Bar */}
      <div className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-6 py-4 border-b-3 font-medium transition-all whitespace-nowrap relative ${
                    isActive ? 'text-blue-600 border-blue-600 bg-blue-50' : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Upload Tab */}
        {activeTab === 'upload' && (
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
                  <Upload className="w-8 h-8 text-blue-600" />
                </div>
                <h2 className="text-3xl font-bold text-gray-800 mb-2">Upload CV của bạn</h2>
                <p className="text-gray-600">Phân tích CV trong vài giây với công nghệ AI</p>
              </div>
              
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-3 border-dashed border-blue-300 rounded-2xl p-12 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all group"
              >
                <div className="group-hover:scale-110 transition-transform">
                  <Upload className="w-20 h-20 text-blue-500 mx-auto mb-4" />
                </div>
                <p className="text-xl font-semibold text-gray-700 mb-2">Kéo thả CV hoặc click để chọn file</p>
                <p className="text-sm text-gray-500 mb-4">Hỗ trợ: PDF, PNG, JPG (Max 10MB)</p>
                <input ref={fileInputRef} type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={handleFileUpload} className="hidden" />
              </div>

              {uploadedFile && (
                <div className="mt-6 p-5 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl">
                  <div className="flex items-center justify-between">
                    <div className="bg-green-500 p-2 rounded-lg">
                      <CheckCircle2 className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800">{uploadedFile.name}</p>
                      <p className="text-sm text-gray-600">{(uploadedFile.size / 1024).toFixed(2)} KB</p>
                    </div>
                  </div>
                </div>
              )}

              {analyzing && (
                <div className="mt-8 text-center">
                  <div className="inline-block">
                    <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600"></div>
                    <Sparkles className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-blue-600 animate-pulse" />
                  </div>
                  <p className="mt-4 text-gray-700 font-semibold text-lg">Đang phân tích CV với AI...</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Chat Tab */}
        {activeTab === 'chat' && (
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl shadow-xl h-[700px] flex flex-col border border-gray-100">
              <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-indigo-50">
                <div className="flex items-center space-x-3">
                  <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-3 rounded-xl">
                    <MessageCircle className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-800">Tư vấn nghề nghiệp 24/7</h2>
                    <p className="text-gray-600">Hỏi tôi bất cứ điều gì về sự nghiệp</p>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
                {chatMessages.map((msg, idx) => (
                  <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] p-4 rounded-2xl shadow-md ${msg.role === 'user' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-br-none' : 'bg-white text-gray-800 border border-gray-200 rounded-bl-none'}`}>
                      {msg.content}
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 border-t border-gray-200 bg-white">
                <div className="flex space-x-3">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleChatSend()}
                    placeholder="Nhập câu hỏi của bạn..."
                    className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <button onClick={handleChatSend} className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all">
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Các tab khác giữ nguyên như mã gốc */}
        {/* ... (copy từ phản hồi trước cho results, trends, compare, optimize, mock interview) */}
      </div>
    </div>
  );
};

export default CVAnalyzerSystem;