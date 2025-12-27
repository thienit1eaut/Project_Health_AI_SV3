import React from 'react';
import { Facebook, Instagram, Twitter, Mail, Phone, MapPin } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-900 text-white pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-teal-400">HealthyAI</h3>
            <p className="text-gray-400 text-sm">
              Nền tảng đặt lịch khám bệnh hàng đầu Việt Nam. Kết nối bệnh nhân với hàng nghìn bác sĩ giỏi và cơ sở y tế uy tín.
            </p>
          </div>
          
          <div>
            <h4 className="text-lg font-semibold mb-4">Liên kết nhanh</h4>
            <ul className="space-y-2 text-gray-400 text-sm">
              <li><a href="#" className="hover:text-white">Về chúng tôi</a></li>
              <li><a href="#" className="hover:text-white">Câu hỏi thường gặp</a></li>
              <li><a href="#" className="hover:text-white">Quy chế hoạt động</a></li>
              <li><a href="#" className="hover:text-white">Chính sách bảo mật</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-4">Hỗ trợ</h4>
            <ul className="space-y-2 text-gray-400 text-sm">
              <li className="flex items-center gap-2"><MapPin size={16} /> Quận 1, TP. Hồ Chí Minh</li>
              <li className="flex items-center gap-2"><Phone size={16} /> 1900 1234</li>
              <li className="flex items-center gap-2"><Mail size={16} /> support@mediconnect.vn</li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-4">Kết nối</h4>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-white"><Facebook size={24} /></a>
              <a href="#" className="text-gray-400 hover:text-white"><Instagram size={24} /></a>
              <a href="#" className="text-gray-400 hover:text-white"><Twitter size={24} /></a>
            </div>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-500 text-sm">
          © 2024 HealthyAI. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;