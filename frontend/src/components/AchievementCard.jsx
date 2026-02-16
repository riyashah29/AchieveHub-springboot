import React from 'react';
import { Download, Calendar, User, Award } from 'lucide-react';

const categoryColors = {
  ACADEMIC: 'bg-blue-100 text-blue-700 border-blue-200',
  SPORTS: 'bg-green-100 text-green-700 border-green-200',
  CULTURAL: 'bg-purple-100 text-purple-700 border-purple-200',
  SOCIAL: 'bg-pink-100 text-pink-700 border-pink-200',
  OTHER: 'bg-gray-100 text-gray-700 border-gray-200',
};

const categoryIcons = {
  ACADEMIC: '📚',
  SPORTS: '🏆',
  CULTURAL: '🎭',
  SOCIAL: '🤝',
  OTHER: '⭐',
};

const AchievementCard = ({ achievement, onDelete, showDelete = false }) => {
  const handleDownload = (fileId, fileName) => {
    const token = localStorage.getItem('token');
    fetch(`http://localhost:8080/api/files/download/${fileId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.blob())
      .then(blob => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      });
  };

  return (
    <div className="bg-white rounded-2xl shadow-card hover:shadow-card-hover transition-all duration-300 hover:-translate-y-1 p-6 border border-gray-100 animate-slide-up group">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-2xl shadow-lg">
            {categoryIcons[achievement.category] || '⭐'}
          </div>
          <div>
            <h3 className="font-poppins font-semibold text-gray-900 text-lg group-hover:text-primary-600 transition-colors">
              {achievement.title}
            </h3>
            <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
              <User className="w-3 h-3" />
              {achievement.student?.name || achievement.studentName || 'Unknown'}
            </p>
          </div>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${categoryColors[achievement.category] || categoryColors.OTHER}`}>
          {achievement.category}
        </span>
      </div>

      {/* Description */}
      <p className="text-gray-600 text-sm mb-4 line-clamp-2">
        {achievement.description}
      </p>

      {/* Date */}
      <div className="flex items-center gap-2 text-xs text-gray-500 mb-4">
        <Calendar className="w-4 h-4" />
        <span>{new Date(achievement.achievementDate).toLocaleDateString('en-US', { 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric' 
        })}</span>
      </div>

      {/* Files */}
      {achievement.files && achievement.files.length > 0 && (
        <div className="mb-4 space-y-2">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Attachments</p>
          <div className="space-y-2">
            {achievement.files.map((file) => (
              <button
                key={file.id}
                onClick={() => handleDownload(file.id, file.fileName)}
                className="w-full flex items-center justify-between p-3 bg-gray-50 hover:bg-primary-50 rounded-xl transition-all duration-200 group/file border border-gray-200 hover:border-primary-300"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-accent-400 to-accent-600 flex items-center justify-center">
                    <Award className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-sm font-medium text-gray-700 group-hover/file:text-primary-600">
                    {file.fileName}
                  </span>
                </div>
                <Download className="w-4 h-4 text-gray-400 group-hover/file:text-primary-600 transition-colors" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Action Button */}
      {showDelete && (
        <button
          onClick={() => onDelete(achievement.id)}
          className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl hover:from-red-600 hover:to-red-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
          Delete Achievement
        </button>
      )}
    </div>
  );
};

export default AchievementCard;
