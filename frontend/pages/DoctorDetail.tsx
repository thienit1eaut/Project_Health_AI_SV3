
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin, Star, Calendar, Video, Info, CheckCircle, GraduationCap, ThumbsUp, MessageSquare, Award, Clock, Loader2 } from 'lucide-react';
import { api } from '../services/api';

const DoctorDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'experience' | 'reviews'>('overview');
  const [selectedDate, setSelectedDate] = useState<string>('');
  
  // Fake schedule generation
  const today = new Date();
  const dates = Array.from({ length: 5 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() + i + 1);
    return {
      full: d.toISOString().split('T')[0],
      display: `Thứ ${d.getDay() === 0 ? 'CN' : d.getDay() + 1}, ${d.getDate()}/${d.getMonth() + 1}`
    };
  });

  const slots = ['08:00', '08:30', '09:00', '09:30', '10:00', '14:00', '14:30', '15:00', '16:00'];

  useEffect(() => {
     const fetchDoctor = async () => {
       if (!id) return;
       try {
         const data = await api.getDoctorById(id);
         if (data) {
           setDoctor(data);
         } else {
           setDoctor(null);
         }
       } catch (err) {
         console.error('Error fetching doctor:', err);
         setDoctor(null);
       } finally {
         setLoading(false);
       }
     };
     fetchDoctor();
  }, [id]);

  if (loading) return <div className="flex justify-center items-center h-screen"><Loader2 className="animate-spin text-teal-600" /></div>;

  if (!doctor) {
    return <div className="text-center py-20">Không tìm thấy bác sĩ</div>;
  }

  const handleBooking = (time: string) => {
    if (!selectedDate) {
      alert("Vui lòng chọn ngày khám!");
      return;
    }
    const token = localStorage.getItem('token');
    if (!token) {
        alert("Bạn cần đăng nhập để đặt lịch!");
        navigate('/login');
        return;
    }
    navigate('/booking', { state: { doctor, date: selectedDate, time } });
  };

  return (
    <div className="bg-gray-50 min-h-screen pb-12">
      {/* Header Profile */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row gap-8">
            <div className="flex-shrink-0 mx-auto md:mx-0 relative">
               <img src={doctor.avatar} alt={doctor.name} className="w-40 h-40 rounded-full object-cover border-4 border-teal-50 shadow-md" />
               <div className="absolute bottom-2 right-2 bg-green-500 w-6 h-6 rounded-full border-2 border-white" title="Đang hoạt động"></div>
            </div>
            <div className="flex-grow text-center md:text-left">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{doctor.name}</h1>
              <p className="text-teal-600 font-medium text-lg mb-3">
                {doctor.primarySpecialty || doctor.specialty || 'Chưa có chuyên khoa'}
                {doctor.hospital && ` - ${doctor.hospital}`}
              </p>
              
              <div className="flex flex-wrap items-center gap-4 text-gray-600 mb-6 justify-center md:justify-start text-sm">
                 <span className="flex items-center gap-1 bg-gray-100 px-3 py-1 rounded-full"><MapPin size={14} /> {doctor.location}</span>
                 <span className="flex items-center gap-1 bg-yellow-50 text-yellow-700 px-3 py-1 rounded-full border border-yellow-200"><Star size={14} className="fill-current" /> {doctor.rating} ({doctor.reviewCount} đánh giá)</span>
                 <span className="flex items-center gap-1 bg-blue-50 text-blue-700 px-3 py-1 rounded-full border border-blue-200"><ThumbsUp size={14} /> 98% Hài lòng</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Content Tabs */}
          <div className="lg:col-span-2">
             <div className="bg-white rounded-lg shadow-sm overflow-hidden mb-6">
                <div className="flex border-b border-gray-200">
                  <button 
                    onClick={() => setActiveTab('overview')}
                    className={`flex-1 py-4 text-center font-medium text-sm border-b-2 transition-colors ${activeTab === 'overview' ? 'border-teal-600 text-teal-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                  >
                    Tổng quan
                  </button>
                  <button 
                    onClick={() => setActiveTab('experience')}
                    className={`flex-1 py-4 text-center font-medium text-sm border-b-2 transition-colors ${activeTab === 'experience' ? 'border-teal-600 text-teal-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                  >
                    Kinh nghiệm & Đào tạo
                  </button>
                  <button 
                    onClick={() => setActiveTab('reviews')}
                    className={`flex-1 py-4 text-center font-medium text-sm border-b-2 transition-colors ${activeTab === 'reviews' ? 'border-teal-600 text-teal-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                  >
                    Đánh giá ({doctor.reviewCount})
                  </button>
                </div>

                <div className="p-6">
                  {/* OVERVIEW TAB */}
                  {activeTab === 'overview' && (
                    <div className="space-y-6 animate-fadeIn">
                       <div>
                          <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2"><Info className="text-teal-600" size={20}/> Giới thiệu</h3>
                          <p className="text-gray-600 leading-relaxed">{doctor.introduction}</p>
                          <p className="text-gray-600 leading-relaxed mt-2">
                            Bác sĩ luôn tận tâm với nghề, coi người bệnh như người nhà. Với phương châm "Y đức làm đầu", bác sĩ đã giúp hàng ngàn bệnh nhân tìm lại niềm vui trong cuộc sống.
                          </p>
                       </div>
                       
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="bg-gray-50 p-4 rounded-lg">
                             <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2"><CheckCircle size={18} className="text-teal-600"/> Dịch vụ chuyên môn</h4>
                             <ul className="space-y-2">
                                {doctor.services?.map((s: string, i: number) => (
                                  <li key={i} className="text-gray-600 text-sm flex items-start gap-2">
                                    <span className="mt-1.5 w-1.5 h-1.5 bg-gray-400 rounded-full"></span> {s}
                                  </li>
                                ))}
                             </ul>
                          </div>
                          <div className="bg-gray-50 p-4 rounded-lg">
                             <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2"><Clock size={18} className="text-teal-600"/> Thời gian làm việc</h4>
                             <ul className="space-y-2 text-sm text-gray-600">
                                <li className="flex justify-between"><span>Thứ 2 - Thứ 6:</span> <span className="font-medium">08:00 - 17:00</span></li>
                                <li className="flex justify-between"><span>Thứ 7:</span> <span className="font-medium">08:00 - 12:00</span></li>
                                <li className="flex justify-between"><span>Chủ nhật:</span> <span className="font-medium text-red-500">Nghỉ</span></li>
                             </ul>
                          </div>
                       </div>
                    </div>
                  )}

                  {/* EXPERIENCE TAB (Hardcoded demo content for now) */}
                  {activeTab === 'experience' && (
                    <div className="space-y-8 animate-fadeIn">
                       <div>
                          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2"><GraduationCap className="text-teal-600" size={20}/> Quá trình đào tạo</h3>
                          <div className="border-l-2 border-teal-100 ml-3 space-y-6 pl-6 relative">
                             <div className="relative">
                                <div className="absolute -left-[31px] bg-teal-600 h-4 w-4 rounded-full border-2 border-white"></div>
                                <div className="text-sm text-gray-500 mb-1">2005 - 2011</div>
                                <div className="font-bold text-gray-900">Đại học Y Dược TP.HCM</div>
                                <div className="text-gray-600">Bác sĩ đa khoa</div>
                             </div>
                             <div className="relative">
                                <div className="absolute -left-[31px] bg-teal-600 h-4 w-4 rounded-full border-2 border-white"></div>
                                <div className="text-sm text-gray-500 mb-1">2012 - 2014</div>
                                <div className="font-bold text-gray-900">Đại học Y Hà Nội</div>
                                <div className="text-gray-600">
                                  Thạc sĩ chuyên khoa {doctor.primarySpecialty || doctor.specialty || ''}
                                </div>
                             </div>
                          </div>
                       </div>
                    </div>
                  )}

                  {/* REVIEWS TAB (Hardcoded demo content for now) */}
                  {activeTab === 'reviews' && (
                    <div className="animate-fadeIn">
                       <div className="flex items-center gap-8 mb-8 bg-gray-50 p-6 rounded-lg">
                          <div className="text-center">
                             <div className="text-5xl font-bold text-gray-900">{doctor.rating}</div>
                             <div className="flex text-yellow-400 justify-center my-2"><Star size={20} className="fill-current"/><Star size={20} className="fill-current"/><Star size={20} className="fill-current"/><Star size={20} className="fill-current"/><Star size={20} className="fill-current"/></div>
                             <div className="text-sm text-gray-500">{doctor.reviewCount} nhận xét</div>
                          </div>
                          <div className="flex-1 space-y-2">
                             {[5, 4, 3, 2, 1].map((star) => (
                               <div key={star} className="flex items-center gap-2">
                                  <span className="text-sm font-medium w-3">{star}</span>
                                  <Star size={12} className="text-gray-400" />
                                  <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                                     <div className="h-full bg-yellow-400" style={{ width: star === 5 ? '70%' : star === 4 ? '20%' : '5%' }}></div>
                                  </div>
                               </div>
                             ))}
                          </div>
                       </div>
                       
                       <div className="mt-6 text-center">
                          <button className="text-teal-600 font-medium hover:underline flex items-center justify-center gap-1 mx-auto">
                             Xem tất cả đánh giá <MessageSquare size={16}/>
                          </button>
                       </div>
                    </div>
                  )}
                </div>
             </div>
          </div>

          {/* Booking Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-lg shadow-lg border-t-4 border-teal-600 sticky top-24">
               <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Calendar className="text-teal-600" /> Đặt lịch khám
               </h3>
               
               <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Chọn ngày</label>
                  <select 
                    className="w-full border border-gray-300 rounded-md p-2.5 text-sm bg-gray-50 focus:ring-teal-500 focus:border-teal-500"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                  >
                     <option value="" disabled>-- Chọn ngày khám --</option>
                     {dates.map((d, idx) => (
                        <option key={idx} value={d.full}>{d.display}</option>
                     ))}
                  </select>
               </div>

               <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Giờ khám (Dự kiến)</label>
                  <div className="grid grid-cols-3 gap-2">
                     {slots.map((slot) => (
                        <button 
                           key={slot}
                           onClick={() => handleBooking(slot)}
                           disabled={!selectedDate}
                           className={`py-2 px-1 text-sm border rounded hover:shadow-sm transition-all
                             ${!selectedDate 
                                ? 'opacity-50 cursor-not-allowed bg-gray-50 text-gray-400' 
                                : 'bg-white text-gray-700 border-gray-200 hover:border-teal-600 hover:text-teal-700 font-medium'}
                           `}
                        >
                           {slot}
                        </button>
                     ))}
                  </div>
                  {!selectedDate && <p className="text-xs text-red-500 mt-2 italic flex items-center gap-1"><Info size={12}/> Vui lòng chọn ngày trước.</p>}
               </div>

               <div className="border-t border-dashed border-gray-300 pt-4 bg-gray-50 -mx-6 px-6 -mb-6 pb-6 rounded-b-lg">
                  <div className="flex justify-between items-center mb-2">
                     <span className="text-gray-600 font-medium">Giá khám</span>
                     <span className="font-bold text-xl text-teal-700">
                       {doctor.price ? `${doctor.price.toLocaleString('vi-VN')}đ` : 'Liên hệ'}
                     </span>
                  </div>
                  <div className="text-xs text-gray-500 mb-4">
                     * Giá đã bao gồm VAT. Ưu tiên khám đúng giờ.
                  </div>

                  {doctor.isOnlineAvailable && (
                    <div className="mb-4 bg-blue-50 border border-blue-100 p-3 rounded-md flex items-start gap-2 text-blue-800 text-sm">
                        <Video size={16} className="mt-1 flex-shrink-0" />
                        <div>
                          <span className="font-semibold">Hỗ trợ khám từ xa</span>
                          <p className="text-xs mt-1 text-blue-600">Bác sĩ có thể tư vấn qua Video Call.</p>
                        </div>
                    </div>
                  )}
                  
                  <button 
                    onClick={() => document.querySelector('select')?.focus()}
                    className="w-full bg-teal-600 text-white py-3 rounded-md font-bold hover:bg-teal-700 transition-colors shadow-sm"
                  >
                    ĐẶT LỊCH NGAY
                  </button>
               </div>
               
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default DoctorDetail;
