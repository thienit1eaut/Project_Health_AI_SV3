import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ShieldPlus, LogIn } from 'lucide-react';

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = React.useState(false);
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center gap-2">
              <ShieldPlus className="h-8 w-8 text-teal-600" />
              <span className="font-bold text-xl text-gray-800">HealthyAI</span>
            </Link>
          </div>
          
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className={`${isActive('/') ? 'text-teal-600' : 'text-gray-600 hover:text-teal-600'} font-medium`}>Trang chủ</Link>
            <Link to="/search" className={`${isActive('/search') ? 'text-teal-600' : 'text-gray-600 hover:text-teal-600'} font-medium`}>Tìm bác sĩ</Link>
            <Link to="/blog" className={`${isActive('/blog') ? 'text-teal-600' : 'text-gray-600 hover:text-teal-600'} font-medium`}>Cẩm nang</Link>
             <Link to="/dashboard" className={`${isActive('/dashboard') ? 'text-teal-600' : 'text-gray-600 hover:text-teal-600'} font-medium`}>Lịch hẹn của tôi</Link>
            
            <div className="flex items-center space-x-4">
              {/* Admin Link removed from public navbar */}
              <Link to="/login" className="bg-white text-teal-600 border border-teal-600 px-4 py-2 rounded-md text-sm font-medium hover:bg-teal-50 transition-colors flex items-center gap-2">
                <LogIn size={16} />
                Đăng nhập
              </Link>
              <Link to="/register" className="bg-teal-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-teal-700 transition-colors">
                Đăng ký
              </Link>
            </div>
          </div>

          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none"
            >
              {isOpen ? <X className="block h-6 w-6" /> : <Menu className="block h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {isOpen && (
        <div className="md:hidden bg-white border-t">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            <Link to="/" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50">Trang chủ</Link>
            <Link to="/search" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50">Tìm bác sĩ</Link>
            <Link to="/blog" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50">Cẩm nang</Link>
            <Link to="/dashboard" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50">Lịch hẹn</Link>
            <div className="border-t pt-2">
                <Link to="/login" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50">Đăng nhập</Link>
                <Link to="/register" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-teal-600 hover:text-teal-700 hover:bg-gray-50">Đăng ký tài khoản</Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;