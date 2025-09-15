import React, { useState } from 'react';
import { LogIn, Mail, Lock, Eye, EyeOff, Loader2 } from 'lucide-react';
import { User as UserType } from '../types';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

interface UserLoginAPIProps {
  users: UserType[];
  onLogin: (user: UserType, token: string) => void;
}

const UserLoginAPI: React.FC<UserLoginAPIProps> = ({ users, onLogin }) => {
  const [selectedUserId, setSelectedUserId] = useState('');
  const [loginMethod, setLoginMethod] = useState<'select' | 'credentials'>('select');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleQuickLogin = async () => {
    console.log('🔐 LOGIN BUTTON CLICKED');
    console.log('🔐 Selected user ID:', selectedUserId);
    
    if (!selectedUserId) {
      toast.error('Please select a user');
      return;
    }
    
    const user = users.find(u => u.id === selectedUserId);
    console.log('🔐 FOUND USER:', user ? user.name : 'NOT FOUND');
    
    if (user) {
      setIsLoading(true);
      try {
        // Try to login with API first
        const response = await authAPI.login(user.email, getDemoCredentials(user.role));
        console.log('🔐 API LOGIN SUCCESS:', response.data);
        
        // Store token and user data
        localStorage.setItem('authToken', response.data.token);
        localStorage.setItem('currentUser', JSON.stringify(response.data.user));
        
        onLogin(response.data.user, response.data.token);
        toast.success(`Welcome back, ${user.name}!`);
        console.log('✅ LOGIN PROCESS COMPLETE');
      } catch (error) {
        console.error('❌ API LOGIN FAILED:', error);
        // Fallback to local login for demo purposes
        console.log('🔐 FALLING BACK TO LOCAL LOGIN');
        onLogin(user, 'demo-token');
        toast.success(`Welcome back, ${user.name}! (Demo mode)`);
      } finally {
        setIsLoading(false);
      }
    } else {
      console.error('❌ USER NOT FOUND for ID:', selectedUserId);
      toast.error('User not found');
    }
  };

  const handleCredentialLogin = async () => {
    console.log('🔐 CREDENTIAL LOGIN ATTEMPTED');
    
    if (!email || !password) {
      toast.error('Please enter email and password');
      return;
    }
    
    setIsLoading(true);
    try {
      // Try API login first
      const response = await authAPI.login(email, password);
      console.log('🔐 API LOGIN SUCCESS:', response.data);
      
      // Store token and user data
      localStorage.setItem('authToken', response.data.token);
      localStorage.setItem('currentUser', JSON.stringify(response.data.user));
      
      onLogin(response.data.user, response.data.token);
      toast.success(`Welcome back, ${response.data.user.name}!`);
      console.log('✅ LOGIN PROCESS COMPLETE');
    } catch (error) {
      console.error('❌ API LOGIN FAILED:', error);
      
      // Fallback to local login
      const user = users.find(u => u.email === email && u.password === password && u.isActive);
      console.log('🔐 FOUND USER BY CREDENTIALS:', user);
      
      if (user) {
        console.log('🔐 FALLING BACK TO LOCAL LOGIN');
        onLogin(user, 'demo-token');
        toast.success(`Welcome back, ${user.name}! (Demo mode)`);
        console.log('✅ LOGIN PROCESS COMPLETE');
      } else {
        console.error('❌ INVALID CREDENTIALS');
        toast.error('Invalid email or password');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const getDemoCredentials = (role: string) => {
    const rolePasswords = {
      waiter: 'waiter123', kitchen: 'kitchen123', bar: 'bar123', 
      cashier: 'cashier123', manager: 'admin123'
    };
    return rolePasswords[role] || 'demo123';
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'waiter': return 'bg-blue-100 text-blue-800';
      case 'kitchen': return 'bg-orange-100 text-orange-800';
      case 'bar': return 'bg-purple-100 text-purple-800';
      case 'cashier': return 'bg-green-100 text-green-800';
      case 'manager': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'waiter': return '👨‍💼';
      case 'kitchen': return '👨‍🍳';
      case 'bar': return '🍹';
      case 'cashier': return '💰';
      case 'manager': return '👔';
      default: return '👤';
    }
  };

  console.log('🔐 LOGIN COMPONENT RENDER - selectedUserId:', selectedUserId);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
        {/* Login Method Toggle */}
        <div className="flex mb-6 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setLoginMethod('select')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              loginMethod === 'select' ? 'bg-white text-orange-600 shadow-sm' : 'text-gray-600'
            }`}
          >
            Quick Select
          </button>
          <button
            onClick={() => setLoginMethod('credentials')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              loginMethod === 'credentials' ? 'bg-white text-orange-600 shadow-sm' : 'text-gray-600'
            }`}
          >
            Email/Password
          </button>
        </div>

        <div className="text-center mb-8">
          <div className="text-6xl mb-4">🍔</div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Burger House</h1>
          <p className="text-gray-600">
            Select your account to continue
          </p>
        </div>

        {loginMethod === 'select' ? (
          <div className="space-y-4 mb-6">
            {users.filter(user => user.isActive).map((user) => (
              <button
                key={user.id}
                onClick={() => {
                  console.log('🔐 USER SELECTED:', user.name);
                  setSelectedUserId(user.id);
                }}
                className={`w-full p-4 rounded-xl border-2 transition-all duration-200 ${
                  selectedUserId === user.id
                    ? 'border-orange-500 bg-orange-50'
                    : 'border-gray-200 hover:border-orange-300 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center">
                  <div className="text-3xl mr-4">{getRoleIcon(user.role)}</div>
                  <div className="flex-1 text-left">
                    <div className="font-semibold text-gray-900">{user.name}</div>
                    <div className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getRoleColor(user.role)}`}>
                      {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {user.email} / {getDemoCredentials(user.role)}
                    </div>
                  </div>
                </div>
              </button>
            ))}

            <button
              onClick={handleQuickLogin}
              disabled={!selectedUserId || isLoading}
              className={`w-full flex items-center justify-center px-6 py-3 rounded-xl font-semibold transition-colors ${
                selectedUserId && !isLoading
                  ? 'bg-orange-600 text-white hover:bg-orange-700'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              ) : (
                <LogIn className="w-5 h-5 mr-2" />
              )}
              {isLoading ? 'Logging in...' : 'Login'}
            </button>
          </div>
        ) : (
          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              onClick={handleCredentialLogin}
              disabled={isLoading}
              className={`w-full flex items-center justify-center px-6 py-3 rounded-xl font-semibold transition-colors ${
                isLoading
                  ? 'bg-gray-400 text-white cursor-not-allowed'
                  : 'bg-orange-600 text-white hover:bg-orange-700'
              }`}
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              ) : (
                <LogIn className="w-5 h-5 mr-2" />
              )}
              {isLoading ? 'Logging in...' : 'Login'}
            </button>

            {/* Demo Credentials */}
            <div className="mt-6 p-4 bg-gray-50 rounded-xl">
              <h4 className="text-sm font-semibold text-gray-700 mb-3">
                Demo Accounts:
              </h4>
              <div className="space-y-2 text-xs">
                <div><strong>Waiter:</strong> alice@burgerhouse.com / waiter123</div>
                <div><strong>Kitchen:</strong> charlie@burgerhouse.com / kitchen123</div>
                <div><strong>Bar:</strong> eva@burgerhouse.com / bar123</div>
                <div><strong>Cashier:</strong> frank@burgerhouse.com / cashier123</div>
                <div><strong>Manager:</strong> admin@burgerhouse.com / admin123</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserLoginAPI;
