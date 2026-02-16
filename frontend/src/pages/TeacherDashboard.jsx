import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { achievementAPI, queryAPI, fileAPI } from '../services/api';

export default function TeacherDashboard() {
  const { user, logout } = useAuth();
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [nlQuery, setNlQuery] = useState('');
  const [nlResults, setNlResults] = useState(null);
  const [selectedCategories, setSelectedCategories] = useState([]);

  useEffect(() => {
    loadAchievements();
  }, []);

  const loadAchievements = async () => {
    try {
      const data = await achievementAPI.getAllAchievements();
      setAchievements(data);
    } catch (error) {
      console.error('Failed to load achievements:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleCategory = (category) => {
    setSelectedCategories(prev => {
      if (prev.includes(category)) {
        return prev.filter(c => c !== category);
      } else {
        return [...prev, category];
      }
    });
  };

  const filteredAchievements = selectedCategories.length === 0
    ? achievements
    : achievements.filter(a => selectedCategories.includes(a.category));

  const handleNaturalLanguageQuery = async (e) => {
    e.preventDefault();
    if (!nlQuery.trim()) return;

    try {
      const result = await queryAPI.processQuery(nlQuery);
      console.log('NL Query result:', result);
      setNlResults(result);
      
      // If the result contains achievements, update the list
      if (result.queryType === 'achievements' && result.achievements && Array.isArray(result.achievements)) {
        setAchievements(result.achievements);
      } else if (result.queryType === 'students_with_no_achievements') {
        // Clear achievements list for "no achievements" queries
        setAchievements([]);
      }
    } catch (error) {
      console.error('Query error:', error);
      alert('Query failed: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleDownload = async (fileId, fileName) => {
    try {
      const blob = await fileAPI.download(fileId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      alert('Failed to download file: ' + error.message);
    }
  };

  const handleDeleteAchievement = async (achievementId) => {
    if (!confirm('Are you sure you want to delete this achievement? This action cannot be undone.')) {
      return;
    }

    try {
      await achievementAPI.delete(achievementId);
      alert('Achievement deleted successfully!');
      loadAchievements(); // Reload the list
    } catch (error) {
      alert('Failed to delete achievement: ' + error.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-purple-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Teacher Dashboard</h1>
            <p className="mt-1 opacity-90">Welcome, {user.fullName}!</p>
          </div>
          <button
            onClick={logout}
            className="px-4 py-2 bg-white text-purple-600 rounded-lg hover:bg-gray-100 transition font-semibold"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Natural Language Query Section */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">🤖 Natural Language Search</h2>
          <form onSubmit={handleNaturalLanguageQuery} className="space-y-4">
            <div>
              <input
                type="text"
                placeholder="Ask anything... e.g., 'Show me all academic achievements from last month'"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 text-lg"
                value={nlQuery}
                onChange={(e) => setNlQuery(e.target.value)}
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition"
            >
              Ask Question
            </button>
          </form>

          {nlResults && (
            <div className="mt-6 p-4 bg-purple-50 rounded-lg border border-purple-200">
              <h3 className="font-bold text-purple-900 mb-2">Query Result:</h3>
              <p className="text-gray-700 mb-2">{nlResults.message}</p>
              
              {nlResults.queryType === 'students_with_no_achievements' && nlResults.studentUsernames && (
                <div className="mt-3">
                  <p className="font-semibold text-gray-800 mb-2">Students with no achievements:</p>
                  <ul className="list-disc list-inside text-gray-700">
                    {nlResults.studentUsernames.map((username, idx) => (
                      <li key={idx}>{username}</li>
                    ))}
                  </ul>
                </div>
              )}
              
              {nlResults.parsedCategory && (
                <p className="text-sm text-gray-600 mt-2">Category: {nlResults.parsedCategory}</p>
              )}
              {nlResults.parsedKeyword && (
                <p className="text-sm text-gray-600">Keyword: {nlResults.parsedKeyword}</p>
              )}
              {nlResults.parsedDateRange && (
                <p className="text-sm text-gray-600">Date Range: {nlResults.parsedDateRange}</p>
              )}
              
              <p className="text-sm text-gray-500 mt-2 italic">Query: "{nlQuery}"</p>
            </div>
          )}
        </div>

        {/* Category Filter Section */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Filter by Categories</h2>
          <div className="space-y-3">
            {['ACADEMIC', 'SPORTS', 'CULTURAL', 'SOCIAL', 'OTHER'].map((category) => (
              <label
                key={category}
                className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition"
              >
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(category)}
                  onChange={() => toggleCategory(category)}
                  className="w-5 h-5 text-purple-600 border-gray-300 rounded focus:ring-purple-500 cursor-pointer"
                />
                <span className="ml-3 text-gray-700 font-medium">{category}</span>
              </label>
            ))}
          </div>
          {selectedCategories.length > 0 && (
            <button
              onClick={() => setSelectedCategories([])}
              className="mt-4 w-full px-6 py-3 rounded-lg font-semibold bg-red-100 text-red-700 hover:bg-red-200 transition"
            >
              Clear All Filters
            </button>
          )}
        </div>

        {/* Achievements List */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-900">All Achievements</h2>
            <span className="text-gray-600 font-semibold">{filteredAchievements.length} total</span>
          </div>

          {filteredAchievements.length === 0 ? (
            <div className="bg-white rounded-xl shadow p-8 text-center text-gray-500">
              <p>No achievements found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredAchievements.map((achievement) => (
                <div key={achievement.id} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-900">{achievement.title}</h3>
                      <p className="text-sm text-gray-500 mt-1">
                        By: {achievement.studentName || 'Unknown Student'}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeleteAchievement(achievement.id)}
                      className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition font-semibold"
                      title="Delete achievement"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      Delete
                    </button>
                  </div>

                  <div className="flex gap-2 mb-4">
                    <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-semibold">
                      {achievement.category}
                    </span>
                    <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                      {new Date(achievement.achievementDate).toLocaleDateString()}
                    </span>
                  </div>

                  <p className="text-gray-600 mb-4">{achievement.description}</p>

                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <p className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                      <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      Attached File:
                    </p>
                    {achievement.fileId && achievement.fileName ? (
                      <div className="space-y-2">
                        <button
                          onClick={() => handleDownload(achievement.fileId, achievement.fileName)}
                          className="w-full flex items-center justify-between gap-2 px-4 py-3 bg-primary-50 hover:bg-primary-100 border border-primary-200 rounded-lg transition text-sm font-medium text-primary-700"
                        >
                          <div className="flex items-center gap-2 flex-1 min-w-0">
                            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            <span className="truncate">{achievement.fileName}</span>
                          </div>
                          <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                          </svg>
                        </button>
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500 italic bg-gray-50 p-3 rounded-lg">No file attached to this achievement</p>
                    )}
                  </div>

                  <div className="mt-4 pt-4 border-t border-gray-200 text-sm text-gray-500">
                    <p>Created: {new Date(achievement.createdAt).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
