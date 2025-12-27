
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, MapPin, Calendar, Activity, Stethoscope, Video, Loader2 } from 'lucide-react';
import { SPECIALTIES, MOCK_ARTICLES } from '../constants';
import { api } from '../services/api';
import { Doctor } from '../types';

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = React.useState('');
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/search?q=${encodeURIComponent(searchTerm)}`);
  };

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        // Lấy dữ liệu từ Backend
        const data = await api.getDoctors();
        
        if (data && Array.isArray(data) && data.length > 0) {
            setDoctors(data.slice(0, 4));
        } else {
            setDoctors([]);
        }
      } catch (err) {
        console.error("Error fetching doctors:", err);
        setDoctors([]);
      } finally {
        setLoading(false);
      }
    };
    fetchDoctors();
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-r from-teal-600 to-blue-600 text-white pt-20 pb-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl md:text-5xl font-extrabold mb-6 leading-tight">
              Chăm sóc sức khỏe toàn diện<br/>Kết nối bác sĩ hàng đầu
            </h1>
            <p className="text-lg md:text-xl text-teal-100 mb-10">
              Đặt lịch khám nhanh chóng, tư vấn trực tuyến tiện lợi, an tâm sức khỏe cho cả gia đình.
            </p>
            
            {/* Search Box */}
            <div className="bg-white p-2 rounded-lg shadow-xl max-w-2xl mx-auto flex flex-col md:flex-row gap-2">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Tìm bác sĩ, chuyên khoa, bệnh viện..."
                  className="w-full pl-10 pr-4 py-3 rounded-md text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <button 
                onClick={handleSearch}
                className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-bold py-3 px-8 rounded-md transition-colors"
              >
                Tìm kiếm
              </button>
            </div>
            
            <div className="mt-8 flex justify-center gap-4 text-sm font-medium text-teal-100 flex-wrap">
              <span className="bg-white/10 px-3 py-1 rounded-full">Khám từ xa</span>
              <span className="bg-white/10 px-3 py-1 rounded-full">Xét nghiệm tại nhà</span>
              <span className="bg-white/10 px-3 py-1 rounded-full">Sức khỏe tinh thần</span>
            </div>
          </div>
        </div>
        
        {/* Abstract Shapes */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-10">
           <svg className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%]" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
              <path fill="#FFFFFF" d="M42.7,-62.9C50.9,-52.8,50.1,-34.4,51.7,-19.2C53.4,-4,57.4,8,54.6,19.1C51.8,30.2,42.2,40.4,31.4,48.2C20.6,56,8.7,61.4,-2.2,64.4C-13.1,67.4,-22.9,68,-32.8,63.1C-42.7,58.2,-52.6,47.8,-59.6,35.6C-66.6,23.4,-70.6,9.4,-67.6,-3.4C-64.6,-16.2,-54.6,-27.8,-44.4,-37.2C-34.2,-46.6,-23.7,-53.8,-11.9,-58.5C-0.1,-63.1,11.7,-65.2,23.5,-67.3L42.7,-62.9Z" transform="translate(100 100)" />
            </svg>
        </div>
      </div>

      {/* Stats / Quick Features */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-lg border-b-4 border-teal-500 flex items-start gap-4">
            <div className="bg-teal-100 p-3 rounded-lg text-teal-600">
              <Calendar size={28} />
            </div>
            <div>
              <h3 className="font-bold text-lg text-gray-800">Đặt lịch 24/7</h3>
              <p className="text-gray-600 text-sm mt-1">Chủ động lựa chọn thời gian khám phù hợp, không cần chờ đợi.</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-lg border-b-4 border-blue-500 flex items-start gap-4">
            <div className="bg-blue-100 p-3 rounded-lg text-blue-600">
               <Video size={28} />
            </div>
            <div>
              <h3 className="font-bold text-lg text-gray-800">Khám từ xa</h3>
              <p className="text-gray-600 text-sm mt-1">Kết nối bác sĩ qua video call, nhận tư vấn sức khỏe mọi lúc mọi nơi.</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-lg border-b-4 border-yellow-500 flex items-start gap-4">
            <div className="bg-yellow-100 p-3 rounded-lg text-yellow-600">
              <Activity size={28} />
            </div>
            <div>
              <h3 className="font-bold text-lg text-gray-800">Hồ sơ sức khỏe</h3>
              <p className="text-gray-600 text-sm mt-1">Lưu trữ lịch sử khám bệnh, kết quả xét nghiệm an toàn, bảo mật.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Specialties */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-8 text-center">Chuyên khoa phổ biến</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {SPECIALTIES.map((spec, idx) => (
              <Link to={`/search?spec=${encodeURIComponent(spec)}`} key={idx} className="bg-white p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow text-center group border border-gray-100">
                <div className="w-12 h-12 bg-teal-50 rounded-full mx-auto mb-3 flex items-center justify-center text-teal-600 group-hover:bg-teal-600 group-hover:text-white transition-colors">
                  <Stethoscope size={24} />
                </div>
                <h3 className="font-medium text-gray-700 group-hover:text-teal-700">{spec}</h3>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Doctors */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Bác sĩ nổi bật</h2>
            <Link to="/search" className="text-teal-600 font-medium hover:text-teal-800">Xem tất cả &rarr;</Link>
          </div>
          
          {loading ? (
             <div className="text-center py-12 text-gray-500 flex flex-col items-center">
               <Loader2 className="animate-spin mb-2" />
               Đang tải danh sách bác sĩ...
             </div>
          ) : (
            doctors.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {doctors.map((doc) => (
                  <div key={doc._id || doc.id} className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="p-6 text-center">
                      <img src={doc.avatar} alt={doc.name} className="w-24 h-24 rounded-full mx-auto mb-4 object-cover" />
                      <h3 className="font-bold text-lg text-gray-900 mb-1 truncate">{doc.name}</h3>
                      <p className="text-teal-600 text-sm font-medium mb-2">{doc.specialty}</p>
                      <p className="text-gray-500 text-xs mb-4 flex items-center justify-center gap-1">
                        <MapPin size={12} /> {doc.hospital}
                      </p>
                      <Link to={`/doctor/${doc._id || doc.id}`} className="block w-full py-2 px-4 bg-teal-50 text-teal-700 rounded-md font-medium hover:bg-teal-600 hover:text-white transition-colors">
                        Đặt lịch khám
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                Chưa có bác sĩ nào trong hệ thống.
              </div>
            )
          )}
        </div>
      </section>

      {/* Blog Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Cẩm nang sống khỏe</h2>
            <Link to="/blog" className="text-teal-600 font-medium hover:text-teal-800">Xem tất cả &rarr;</Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {MOCK_ARTICLES.map((art) => (
               <article key={art.id} className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-lg transition-shadow">
                 <img src={art.image} alt={art.title} className="w-full h-48 object-cover" />
                 <div className="p-6">
                    <span className="text-xs font-semibold tracking-wide uppercase text-teal-600 bg-teal-50 px-2 py-1 rounded">{art.category}</span>
                    <h3 className="mt-2 text-xl font-bold text-gray-900 leading-tight hover:text-teal-600 cursor-pointer">{art.title}</h3>
                    <p className="mt-3 text-gray-500 text-sm line-clamp-3">{art.summary}</p>
                 </div>
               </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
