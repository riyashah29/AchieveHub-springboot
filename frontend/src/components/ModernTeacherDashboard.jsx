import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Users, 
  Search, 
  Filter, 
  BookOpen, 
  Award, 
  TrendingUp, 
  Calendar,
  Eye,
  MessageSquare,
  BarChart3,
  UserCheck,
  GraduationCap,
  Target,
  Sparkles,
  ChevronRight,
  Download,
  FileText,
  Star,
  Trash2,
  LogOut
} from 'lucide-react';

const ModernTeacherDashboard = () => {
  const [achievements, setAchievements] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [queryLoading, setQueryLoading] = useState(false);

  useEffect(() => {
    fetchAllAchievements();
  }, []);

  const fetchAllAchievements = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:8080/api/achievements', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAchievements(response.data);
    } catch (error) {
      console.error('Error fetching achievements:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:8080/api/achievements/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Refresh achievements list
      fetchAllAchievements();
      
      // Remove from search results if present
      setSearchResults(prev => prev.filter(a => a.id !== id));
      
      alert('Achievement deleted successfully!');
    } catch (error) {
      console.error('Error deleting achievement:', error);
      alert('Failed to delete achievement: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    setQueryLoading(true);
    try {
      const token = localStorage.getItem('token');
      console.log('Processing natural language query:', searchQuery);
      
      const response = await axios.post(
        'http://localhost:8080/api/query',
        { query: searchQuery },
        { headers: { Authorization: `Bearer ${token}` }}
      );
      
      console.log('Query response:', response.data);
      
      // Handle the query result based on type
      if (response.data.queryType === 'achievements') {
        setSearchResults(response.data.achievements || []);
      } else if (response.data.queryType === 'students') {
        // If it's a list of students, we might want to show them differently
        console.log('Students found:', response.data.students);
        setSearchResults([]);
      } else if (response.data.queryType === 'error') {
        console.error('Query error:', response.data.message);
        alert(response.data.message);
        setSearchResults([]);
      }
    } catch (error) {
      console.error('Error searching achievements:', error);
      console.error('Error details:', error.response?.data);
      alert('Failed to process query: ' + (error.response?.data?.message || error.message));
    } finally {
      setQueryLoading(false);
    }
  };

  const categories = [
    { name: 'ACADEMIC', count: achievements.filter(a => a.category === 'ACADEMIC').length, color: 'from-blue-500 to-indigo-600' },
    { name: 'SPORTS', count: achievements.filter(a => a.category === 'SPORTS').length, color: 'from-green-500 to-emerald-600' },
    { name: 'CULTURAL', count: achievements.filter(a => a.category === 'CULTURAL').length, color: 'from-purple-500 to-pink-600' },
    { name: 'TECHNICAL', count: achievements.filter(a => a.category === 'TECHNICAL').length, color: 'from-orange-500 to-red-600' },
    { name: 'LEADERSHIP', count: achievements.filter(a => a.category === 'LEADERSHIP').length, color: 'from-teal-500 to-cyan-600' },
    { name: 'SOCIAL', count: achievements.filter(a => a.category === 'SOCIAL').length, color: 'from-indigo-500 to-purple-600' },
    { name: 'PROJECT', count: achievements.filter(a => a.category === 'PROJECT').length, color: 'from-cyan-500 to-blue-600' },
    { name: 'COMPETITION', count: achievements.filter(a => a.category === 'COMPETITION').length, color: 'from-yellow-500 to-orange-600' },
    { name: 'CERTIFICATION', count: achievements.filter(a => a.category === 'CERTIFICATION').length, color: 'from-pink-500 to-rose-600' },
    { name: 'OTHER', count: achievements.filter(a => a.category === 'OTHER').length, color: 'from-gray-600 to-gray-800' }
  ];

  const stats = [
    { 
      label: 'Total Students', 
      value: new Set(achievements.map(a => a.username)).size, 
      icon: <Users className="w-6 h-6" />,
      gradient: 'from-primary-500 to-primary-700',
      change: '+12%'
    },
    { 
      label: 'Total Achievements', 
      value: achievements.length, 
      icon: <Award className="w-6 h-6" />,
      gradient: 'from-accent-500 to-accent-700',
      change: '+8%'
    },
    { 
      label: 'This Month', 
      value: achievements.filter(a => new Date(a.achievementDate).getMonth() === new Date().getMonth()).length, 
      icon: <Calendar className="w-6 h-6" />,
      gradient: 'from-success-500 to-success-700',
      change: '+23%'
    },
    { 
      label: 'Categories', 
      value: categories.filter(c => c.count > 0).length, 
      icon: <Target className="w-6 h-6" />,
      gradient: 'from-purple-500 to-purple-700',
      change: '+2%'
    }
  ];

  const recentAchievements = achievements
    .sort((a, b) => new Date(b.achievementDate) - new Date(a.achievementDate))
    .slice(0, 6);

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
        <div className=" mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-accent-500 rounded-xl flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gradient">Teacher Dashboard</h1>
                <p className="text-sm text-gray-600">Monitor and analyze student achievements</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-all duration-300">
                <Download className="w-4 h-4" />
                <span>Export</span>
              </button>
              <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-all duration-300">
                <BarChart3 className="w-4 h-4" />
                <span>Analytics</span>
              </button>
              <button
                onClick={() => {
                  localStorage.clear();
                  window.location.href = '/login';
                }}
                className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg text-white font-medium hover:bg-gray-50 transition-all duration-300"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className=" mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
                <div className="flex items-center space-x-1 text-xs">
                  <TrendingUp className="w-3 h-3 text-green-600" />
                  <span className="text-green-600 font-medium">{stat.change}</span>
                </div>
              </div>
              <div className="text-3xl font-bold text-gradient mb-1">{stat.value}</div>
              <div className="text-sm text-gray-600">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Natural Language Query Section */}
          <div className="lg:col-span-2 space-y-8">
            {/* Query Interface */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-accent-500 rounded-lg flex items-center justify-center">
                  <MessageSquare className="w-5 h-5 text-white" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900">Natural Language Query</h2>
              </div>
              
              <div className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Ask me about student achievements... e.g., 'Show me all achievements in Sports category'"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                    className="w-full bg-white border border-gray-300 rounded-xl pl-12 pr-24 py-4 text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                  />
                  <button
                    onClick={handleSearch}
                    disabled={queryLoading}
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 px-4 py-2 bg-gradient-to-r from-primary-500 to-accent-500 rounded-lg text-white font-medium hover:from-primary-600 hover:to-accent-600 transition-all duration-300 disabled:opacity-50"
                  >
                    {queryLoading ? 'Searching...' : 'Search'}
                  </button>
                </div>
                
                <div className="flex flex-wrap gap-2">
                  {[
                    'show me cultural achievements',
                    'students with achievements this month',
                    'show me academic achievements',
                    'sports achievements'
                  ].map((query) => (
                    <button
                      key={query}
                      onClick={async () => {
                        setSearchQuery(query);
                        // Execute search with the query directly
                        setQueryLoading(true);
                        try {
                          const token = localStorage.getItem('token');
                          const response = await axios.post(
                            'http://localhost:8080/api/query',
                            { query: query },
                            { headers: { Authorization: `Bearer ${token}` }}
                          );
                          if (response.data.queryType === 'achievements') {
                            setSearchResults(response.data.achievements || []);
                          }
                        } catch (error) {
                          console.error('Quick query error:', error);
                        } finally {
                          setQueryLoading(false);
                        }
                      }}
                      className="px-3 py-1 bg-gray-50 border border-gray-300 rounded-full text-sm text-gray-700 hover:border-primary-500 hover:text-primary-600 hover:bg-primary-50 transition-colors"
                    >
                      {query}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Search Results */}
            {searchResults.length > 0 && (
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                  <BookOpen className="w-5 h-5 text-primary-600" />
                  <span>Search Results ({searchResults.length})</span>
                </h3>
                <div className="space-y-4">
                  {searchResults.slice(0, 8).map((achievement) => (
                    <div key={achievement.id} className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h4 className="font-semibold text-gray-900">{achievement.title}</h4>
                            <span className={`px-2 py-1 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full text-xs text-white font-medium`}>
                              {achievement.category}
                            </span>
                          </div>
                          <p className="text-gray-600 text-sm mb-3">{achievement.description}</p>
                          <div className="flex items-center space-x-4 text-xs text-gray-500">
                            <span className="flex items-center space-x-1">
                              <UserCheck className="w-3 h-3" />
                              <span>Student: {achievement.studentName || achievement.username || 'Unknown'}</span>
                            </span>
                            <span className="flex items-center space-x-1">
                              <Calendar className="w-3 h-3" />
                              <span>{new Date(achievement.achievementDate).toLocaleDateString()}</span>
                            </span>
                            {achievement.fileId && (
                              <span className="flex items-center space-x-1 text-primary-600">
                                <FileText className="w-3 h-3" />
                                <span>Has attachment</span>
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex space-x-2 ml-4">
                          {achievement.fileId && (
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
                              className="p-2 text-gray-500 hover:text-primary-600 transition-colors"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            onClick={() => handleDelete(achievement.id, achievement.title)}
                            className="p-2 text-gray-500 hover:text-red-600 transition-colors"
                            title="Delete achievement"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recent Achievements */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900 flex items-center space-x-2">
                  <Award className="w-6 h-6 text-primary-600" />
                  <span>Recent Achievements</span>
                </h2>
                <button className="text-white hover:text-primary-700 transition-colors flex items-center space-x-1">
                  <span>View All</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              
              <div className="space-y-4">
                {recentAchievements.map((achievement, index) => (
                  <div 
                    key={achievement.id} 
                    className="bg-gray-50 rounded-xl p-4 border border-gray-200 hover:border-gray-300 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h4 className="font-semibold text-gray-900">{achievement.title}</h4>
                          <span className="px-2 py-1 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full text-xs text-white font-medium">
                            {achievement.category}
                          </span>
                        </div>
                        <p className="text-gray-600 text-sm mb-3 line-clamp-2">{achievement.description}</p>
                        <div className="flex items-center space-x-4 text-xs text-gray-500">
                          <span className="flex items-center space-x-1">
                            <UserCheck className="w-3 h-3" />
                            <span>{achievement.studentName || achievement.username || 'Unknown'}</span>
                          </span>
                          <span className="flex items-center space-x-1">
                            <Calendar className="w-3 h-3" />
                            <span>{new Date(achievement.achievementDate).toLocaleDateString()}</span>
                          </span>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        {achievement.fileId && (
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
                            className="p-2 text-gray-500 hover:text-primary-600 transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(achievement.id, achievement.title)}
                          className="p-2 text-gray-500 hover:text-red-600 transition-colors"
                          title="Delete achievement"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Category Breakdown */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center space-x-2">
                <Target className="w-5 h-5 text-primary-600" />
                <span>Category Breakdown</span>
              </h3>
              
              <div className="space-y-4">
                {categories.map((category, index) => (
                  <div key={category.name}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700">{category.name}</span>
                      <span className="text-sm font-semibold text-primary-600">{category.count}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`bg-gradient-to-r ${category.color} h-2 rounded-full transition-all duration-500`}
                        style={{ 
                          width: `${achievements.length > 0 ? (category.count / achievements.length) * 100 : 0}%` 
                        }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Performers */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center space-x-2">
                <Star className="w-5 h-5 text-primary-600" />
                <span>Top Performers</span>
              </h3>
              
              <div className="space-y-4">
                {Object.entries(
                  achievements.reduce((acc, achievement) => {
                    const username = achievement.user?.username || 'Unknown';
                    acc[username] = (acc[username] || 0) + 1;
                    return acc;
                  }, {})
                )
                .sort(([,a], [,b]) => b - a)
                .slice(0, 5)
                .map(([username, count], index) => (
                  <div 
                    key={username} 
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-200"
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 bg-gradient-to-br ${
                        index === 0 ? 'from-yellow-400 to-orange-500' :
                        index === 1 ? 'from-gray-300 to-gray-500' :
                        index === 2 ? 'from-orange-400 to-red-500' :
                        'from-primary-500 to-accent-500'
                      } rounded-full flex items-center justify-center text-white font-bold text-xs`}>
                        {index + 1}
                      </div>
                      <span className="text-gray-900 font-medium">{username}</span>
                    </div>
                    <span className="text-primary-600 font-semibold">{count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Quick Actions</h3>
              
              <div className="space-y-3">
                <button className="w-full flex items-center space-x-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors border border-gray-200">
                  <Download className="w-5 h-5 text-primary-600" />
                  <span className="text-gray-700">Export All Data</span>
                </button>
                <button className="w-full flex items-center space-x-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors border border-gray-200">
                  <BarChart3 className="w-5 h-5 text-accent-600" />
                  <span className="text-gray-700">Generate Report</span>
                </button>
                <button className="w-full flex items-center space-x-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors border border-gray-200">
                  <Users className="w-5 h-5 text-success-600" />
                  <span className="text-gray-700">Manage Students</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModernTeacherDashboard;