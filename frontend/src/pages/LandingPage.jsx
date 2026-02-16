import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Trophy, Search, TrendingUp, Sparkles, ArrowRight, Upload, Users, Award } from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <Upload className="w-8 h-8" />,
      title: 'Upload Achievements',
      description: 'Students can easily upload certificates, awards, and achievements with drag-and-drop simplicity.',
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      icon: <Search className="w-8 h-8" />,
      title: 'AI-Powered Search',
      description: 'Teachers use natural language to instantly find and filter achievements across all categories.',
      color: 'from-accent-500 to-accent-600',
      bgColor: 'bg-orange-50',
    },
    {
      icon: <TrendingUp className="w-8 h-8" />,
      title: 'Track Progress',
      description: 'Monitor student growth, celebrate milestones, and build comprehensive achievement portfolios.',
      color: 'from-success-500 to-success-600',
      bgColor: 'bg-green-50',
    },
  ];

  const stats = [
    { label: 'Active Students', value: '500+', icon: <Users className="w-5 h-5" /> },
    { label: 'Achievements', value: '2,500+', icon: <Award className="w-5 h-5" /> },
    { label: 'Categories', value: '5', icon: <Trophy className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-accent-50">
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-float"></div>
          <div className="absolute top-40 right-10 w-72 h-72 bg-accent-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-float" style={{ animationDelay: '1s' }}></div>
          <div className="absolute -bottom-8 left-1/2 w-72 h-72 bg-success-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-float" style={{ animationDelay: '2s' }}></div>
        </div>

        <nav className="relative z-10 px-4 sm:px-6 lg:px-8 py-5 sm:py-6 max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl flex items-center justify-center shadow-lg">
              <Trophy className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
            </div>
            <span className="font-poppins font-bold text-xl sm:text-2xl bg-gradient-to-r from-primary-600 to-primary-700 bg-clip-text text-transparent">
              AchieveHub
            </span>
          </div>
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              onClick={() => navigate('/login')}
              className="px-4 sm:px-6 py-2 sm:py-2.5 text-sm sm:text-base text-gray-700 font-semibold hover:text-primary-600 transition-colors"
            >
              Sign In
            </button>
            <button
              onClick={() => navigate('/register')}
              className="px-4 sm:px-6 py-2 sm:py-2.5 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center gap-2 text-sm sm:text-base"
            >
              Get Started
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </nav>

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 md:pt-20 pb-20 sm:pb-24">
          <div className="flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-sm rounded-full shadow-lg mb-6 sm:mb-8 border border-primary-100">
              <Sparkles className="w-4 h-4 text-accent-500" />
              <span className="text-xs sm:text-sm font-semibold text-gray-700">Celebrate Every Achievement</span>
            </div>

            <div className="mb-10 space-y-4">
              <h1 className="font-poppins font-extrabold text-4xl sm:text-5xl md:text-6xl lg:text-7xl leading-tight">
                <span className="bg-gradient-to-r from-primary-600 via-primary-500 to-accent-500 bg-clip-text text-transparent">
                  Track & Celebrate
                </span>
              </h1>
              <h2 className="font-poppins font-extrabold text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-gray-900 leading-tight">
                Student Success
              </h2>
            </div>

            <p className="text-base sm:text-lg md:text-xl text-gray-600 mb-12 max-w-3xl leading-relaxed px-4">
              A modern platform combining the best of Google Drive and Microsoft Teams, designed specifically for schools to manage and celebrate student achievements.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20 w-full max-w-2xl px-4">
              <button
                onClick={() => navigate('/register')}
                className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-2xl font-bold text-base sm:text-lg shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-200 flex items-center justify-center gap-3"
              >
                Start Your Journey
                <ArrowRight className="w-5 h-5" />
              </button>
              <button
                onClick={() => navigate('/login')}
                className="w-full sm:w-auto px-8 py-4 bg-white text-gray-700 rounded-2xl font-bold text-base sm:text-lg shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-200 border-2 border-gray-200"
              >
                Sign In
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-5xl w-full px-4">
              {stats.map((stat, index) => (
                <div key={index} className="flex flex-col sm:flex-row items-center justify-center gap-3 px-6 py-5 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100">
                  <div className="text-primary-600">{stat.icon}</div>
                  <div className="text-center sm:text-left">
                    <div className="font-bold text-2xl text-gray-900">{stat.value}</div>
                    <div className="text-sm text-gray-600 whitespace-nowrap">{stat.label}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="text-center mb-12 sm:mb-16">
          <h2 className="font-poppins font-bold text-3xl sm:text-4xl md:text-5xl mb-4 text-gray-900 leading-tight">
            Everything You Need to{' '}
            <span className="bg-gradient-to-r from-primary-600 to-accent-500 bg-clip-text text-transparent">Succeed</span>
          </h2>
          <p className="text-base sm:text-lg md:text-xl text-gray-600 max-w-2xl mx-auto px-4">
            Powerful features designed to make achievement tracking effortless and engaging
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-white rounded-3xl p-6 sm:p-8 shadow-card hover:shadow-card-hover transition-all duration-300 hover:-translate-y-2 border border-gray-100 group animate-slide-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className={`w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br ${feature.color} rounded-2xl flex items-center justify-center text-white mb-5 sm:mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                {feature.icon}
              </div>
              <h3 className="font-poppins font-bold text-lg sm:text-xl md:text-2xl mb-3 sm:mb-4 text-gray-900 group-hover:text-primary-600 transition-colors">
                {feature.title}
              </h3>
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20">
        <div className="bg-gradient-to-r from-primary-500 via-primary-600 to-primary-700 rounded-3xl p-8 sm:p-12 md:p-16 text-center relative overflow-hidden shadow-2xl">
          <div className="relative z-10">
            <h2 className="font-poppins font-bold text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-white mb-4 sm:mb-6 leading-tight">
              Ready to Celebrate Success?
            </h2>
            <p className="text-base sm:text-lg md:text-xl text-primary-100 mb-6 sm:mb-8 max-w-2xl mx-auto px-4">
              Join hundreds of schools already using AchieveHub to track and celebrate student achievements
            </p>
            <button
              onClick={() => navigate('/register')}
              className="px-8 sm:px-10 py-3 sm:py-4 bg-white text-primary-600 rounded-2xl font-bold text-base sm:text-lg shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-200 inline-flex items-center gap-3"
            >
              Get Started For Free
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <footer className="bg-gray-900 text-gray-400 py-10 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center">
              <Trophy className="w-6 h-6 text-white" />
            </div>
            <span className="font-poppins font-bold text-lg sm:text-xl text-white">AchieveHub</span>
          </div>
          <p className="text-xs sm:text-sm">
            © 2025 AchieveHub. Celebrating every student achievement.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
