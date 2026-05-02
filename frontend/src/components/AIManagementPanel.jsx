import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaRobot, FaBox, FaDollarSign, FaUsers, FaTasks, FaChartLine, FaLightbulb, FaExclamationTriangle, FaSpinner, FaPaperPlane } from 'react-icons/fa';
import toast from 'react-hot-toast';

const AIManagementPanel = () => {
  const [aiData, setAiData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chatQuery, setChatQuery] = useState('');
  const [chatResponse, setChatResponse] = useState(null);
  const [chatLoading, setChatLoading] = useState(false); // ✅ ADD THIS STATE

  useEffect(() => {
    fetchAIData();
  }, []);

  const fetchAIData = async () => {
    try {
      const token = localStorage.getItem('token');
      // Remove the /api prefix since baseURL already includes it
      const res = await axios.get('/ai/dashboard', {
        headers: { 'x-auth-token': token }
      });
      setAiData(res.data);
    } catch (err) {
      console.error('AI Data error:', err);
      // Fallback data when backend is not ready
      setAiData({
        summary: {
          criticalIssues: [],
          opportunityAreas: ['Connect to backend for AI insights'],
          overallHealth: 'GOOD'
        },
        inventory: { lowStock: [], bestSellers: [] },
        pricing: [],
        customers: { segments: { vip: [], regular: [], new: [], atRisk: [] } },
        tasks: [
          { title: 'Start Backend Server', description: 'Run `cd backend && npm run dev`', priority: 'HIGH' }
        ],
        predictions: {
          currentMonth: { revenue: 0, orders: 0 },
          predictedNextMonth: { revenue: 0, orders: 0, growthRate: 0 },
          recommendations: ['Start backend server to see predictions']
        }
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChatSubmit = async (e) => {
    e.preventDefault();
    if (!chatQuery.trim()) return;
    
    setChatLoading(true); // ✅ Now this works
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post('/analytics/ai-chat', 
        { query: chatQuery },
        { headers: { 'x-auth-token': token } }
      );
      setChatResponse(res.data);
    } catch (err) {
      console.error('Chat error:', err);
      setChatResponse({ 
        answer: "I'm sorry, I'm having trouble connecting. Please try again.", 
        suggestions: ['Check sales', 'Show inventory', 'Customer stats'] 
      });
    } finally {
      setChatLoading(false);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setChatQuery(suggestion);
    // Auto-submit after setting the query
    setTimeout(() => {
      const fakeEvent = { preventDefault: () => {} };
      handleChatSubmit(fakeEvent);
    }, 100);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <FaSpinner className="animate-spin text-4xl text-dark-yellow mx-auto mb-4" />
          <p>Loading AI insights...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold flex items-center">
              <FaRobot className="mr-3" /> AI Management Assistant
            </h2>
            <p className="mt-2 opacity-90">Powered by Google Gemini AI</p>
          </div>
          <div className="text-right">
            <div className={`text-lg font-bold ${
              aiData?.summary?.overallHealth === 'EXCELLENT' ? 'text-green-300' :
              aiData?.summary?.overallHealth === 'GOOD' ? 'text-yellow-300' : 'text-red-300'
            }`}>
              {aiData?.summary?.overallHealth || 'ONLINE'}
            </div>
            <div className="text-sm opacity-80">System Status</div>
          </div>
        </div>
      </div>

      {/* Critical Issues */}
      {aiData?.summary?.criticalIssues?.length > 0 && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 rounded-xl p-4">
          <div className="flex items-center mb-2">
            <FaExclamationTriangle className="text-red-500 mr-2" />
            <h3 className="font-semibold text-red-700 dark:text-red-400">Critical Issues</h3>
          </div>
          <ul className="list-disc list-inside text-sm text-red-600 dark:text-red-300">
            {aiData.summary.criticalIssues.map((issue, idx) => (
              <li key={idx}>{issue}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Opportunity Areas */}
      {aiData?.summary?.opportunityAreas?.length > 0 && (
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 rounded-xl p-4">
          <div className="flex items-center mb-2">
            <FaLightbulb className="text-green-500 mr-2" />
            <h3 className="font-semibold text-green-700 dark:text-green-400">Opportunity Areas</h3>
          </div>
          <ul className="list-disc list-inside text-sm text-green-600 dark:text-green-300">
            {aiData.summary.opportunityAreas.map((area, idx) => (
              <li key={idx}>{area}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Predicted Sales</p>
              <p className="text-2xl font-bold text-dark-yellow">
                {aiData?.predictions?.predictedNextMonth?.revenue?.toLocaleString() || 0} Frw
              </p>
            </div>
            <FaChartLine className="text-3xl text-green-500" />
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Customers</p>
              <p className="text-2xl font-bold text-blue-500">
                {aiData?.customers?.segments?.vip?.length + aiData?.customers?.segments?.regular?.length || 0}
              </p>
            </div>
            <FaUsers className="text-3xl text-blue-500" />
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Pending Tasks</p>
              <p className="text-2xl font-bold text-orange-500">
                {aiData?.tasks?.length || 0}
              </p>
            </div>
            <FaTasks className="text-3xl text-orange-500" />
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">AI Confidence</p>
              <p className="text-2xl font-bold text-purple-500">
                {aiData?.predictions?.confidence || 75}%
              </p>
            </div>
            <FaRobot className="text-3xl text-purple-500" />
          </div>
        </div>
      </div>

      {/* Tasks Section */}
      {aiData?.tasks && aiData.tasks.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-bold text-lg">📋 AI-Generated Tasks</h3>
          {aiData.tasks.map((task, idx) => (
            <div key={idx} className={`border-l-4 rounded-xl p-4 bg-white dark:bg-gray-800 shadow ${
              task.priority === 'HIGH' ? 'border-red-500' : 'border-yellow-500'
            }`}>
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-semibold">{task.title}</h4>
                  <p className="text-sm text-gray-500 mt-1">{task.description}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${task.priority === 'HIGH' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                  {task.priority}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Predictions */}
      {aiData?.predictions && (
        <div className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl p-6 text-white">
          <h3 className="text-xl font-bold mb-4">📈 AI Sales Forecast</h3>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="bg-white/20 rounded-lg p-3 text-center">
              <p className="text-sm opacity-80">Current Month Revenue</p>
              <p className="text-2xl font-bold">{aiData.predictions.currentMonth?.revenue?.toLocaleString() || 0} Frw</p>
            </div>
            <div className="bg-white/20 rounded-lg p-3 text-center">
              <p className="text-sm opacity-80">Next Month Forecast</p>
              <p className="text-2xl font-bold">{aiData.predictions.predictedNextMonth?.revenue?.toLocaleString() || 0} Frw</p>
            </div>
          </div>
          <div className="bg-white/20 rounded-lg p-3">
            <p className="text-sm font-semibold">Growth Trend</p>
            <div className="flex items-center mt-1">
              <div className="flex-1 bg-white/30 rounded-full h-2">
                <div 
                  className="bg-green-400 h-2 rounded-full" 
                  style={{ width: `${Math.min(100, Math.max(0, (aiData.predictions.predictedNextMonth?.growthRate || 0) + 50))}%` }}
                ></div>
              </div>
              <span className="ml-2 text-sm">
                {aiData.predictions.predictedNextMonth?.growthRate > 0 ? '+' : ''}{aiData.predictions.predictedNextMonth?.growthRate || 0}%
              </span>
            </div>
          </div>
          {aiData.predictions.recommendations && (
            <div className="mt-4">
              <h4 className="font-semibold mb-2">Recommendations</h4>
              <ul className="list-disc list-inside text-sm">
                {aiData.predictions.recommendations.map((rec, idx) => (
                  <li key={idx}>{rec}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* AI Chatbot Assistant */}
      {/* AI Chatbot Assistant */}
<div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4">
  <h3 className="font-bold mb-3 flex items-center">
    <FaRobot className="mr-2 text-dark-yellow" /> AI Assistant Chat
  </h3>
  <form onSubmit={handleChatSubmit} className="flex gap-2">
    <input
      type="text"
      value={chatQuery}
      onChange={(e) => setChatQuery(e.target.value)}
      placeholder="Ask me about sales, inventory, customers..."
      className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:border-dark-yellow dark:bg-gray-700"
    />
    <button 
      type="submit" 
      disabled={chatLoading}
      className="bg-dark-yellow text-black px-4 py-2 rounded-lg hover:bg-yellow-600 transition disabled:opacity-50"
    >
      {chatLoading ? <FaSpinner className="animate-spin" /> : <FaPaperPlane />}
    </button>
  </form>
  
  {chatResponse && (
    <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
      <div className="whitespace-pre-wrap text-sm">
        {chatResponse.answer?.split('\n').map((line, i) => (
          <p key={i} className={line.startsWith('📊') || line.startsWith('📦') || line.startsWith('👥') || line.startsWith('📋') ? 'font-semibold mt-2 first:mt-0' : 'mb-1'}>
            {line}
          </p>
        ))}
      </div>
      {chatResponse.suggestions && (
        <div className="mt-3 pt-3 border-t dark:border-gray-600">
          <p className="text-xs text-gray-500 mb-2">Try asking:</p>
          <div className="flex flex-wrap gap-2">
            {chatResponse.suggestions.map((suggestion, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setChatQuery(suggestion);
                  setTimeout(() => {
                    const fakeEvent = { preventDefault: () => {} };
                    handleChatSubmit(fakeEvent);
                  }, 100);
                }}
                className="text-xs bg-gray-200 dark:bg-gray-600 px-2 py-1 rounded hover:bg-gray-300 transition"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )}
</div>

      {/* Help Section */}
      <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4">
        <h3 className="font-semibold mb-2">🔧 AI Features Available</h3>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
            Sales Analytics & Predictions
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
            Inventory Management
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
            Customer Sentiment Analysis
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
            Automated Support Responses
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIManagementPanel;