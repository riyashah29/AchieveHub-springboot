import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Trophy, 
  Plus, 
  Search, 
  Filter, 
  Grid3X3, 
  List, 
  Star, 
  Medal, 
  Award, 
  Target,
  Calendar,
  Upload,
  Eye,
  Edit,
  Trash2,
  X,
  Check,
  AlertCircle,
  Sparkles,
  TrendingUp,
  LogOut
} from 'lucide-react';

const ModernStudentDashboard = () => {
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [notification, setNotification] = useState(null);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    achievementDate: '',
    file: null
  });

  const categories = [
    { name: 'ACADEMIC', color: 'from-blue-500 to-indigo-600', icon: <Trophy className="w-5 h-5" /> },
    { name: 'SPORTS', color: 'from-green-500 to-emerald-600', icon: <Medal className="w-5 h-5" /> },
    { name: 'CULTURAL', color: 'from-purple-500 to-pink-600', icon: <Star className="w-5 h-5" /> },
    { name: 'TECHNICAL', color: 'from-orange-500 to-red-600', icon: <Sparkles className="w-5 h-5" /> },
    { name: 'LEADERSHIP', color: 'from-teal-500 to-cyan-600', icon: <Award className="w-5 h-5" /> },
    { name: 'SOCIAL', color: 'from-indigo-500 to-purple-600', icon: <Target className="w-5 h-5" /> },
    { name: 'PROJECT', color: 'from-cyan-500 to-blue-600', icon: <Trophy className="w-5 h-5" /> },
    { name: 'COMPETITION', color: 'from-yellow-500 to-orange-600', icon: <Medal className="w-5 h-5" /> },
    { name: 'CERTIFICATION', color: 'from-pink-500 to-rose-600', icon: <Award className="w-5 h-5" /> },
    { name: 'OTHER', color: 'from-gray-600 to-gray-800', icon: <Star className="w-5 h-5" /> }
  ];

  useEffect(() => {
    fetchAchievements();
  }, []);

  const fetchAchievements = async () => {
    try {
      const token = localStorage.getItem('token');
      console.log('Fetching achievements with token:', token ? 'Token exists' : 'No token found');
      
      const response = await axios.get('http://localhost:8080/api/achievements/my', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      console.log('Achievements response:', response.data);
      setAchievements(response.data);
    } catch (error) {
      console.error('Failed to load achievements:', error);
      console.error('Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      showNotification('Failed to load achievements', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      
      if (editingId) {
        await axios.put(`http://localhost:8080/api/achievements/${editingId}`, formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        showNotification('Achievement updated successfully!');
      } else {
        const response = await axios.post('http://localhost:8080/api/achievements', formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (formData.file) {
          const fileFormData = new FormData();
          fileFormData.append('file', formData.file);
          await axios.post(`http://localhost:8080/api/achievements/${response.data.id}/file`, fileFormData, {
            headers: { 
              Authorization: `Bearer ${token}`,
              'Content-Type': 'multipart/form-data'
            }
          });
        }
        showNotification('Achievement created successfully!');
      }
      
      fetchAchievements();
      resetForm();
    } catch (error) {
      showNotification('Failed to save achievement', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:8080/api/achievements/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      showNotification('Achievement deleted successfully!');
      fetchAchievements();
    } catch (error) {
      showNotification('Failed to delete achievement', 'error');
    }
  };

  const handleEdit = (achievement) => {
    setFormData({
      title: achievement.title,
      description: achievement.description,
      category: achievement.category,
      achievementDate: achievement.achievementDate,
      file: null
    });
    setEditingId(achievement.id);
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      category: '',
      achievementDate: '',
      file: null
    });
    setEditingId(null);
    setShowModal(false);
  };

  const getCategoryStyle = (category) => {
    const cat = categories.find(c => c.name === category);
    return cat ? cat.color : 'from-gray-500 to-gray-700';
  };

  const getCategoryIcon = (category) => {
    const cat = categories.find(c => c.name === category);
    return cat ? cat.icon : <Trophy className="w-5 h-5" />;
  };

  const filteredAchievements = achievements.filter(achievement => {
    const matchesSearch = achievement.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         achievement.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = !filterCategory || achievement.category === filterCategory;
    return matchesSearch && matchesFilter;
  });

  const stats = [
    { 
      label: 'Total Achievements', 
      value: achievements.length, 
      icon: <Trophy className="w-6 h-6" />,
      gradient: 'from-primary-500 to-primary-700'
    },
    { 
      label: 'Categories', 
      value: new Set(achievements.map(a => a.category)).size, 
      icon: <Target className="w-6 h-6" />,
      gradient: 'from-accent-500 to-accent-700'
    },
    { 
      label: 'This Month', 
      value: achievements.filter(a => new Date(a.achievementDate).getMonth() === new Date().getMonth()).length, 
      icon: <Calendar className="w-6 h-6" />,
      gradient: 'from-success-500 to-success-700'
    },
    { 
      label: 'With Files', 
      value: achievements.filter(a => a.fileId).length, 
      icon: <Upload className="w-6 h-6" />,
      gradient: 'from-purple-500 to-purple-700'
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-200">
          <div className="animate-pulse flex items-center space-x-4">
            <div className="w-12 h-12 bg-primary-200 rounded-full"></div>
            <div className="space-y-2">
              <div className="h-4 bg-gray-300 rounded w-32"></div>
              <div className="h-3 bg-gray-200 rounded w-24"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Header */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-accent-500 rounded-xl flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gradient">Student Dashboard</h1>
                <p className="text-sm text-gray-600">Track and showcase your achievements</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowModal(true)}
                className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-primary-500 to-accent-500 rounded-full text-white font-medium hover:from-primary-600 hover:to-accent-600 transition-all duration-300 shadow-lg"
              >
                <Plus className="w-5 h-5" />
                <span>New Achievement</span>
              </button>
              <button
                onClick={() => {
                  localStorage.clear();
                  window.location.href = '/login';
                }}
                className="flex items-center space-x-2 px-4 py-3 border border-gray-300 rounded-full text-white font-medium hover:bg-gray-50 transition-all duration-300"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <div 
              key={stat.label}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-all duration-300"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 bg-gradient-to-br ${stat.gradient} rounded-xl flex items-center justify-center text-white`}>
                  {stat.icon}
                </div>
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <div className="text-3xl font-bold text-gradient mb-1">{stat.value}</div>
              <div className="text-sm text-gray-600">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Search and Filter Controls */}
        <div className="bg-white rounded-xl p-6 mb-8 shadow-sm border border-gray-200">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search achievements..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-xl pl-10 pr-4 py-3 text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
              />
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="bg-white border border-gray-300 rounded-xl pl-10 pr-8 py-3 text-gray-900 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 appearance-none cursor-pointer"
                >
                  <option value="">All Categories</option>
                  {categories.map(category => (
                    <option key={category.name} value={category.name}>{category.name}</option>
                  ))}
                </select>
              </div>
              
              <div className="flex bg-gray-100 rounded-xl p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-primary-500 text-white' : 'text-gray-600 hover:text-gray-900'}`}
                >
                  <Grid3X3 className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-primary-500 text-white' : 'text-gray-600 hover:text-gray-900'}`}
                >
                  <List className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Achievements Grid/List */}
        {filteredAchievements.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-gray-200">
            <div className="w-24 h-24 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Trophy className="w-12 h-12 text-primary-600" />
            </div>
            <h3 className="text-2xl font-semibold text-gray-900 mb-4">No Achievements Yet</h3>
            <p className="text-gray-600 mb-8 mx-auto">
              Start your journey by adding your first achievement. Every great accomplishment begins with a single step!
            </p>
            <button
              onClick={() => setShowModal(true)}
              className="px-8 py-3 bg-gradient-to-r from-primary-500 to-accent-500 rounded-full text-white font-medium hover:from-primary-600 hover:to-accent-600 transition-all duration-300 shadow-lg"
            >
              Add Your First Achievement
            </button>
          </div>
        ) : (
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
            {filteredAchievements.map((achievement, index) => (
              <div 
                key={achievement.id}
                className={`bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-all duration-300 ${viewMode === 'list' ? 'flex items-center space-x-6' : ''}`}
              >
                <div className={`w-16 h-16 bg-gradient-to-br ${getCategoryStyle(achievement.category)} rounded-xl flex items-center justify-center text-white ${viewMode === 'list' ? 'flex-shrink-0' : 'mb-4'}`}>
                  {getCategoryIcon(achievement.category)}
                </div>
                
                <div className={viewMode === 'list' ? 'flex-1' : ''}>
                  <div className={`flex items-start justify-between ${viewMode === 'list' ? 'mb-2' : 'mb-4'}`}>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">{achievement.title}</h3>
                      <p className="text-gray-600 text-sm mb-3">{achievement.description}</p>
                    </div>
                    {viewMode === 'grid' && (
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEdit(achievement)}
                          className="p-2 text-gray-500 hover:text-primary-600 transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(achievement.id)}
                          className="p-2 text-gray-500 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <span className={`px-3 py-1 bg-gradient-to-r ${getCategoryStyle(achievement.category)} rounded-full text-white text-xs font-medium`}>
                        {achievement.category}
                      </span>
                      <span className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>{new Date(achievement.achievementDate).toLocaleDateString()}</span>
                      </span>
                    </div>
                    
                    {viewMode === 'list' && (
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEdit(achievement)}
                          className="p-2 text-gray-500 hover:text-primary-600 transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(achievement.id)}
                          className="p-2 text-gray-500 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                  
                  {achievement.fileId && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <Upload className="w-4 h-4" />
                        <span>File: {achievement.fileName}</span>
                        <button
                          onClick={async () => {
                            const token = localStorage.getItem('token');
                            const response = await fetch(`http://localhost:8080/api/files/${achievement.fileId}`, {
                              headers: { 'Authorization': `Bearer ${token}` }
                            });
                            const blob = await response.blob();
                            const url = window.URL.createObjectURL(blob);
                            window.open(url, '_blank');
                          }}
                          className="text-primary-600 hover:text-primary-700 transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gradient">
                {editingId ? 'Edit Achievement' : 'New Achievement'}
              </h2>
              <button
                onClick={resetForm}
                className="p-2 text-gray-500 hover:text-gray-900 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  className="w-full bg-white border border-gray-300 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                  placeholder="Enter achievement title"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full bg-white border border-gray-300 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors resize-none"
                  rows="4"
                  placeholder="Describe your achievement"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                  <select
                    required
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="w-full bg-white border border-gray-300 rounded-xl px-4 py-3 text-gray-900 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                  >
                    <option value="">Select Category</option>
                    {categories.map(category => (
                      <option key={category.name} value={category.name}>{category.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Date Achieved</label>
                  <input
                    type="date"
                    required
                    value={formData.achievementDate}
                    onChange={(e) => setFormData({...formData, achievementDate: e.target.value})}
                    className="w-full bg-white border border-gray-300 rounded-xl px-4 py-3 text-gray-900 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                  />
                </div>
              </div>

              {!editingId && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Attachment (Optional)</label>
                  <input
                    type="file"
                    onChange={(e) => setFormData({...formData, file: e.target.files[0]})}
                    className="w-full bg-white border border-gray-300 rounded-xl px-4 py-3 text-gray-900 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-500 file:text-white hover:file:bg-primary-600 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                  />
                </div>
              )}

              <div className="flex space-x-4 pt-6">
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-primary-500 to-accent-500 rounded-full text-white font-medium hover:from-primary-600 hover:to-accent-600 transition-all duration-300 flex items-center justify-center space-x-2 shadow-lg"
                >
                  <Check className="w-5 h-5" />
                  <span>{editingId ? 'Update' : 'Create'} Achievement</span>
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-6 py-3 border border-gray-300 rounded-full text-gray-700 font-medium hover:bg-gray-50 transition-all duration-300"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Notification */}
      {notification && (
        <div className="fixed top-4 right-4 z-50 animate-fade-in-right">
          <div className={`bg-white rounded-xl p-4 flex items-center space-x-3 shadow-lg border ${
            notification.type === 'error' ? 'border-red-300' : 'border-green-300'
          }`}>
            {notification.type === 'error' ? (
              <AlertCircle className="w-6 h-6 text-red-600" />
            ) : (
              <Check className="w-6 h-6 text-green-600" />
            )}
            <span className="text-gray-900 font-medium">{notification.message}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default ModernStudentDashboard;