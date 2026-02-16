import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { achievementAPI, fileAPI } from '../services/api';
import { Trophy, Plus, X, Upload, Download, Trash2, Calendar, Award, Sparkles, FileText } from 'lucide-react';

export default function StudentDashboard() {
  const { user, logout } = useAuth();
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'ACADEMIC',
    achievementDate: new Date().toISOString().split('T')[0],
  });
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploadedFileIds, setUploadedFileIds] = useState([]);

  useEffect(() => {
    loadAchievements();
  }, []);

  const loadAchievements = async () => {
    try {
      const data = await achievementAPI.getMyAchievements();
      setAchievements(data);
    } catch (error) {
      console.error('Failed to load achievements:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    setSelectedFiles([...e.target.files]);
  };

  const handleUploadFiles = async () => {
    const fileIds = [];
    for (const file of selectedFiles) {
      try {
        const response = await fileAPI.upload(file);
        fileIds.push(response.id);
      } catch (error) {
        console.error('File upload failed:', error);
      }
    }
    setUploadedFileIds(fileIds);
    alert(`${fileIds.length} file(s) uploaded successfully!`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await achievementAPI.create(formData);
      
      if (selectedFiles.length > 0 && response.id) {
        try {
          for (const file of selectedFiles) {
            const fd = new FormData();
            fd.append('file', file);
            
            await fetch(`http://localhost:8080/api/achievements/${response.id}/file`, {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
              },
              body: fd
            });
          }
        } catch (error) {
          console.error('File attachment failed:', error);
        }
      }
      
      setShowCreateForm(false);
      setFormData({
        title: '',
        description: '',
        category: 'ACADEMIC',
        achievementDate: new Date().toISOString().split('T')[0],
      });
      setSelectedFiles([]);
      setUploadedFileIds([]);
      loadAchievements();
      alert('Achievement created successfully!');
    } catch (error) {
      console.error('Failed to create achievement:', error);
      alert('Failed to create achievement: ' + error.message);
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
    if (!confirm('Are you sure you want to delete this achievement?')) {
      return;
    }

    try {
      await achievementAPI.delete(achievementId);
      alert('Achievement deleted successfully!');
      loadAchievements();
    } catch (error) {
      alert('Failed to delete achievement: ' + error.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-accent-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto"></div>
          <p className="mt-6 text-lg font-semibold text-gray-700">Loading your achievements...</p>
        </div>
      </div>
    );
  }

  const categoryColors = {
    ACADEMIC: 'from-blue-500 to-blue-600',
    SPORTS: 'from-green-500 to-green-600',
    CULTURAL: 'from-purple-500 to-purple-600',
    TECHNICAL: 'from-orange-500 to-orange-600',
    SOCIAL: 'from-pink-500 to-pink-600',
    LEADERSHIP: 'from-indigo-500 to-indigo-600',
    PROJECT: 'from-cyan-500 to-cyan-600',
    COMPETITION: 'from-amber-500 to-amber-600',
    CERTIFICATION: 'from-emerald-500 to-emerald-600',
    OTHER: 'from-gray-500 to-gray-600',
  };

  const categoryEmojis = {
    ACADEMIC: '🎓',
    SPORTS: '⚽',
    CULTURAL: '🎭',
    TECHNICAL: '💻',
    SOCIAL: '🤝',
    LEADERSHIP: '👑',
    PROJECT: '🚀',
    COMPETITION: '🏆',
    CERTIFICATION: '📜',
    OTHER: '⭐',
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-accent-50">
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl flex items-center justify-center shadow-lg">
                <Trophy className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-poppins font-bold text-gray-900">Student Dashboard</h1>
                <p className="text-sm text-gray-600">Welcome back, <span className="font-semibold text-primary-600">{user.fullName}</span>! 👋</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowCreateForm(true)}
                className="px-5 py-2.5 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Add Achievement
              </button>
              <button
                onClick={logout}
                className="px-5 py-2.5 bg-white border-2 border-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-all duration-200"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Total Achievements</p>
                <p className="text-3xl font-bold text-gray-900">{achievements.length}</p>
              </div>
              <div className="w-14 h-14 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl flex items-center justify-center">
                <Award className="w-7 h-7 text-white" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">This Month</p>
                <p className="text-3xl font-bold text-gray-900">
                  {achievements.filter(a => {
                    const date = new Date(a.achievementDate);
                    const now = new Date();
                    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
                  }).length}
                </p>
              </div>
              <div className="w-14 h-14 bg-gradient-to-br from-accent-500 to-accent-600 rounded-2xl flex items-center justify-center">
                <Calendar className="w-7 h-7 text-white" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Categories</p>
                <p className="text-3xl font-bold text-gray-900">{new Set(achievements.map(a => a.category)).size}</p>
              </div>
              <div className="w-14 h-14 bg-gradient-to-br from-success-500 to-success-600 rounded-2xl flex items-center justify-center">
                <Sparkles className="w-7 h-7 text-white" />
              </div>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-2xl font-poppins font-bold text-gray-900">My Achievements</h2>
        </div>

        {achievements.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 text-center shadow-lg border border-gray-100">
            <div className="w-20 h-20 bg-gradient-to-br from-primary-100 to-accent-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Trophy className="w-10 h-10 text-primary-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">No achievements yet</h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">Start your journey by adding your first achievement!</p>
            <button
              onClick={() => setShowCreateForm(true)}
              className="px-6 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 inline-flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Add Your First Achievement
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {achievements.map((achievement) => (
              <div
                key={achievement.id}
                className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden group"
              >
                <div className={`h-2 bg-gradient-to-r ${categoryColors[achievement.category] || categoryColors.OTHER}`}></div>
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3 flex-1">
                      <div className={`w-12 h-12 bg-gradient-to-br ${categoryColors[achievement.category] || categoryColors.OTHER} rounded-xl flex items-center justify-center text-2xl shadow-lg`}>
                        {categoryEmojis[achievement.category] || '⭐'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-xl font-bold text-gray-900 mb-1 truncate group-hover:text-primary-600 transition-colors">
                          {achievement.title}
                        </h3>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`px-3 py-1 bg-gradient-to-r ${categoryColors[achievement.category] || categoryColors.OTHER} text-white text-xs font-semibold rounded-full`}>
                            {achievement.category}
                          </span>
                          <span className="flex items-center gap-1 text-sm text-gray-600">
                            <Calendar className="w-4 h-4" />
                            {new Date(achievement.achievementDate).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteAchievement(achievement.id)}
                      className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all duration-200"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>

                  <p className="text-gray-700 mb-4 leading-relaxed">{achievement.description}</p>

                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <div className="flex items-center gap-2 mb-3">
                      <FileText className="w-5 h-5 text-primary-600" />
                      <p className="text-sm font-semibold text-gray-700">Attached File:</p>
                    </div>
                    {achievement.fileId && achievement.fileName ? (
                      <button
                        onClick={() => handleDownload(achievement.fileId, achievement.fileName)}
                        className="w-full flex items-center justify-between gap-2 px-4 py-3 bg-gradient-to-r from-primary-50 to-accent-50 hover:from-primary-100 hover:to-accent-100 border-2 border-primary-200 rounded-xl transition-all duration-200 group"
                      >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm">
                            <FileText className="w-5 h-5 text-primary-600" />
                          </div>
                          <span className="font-medium text-gray-900 truncate">{achievement.fileName}</span>
                        </div>
                        <Download className="w-5 h-5 text-primary-600 group-hover:scale-110 transition-transform" />
                      </button>
                    ) : (
                      <div className="w-full px-4 py-3 bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl text-center">
                        <p className="text-sm text-gray-500 italic">No file attached</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {showCreateForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-gradient-to-r from-primary-500 to-primary-600 px-8 py-6 flex items-center justify-between rounded-t-3xl">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                  <Plus className="w-7 h-7 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-white">Create New Achievement</h2>
              </div>
              <button
                onClick={() => setShowCreateForm(false)}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              >
                <X className="w-6 h-6 text-white" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Title *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary-500 focus:ring-4 focus:ring-primary-100 transition-all outline-none text-gray-900"
                  placeholder="e.g., First Prize in Science Olympiad"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Description *</label>
                <textarea
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary-500 focus:ring-4 focus:ring-primary-100 transition-all outline-none text-gray-900 resize-none"
                  rows="4"
                  placeholder="Describe your achievement..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Category *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary-500 focus:ring-4 focus:ring-primary-100 transition-all outline-none text-gray-900"
                  >
                    {Object.keys(categoryEmojis).map((cat) => (
                      <option key={cat} value={cat}>
                        {categoryEmojis[cat]} {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.achievementDate}
                    onChange={(e) => setFormData({ ...formData, achievementDate: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary-500 focus:ring-4 focus:ring-primary-100 transition-all outline-none text-gray-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Attach File (Optional)</label>
                <div className="flex gap-3">
                  <input
                    type="file"
                    onChange={handleFileChange}
                    className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary-500 transition-all outline-none text-gray-900 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-primary-50 file:text-primary-700 file:font-semibold hover:file:bg-primary-100"
                  />
                  {selectedFiles.length > 0 && (
                    <button
                      type="button"
                      onClick={handleUploadFiles}
                      className="px-5 py-3 bg-gradient-to-r from-accent-500 to-accent-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all duration-200 flex items-center gap-2"
                    >
                      <Upload className="w-4 h-4" />
                      Upload
                    </button>
                  )}
                </div>
                {selectedFiles.length > 0 && (
                  <p className="mt-2 text-sm text-gray-600">
                    Selected: <span className="font-semibold text-primary-600">{selectedFiles[0].name}</span>
                  </p>
                )}
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-all duration-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-5 h-5" />
                  Create Achievement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
