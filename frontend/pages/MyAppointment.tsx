
import React, { useEffect, useState } from 'react';
import { AppointmentStatus, AppointmentType, Appointment } from '../types';
import { Calendar, Clock, MapPin, Video, MoreHorizontal, Loader2 } from 'lucide-react';
import { api } from '../services/api';
import { useNavigate } from 'react-router-dom';

const Dashboard: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
           navigate('/login');
           return;
        }
        const data = await api.getMyAppointments();
        setAppointments(data);
      } catch (err) {
        console.error("Error fetching appointments:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAppointments();
  }, [navigate]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Đã xác nhận': return 'bg-green-100 text-green-800';
      case 'Chờ xác nhận': return 'bg-yellow-100 text-yellow-800';
      case 'Đã hủy': return 'bg-red-100 text-red-800';
      case 'Đã khám': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Quản lý lịch hẹn của tôi</h1>
        
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {loading ? (
             <div className="p-8 text-center flex justify-center items-center gap-2 text-gray-500">
               <Loader2 className="animate-spin"/> Đang tải dữ liệu...
             </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Bác sĩ / Dịch vụ
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Thời gian
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Hình thức
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Trạng thái
                      </th>
                      <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Thao tác
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {appointments.map((apt: any) => (
                      <tr key={apt._id || apt.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10 bg-teal-100 rounded-full flex items-center justify-center text-teal-600 font-bold">
                              BS
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">{apt.doctorName}</div>
                              <div className="text-sm text-gray-500">{apt.reason || 'Khám tổng quát'}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900 flex items-center gap-1"><Calendar size={14}/> {apt.date}</div>
                          <div className="text-sm text-gray-500 flex items-center gap-1"><Clock size={14}/> {apt.time}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {apt.type === AppointmentType.ONLINE || apt.type === 'Tư vấn từ xa (Telehealth)' ? (
                            <span className="flex items-center gap-1 text-sm text-blue-600"><Video size={14} /> Online</span>
                          ) : (
                            <span className="flex items-center gap-1 text-sm text-gray-600"><MapPin size={14} /> Tại cơ sở</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(apt.status)}`}>
                            {apt.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button className="text-teal-600 hover:text-teal-900 mr-3">Chi tiết</button>
                          <button className="text-gray-400 hover:text-gray-600"><MoreHorizontal size={16}/></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {appointments.length === 0 && (
                <div className="text-center py-10 text-gray-500">
                  Bạn chưa có lịch hẹn nào.
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
