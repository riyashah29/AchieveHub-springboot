import React, { useState } from 'react';
import { 
  Sparkles, 
  Trophy, 
  Users, 
  Shield, 
  Target,
  ArrowRight,
  Zap,
  Star,
  TrendingUp
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ModernLandingPage = () => {
  const [hoveredFeature, setHoveredFeature] = useState(null);

  const navigate = useNavigate();

  const features = [
    {
      icon: <Trophy className="w-6 h-6" />,
      title: "Achievement Tracking",
      description: "Track and showcase your accomplishments with intelligent analytics and beautiful visualizations.",
      gradient: "from-purple-500 to-violet-600",
      stat: "10K+ Achievements"
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: "Collaborative Learning", 
      description: "Connect with peers and mentors in real-time. Build your network while you grow.",
      gradient: "from-violet-500 to-fuchsia-600",
      stat: "5K+ Active Users"
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: "Secure Portfolio",
      description: "Enterprise-grade security meets stunning design. Your achievements, safely stored.",
      gradient: "from-fuchsia-500 to-pink-600",
      stat: "256-bit Encryption"
    },
    {
      icon: <Target className="w-6 h-6" />,
      title: "Smart Goal Setting",
      description: "AI-powered goal tracking with personalized recommendations and milestone celebrations.",
      gradient: "from-pink-500 to-purple-600",
      stat: "95% Success Rate"
    }
  ];

  const stats = [
    { label: "Active Students", value: "50K+", icon: <Users className="w-5 h-5" /> },
    { label: "Achievements Tracked", value: "2M+", icon: <Trophy className="w-5 h-5" /> },
    { label: "Success Stories", value: "15K+", icon: <Star className="w-5 h-5" /> },
    { label: "Growth Rate", value: "340%", icon: <TrendingUp className="w-5 h-5" /> }
  ];

  return (
    <div className="min-h-screen bg-black text-white w-full overflow-x-hidden relative">
      {/* Animated Background Grid */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0" style={{
          backgroundImage: `
            linear-gradient(rgba(139, 92, 246, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(139, 92, 246, 0.03) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px'
        }}></div>
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob"></div>
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-violet-600 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-1/4 left-1/3 w-96 h-96 bg-fuchsia-600 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-4000"></div>
      </div>

      {/* Navigation */}
      <nav className="border-b border-gray-800/50 bg-black/80 backdrop-blur-xl relative z-50 sticky top-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center space-x-3 group cursor-pointer">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 via-violet-500 to-fuchsia-500 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/50 group-hover:shadow-purple-500/80 transition-all duration-300 group-hover:rotate-6">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className="text-xl font-bold bg-gradient-to-r from-purple-400 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">AchieveHub</span>
                <div className="flex items-center gap-1">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-xs text-gray-500">Live</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <button onClick={() => navigate("/login")} className="px-5 py-2.5 border border-gray-700 rounded-xl text-gray-300 text-sm font-medium hover:bg-gray-800/50 hover:border-purple-500/50 transition-all duration-300">
                Sign In
              </button>
              <button onClick={() => navigate("/register")} className="px-5 py-2.5 bg-gradient-to-r from-purple-500 to-violet-500 rounded-xl text-white text-sm font-medium hover:from-purple-600 hover:to-violet-600 transition-all duration-300 shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 flex items-center gap-2">
                Get Started
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 pt-20 pb-32 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-500/10 border border-purple-500/20 rounded-full text-sm text-purple-300 mb-8 backdrop-blur-sm">
              <Zap className="w-4 h-4" />
              <span>Now with AI-Powered Insights</span>
              <div className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-pulse"></div>
            </div>

            {/* Main Heading */}
            <h1 className="text-6xl sm:text-7xl lg:text-8xl font-bold mb-8 leading-tight tracking-tight">
              <span className="bg-gradient-to-r from-purple-400 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">Transform</span>
              <br />
              <span className="text-white">Your Achievements</span>
              <br />
              <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400 bg-clip-text text-transparent">Into Success</span>
            </h1>
            
            <p className="text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed mb-12">
              The ultimate platform for students and educators to track, celebrate, and amplify achievements. 
              Built for the future of learning.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-20">
              <button onClick={() => navigate("/register")} className="group px-8 py-4 bg-gradient-to-r from-purple-500 via-violet-500 to-fuchsia-500 rounded-2xl text-white font-semibold hover:from-purple-600 hover:to-fuchsia-600 transition-all duration-300 shadow-2xl shadow-purple-500/50 hover:shadow-purple-500/80 hover:scale-105 transform flex items-center gap-3">
                Register Now
              </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
              {stats.map((stat, index) => (
                <div 
                  key={index}
                  className="bg-gray-900/30 backdrop-blur-sm border border-gray-800/50 rounded-2xl p-6 hover:border-purple-500/30 transition-all duration-300"
                >
                  <div className="flex items-center justify-center gap-2 mb-2 text-purple-400">
                    {stat.icon}
                  </div>
                  <div className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-violet-400 bg-clip-text text-transparent mb-1">
                    {stat.value}
                  </div>
                  <div className="text-sm text-gray-500">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative z-10 py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold mb-4">
              <span className="bg-gradient-to-r from-purple-400 to-violet-400 bg-clip-text text-transparent">Powerful Features</span>
            </h2>
            <p className="text-gray-400 text-lg">Everything you need to excel, all in one place</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {features.map((feature, index) => (
              <div 
                key={index}
                onMouseEnter={() => setHoveredFeature(index)}
                onMouseLeave={() => setHoveredFeature(null)}
                className="relative group"
              >
                <div className="absolute inset-0 bg-gradient-to-r opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl -z-10"
                  style={{
                    background: `linear-gradient(to right, ${feature.gradient.replace('from-', 'var(--tw-gradient-from)')})`,
                  }}
                ></div>
                
                <div className="bg-gray-900/50 backdrop-blur-xl rounded-3xl p-8 border border-gray-800 group-hover:border-purple-500/50 transition-all duration-500 h-full">
                  <div className="flex items-start gap-6">
                    <div className={`flex-shrink-0 w-16 h-16 bg-gradient-to-br ${feature.gradient} rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:rotate-6 transition-all duration-500`}>
                      {React.cloneElement(feature.icon, { className: "w-6 h-6 text-white" })}
                    </div>
                    
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-white mb-3 group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-purple-400 group-hover:to-violet-400 group-hover:bg-clip-text transition-all duration-300">
                        {feature.title}
                      </h3>
                      <p className="text-gray-400 mb-4 leading-relaxed">
                        {feature.description}
                      </p>
                      <div className="flex items-center gap-2 text-sm text-purple-400 font-medium">
                        <Star className="w-4 h-4" />
                        {feature.stat}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 py-32 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="relative overflow-hidden bg-gradient-to-r from-purple-600 via-violet-600 to-fuchsia-600 rounded-3xl p-12 shadow-2xl shadow-purple-500/50">
            <div className="absolute inset-0 bg-black/20"></div>
            <div className="relative z-10 text-center">
              <h2 className="text-4xl sm:text-5xl font-bold text-white mb-6">
                Ready to Transform Your Journey?
              </h2>
              <p className="text-xl text-purple-100 mb-8 max-w-2xl mx-auto">
                Join thousands of students and educators already achieving greatness with AchieveHub.
              </p>
              <button onClick={() => navigate("/register")} className="px-10 py-4 bg-white text-purple-600 rounded-2xl font-bold text-lg hover:bg-gray-100 transition-all duration-300 shadow-xl hover:scale-105 transform inline-flex items-center gap-3">
                Get Started Now
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-gray-800/50 py-12 px-4 sm:px-6 lg:px-8 bg-black/50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-violet-500 rounded-xl flex items-center justify-center shadow-lg">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <span className="text-xl font-bold bg-gradient-to-r from-purple-400 to-violet-400 bg-clip-text text-transparent">AchieveHub</span>
              </div>
              <p className="text-gray-400 max-w-md">
                Empowering the next generation of achievers with cutting-edge technology and beautiful design.
              </p>
            </div>
            
            <div>
              <h4 className="text-white font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-purple-400 transition-colors">Features</a></li>
                <li><a href="#" className="hover:text-purple-400 transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-purple-400 transition-colors">Resources</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-white font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-purple-400 transition-colors">About</a></li>
                <li><a href="#" className="hover:text-purple-400 transition-colors">Privacy</a></li>
                <li><a href="#" className="hover:text-purple-400 transition-colors">Terms</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
            <span className="text-gray-500 text-sm">&copy; 2024 AchieveHub. All rights reserved.</span>
            <div className="flex items-center gap-6">
              <a href="#" className="text-gray-400 hover:text-purple-400 transition-colors">Twitter</a>
              <a href="#" className="text-gray-400 hover:text-purple-400 transition-colors">LinkedIn</a>
              <a href="#" className="text-gray-400 hover:text-purple-400 transition-colors">GitHub</a>
            </div>
          </div>
        </div>
      </footer>

      <style jsx>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
};

export default ModernLandingPage;