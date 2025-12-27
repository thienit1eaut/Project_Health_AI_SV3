
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldPlus, User, Mail, Lock, Phone, AlertCircle } from 'lucide-react';
import { api } from '../services/api';

const Register: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setError('Mật khẩu xác nhận không khớp');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await api.register({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        password: formData.password
      });
      alert('Đăng ký thành công! Vui lòng đăng nhập.');
      navigate('/login');
    } catch (err: any) {
      const msg = err.message ? JSON.parse(err.message).message : 'Đăng ký thất bại';
      setError(msg);
    } finally {
      setLoading(false);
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
          <h2 className="text-2xl font-bold text-gray-900">Tạo tài khoản mới</h2>
          <p className="mt-2 text-sm text-gray-600">
            Đặt lịch khám nhanh chóng và quản lý hồ sơ sức khỏe.
          </p>
        </div>
        
        {error && (
           <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md flex items-center gap-2 text-sm">
              <AlertCircle size={16} />
              {error}
           </div>
        )}

        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-4">
             <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Họ và tên</label>
                <div className="relative rounded-md shadow-sm">
                   <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400"><User size={18} /></div>
                   <input type="text" required className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500 sm:text-sm" placeholder="Nguyễn Văn A" 
                      value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                   />
                </div>
             </div>

             <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Số điện thoại</label>
                <div className="relative rounded-md shadow-sm">
                   <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400"><Phone size={18} /></div>
                   <input type="tel" required className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500 sm:text-sm" placeholder="0912..." 
                      value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})}
                   />
                </div>
             </div>

             <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <div className="relative rounded-md shadow-sm">
                   <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400"><Mail size={18} /></div>
                   <input type="email" required className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500 sm:text-sm" placeholder="email@example.com" 
                      value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})}
                   />
                </div>
             </div>

             <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mật khẩu</label>
                <div className="relative rounded-md shadow-sm">
                   <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400"><Lock size={18} /></div>
                   <input type="password" required className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500 sm:text-sm" placeholder="******" 
                      value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})}
                   />
                </div>
             </div>

             <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Xác nhận mật khẩu</label>
                <div className="relative rounded-md shadow-sm">
                   <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400"><Lock size={18} /></div>
                   <input type="password" required className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500 sm:text-sm" placeholder="******" 
                      value={formData.confirmPassword} onChange={e => setFormData({...formData, confirmPassword: e.target.value})}
                   />
                </div>
             </div>
          </div>

          <div className="flex items-center text-sm">
             <input type="checkbox" required className="h-4 w-4 text-teal-600 border-gray-300 rounded mr-2" />
             <span>Tôi đồng ý với <a href="#" className="text-teal-600 hover:underline">Điều khoản sử dụng</a> và <a href="#" className="text-teal-600 hover:underline">Chính sách bảo mật</a></span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white ${loading ? 'bg-teal-400' : 'bg-teal-600 hover:bg-teal-700'} focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 transition-colors`}
          >
            {loading ? 'Đang xử lý...' : 'Đăng ký tài khoản'}
          </button>
        </form>

        <p className="mt-2 text-center text-sm text-gray-600">
           Đã có tài khoản?{' '}
           <Link to="/login" className="font-medium text-teal-600 hover:text-teal-500">
             Đăng nhập
           </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
