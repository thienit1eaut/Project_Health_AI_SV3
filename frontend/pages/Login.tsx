
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldPlus, Mail, Lock, AlertCircle, Database } from 'lucide-react';
import { api } from '../services/api';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const data = await api.login({ email, password });
      
      // Lưu token và thông tin user
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      if (data.user.role === 'admin') {
         navigate('/admin');
      } else {
         navigate('/dashboard');
      }
    } catch (err: any) {
      let msg = 'Đăng nhập thất bại';
      if (err.message) {
         try {
             // Thử parse JSON error message
             const parsed = JSON.parse(err.message);
             msg = parsed.message || msg;
         } catch {
             // Nếu không phải JSON, dùng text gốc
             msg = err.message;
         }
      }
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSeedData = async () => {
    try {
        setIsLoading(true);
        // Gọi hàm seed (sẽ fallback sang mock nếu lỗi mạng)
        const res = await api.seedUsers(); 
        
        setSuccess('Sẵn sàng! Tài khoản test: admin@mediconnect.vn / 123456');
        
        // Tự động điền form
        setEmail('admin@mediconnect.vn');
        setPassword('123456');
        setError('');
    } catch (err) {
        // Fallback cuối cùng nếu cả mock cũng lỗi (hiếm)
        setError('Lỗi không xác định.');
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow-lg">
        <div className="text-center">
          <Link to="/" className="inline-flex items-center justify-center gap-2 mb-4">
             <ShieldPlus className="h-10 w-10 text-teal-600" />
             <span className="font-bold text-2xl text-gray-800">HealthyAI</span>
          </Link>
          <h2 className="text-2xl font-bold text-gray-900">Đăng nhập tài khoản</h2>
          <p className="mt-2 text-sm text-gray-600">
            Chào mừng bạn quay trở lại.
          </p>
        </div>
        
        {error && (
           <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md flex items-center gap-2 text-sm">
              <AlertCircle size={16} />
              {error}
           </div>
        )}
        
        {success && (
           <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md flex items-center gap-2 text-sm">
              <Database size={16} />
              {success}
           </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleLogin}>
          <div className="rounded-md shadow-sm -space-y-px">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                 <Mail size={18} />
              </div>
              <input
                type="email"
                required
                className="appearance-none rounded-none rounded-t-md relative block w-full px-3 py-3 pl-10 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-teal-500 focus:border-teal-500 focus:z-10 sm:text-sm"
                placeholder="Địa chỉ Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                 <Lock size={18} />
              </div>
              <input
                type="password"
                required
                className="appearance-none rounded-none rounded-b-md relative block w-full px-3 py-3 pl-10 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-teal-500 focus:border-teal-500 focus:z-10 sm:text-sm"
                placeholder="Mật khẩu"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <input
                id="remember-me"
                name="remember-me"
                type="checkbox"
                className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
              />
              <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900">
                Ghi nhớ đăng nhập
              </label>
            </div>

            <div className="text-sm">
              <a href="#" className="font-medium text-teal-600 hover:text-teal-500">
                Quên mật khẩu?
              </a>
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className={`group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white ${isLoading ? 'bg-teal-400' : 'bg-teal-600 hover:bg-teal-700'} focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 transition-colors`}
            >
              {isLoading ? 'Đang xử lý...' : 'Đăng nhập'}
            </button>
          </div>
        </form>

        <div className="mt-4 border-t pt-4">
             <button 
                type="button"
                onClick={handleSeedData}
                disabled={isLoading}
                className="w-full text-xs text-gray-500 bg-gray-100 hover:bg-gray-200 py-2 rounded dashed border border-gray-300 flex items-center justify-center gap-1 transition-colors"
             >
                <Database size={12}/> (Tester) Click để điền tài khoản mẫu
             </button>
        </div>

        <p className="mt-2 text-center text-sm text-gray-600">
           Chưa có tài khoản?{' '}
           <Link to="/register" className="font-medium text-teal-600 hover:text-teal-500">
             Đăng ký ngay
           </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
