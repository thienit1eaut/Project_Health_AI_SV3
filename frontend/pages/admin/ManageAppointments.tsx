
import React, { useEffect, useState } from 'react';
import { Calendar, Clock, User, MapPin, CheckCircle, XCircle, Edit, Loader2 } from 'lucide-react';
import { api } from '../../services/api';

const ManageAppointments: React.FC = () => {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [rescheduleData, setRescheduleData] = useState({ date: '', time: '' });

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const data = await api.adminGetAppointments();
      setAppointments(data || []);
    } catch (err) {
      console.error('Error fetching appointments:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await api.adminUpdateAppointmentStatus(id, status);
      fetchAppointments();
    } catch (err: any) {
      alert(err.message || 'Có lỗi xảy ra');
    }
  };

  const handleReschedule = async () => {
    if (!selectedAppointment || !rescheduleData.date || !rescheduleData.time) {
      alert('Vui lòng nhập đầy đủ thông tin');
      return;
    }
    try {
      // Note: API now expects slotId instead of date/time
      // For now, we'll need to find available slot first
      // This is a simplified version - in production, you'd want a slot picker UI
      alert('Tính năng đổi lịch đang được cập nhật. Vui lòng hủy và đặt lại.');
      // await api.adminRescheduleAppointment(selectedAppointment._id, rescheduleData.date, rescheduleData.time);
      // setShowRescheduleModal(false);
      // setSelectedAppointment(null);
      // setRescheduleData({ date: '', time: '' });
      // fetchAppointments();
    } catch (err: any) {
      alert(err.message || 'Có lỗi xảy ra');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Đã xác nhận': return 'bg-green-100 text-green-800';
      case 'Chờ xác nhận': return 'bg-yellow-100 text-yellow-800';
      case 'Đã hủy': return 'bg-red-100 text-red-800';
      case 'Đã khám': return 'bg-blue-100 text-blue-800';
      case 'Bị lỡ': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin text-teal-600" size={32} />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Quản lý Lịch hẹn</h1>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bệnh nhân</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bác sĩ</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ngày & Giờ</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Hình thức</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Trạng thái</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Thao tác</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {appointments.map((apt) => (
                <tr key={apt._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{apt.patientName}</div>
                    <div className="text-sm text-gray-500">{apt.userId?.email || apt.email}</div>
                    <div className="text-sm text-gray-500">{apt.phone}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {apt.slotId?.scheduleId?.doctorHospitalSpecialtyId?.doctorId?.name || apt.doctorName || 'N/A'}
                    </div>
                    <div className="text-sm text-gray-500">
                      {apt.slotId?.scheduleId?.doctorHospitalSpecialtyId?.specialtyId?.name || apt.specialtyName || 'N/A'}
                    </div>
                    <div className="text-sm text-gray-400">
                      {apt.slotId?.scheduleId?.doctorHospitalSpecialtyId?.hospitalId?.name || apt.hospitalName || ''}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 flex items-center gap-1">
                      <Calendar size={14} /> {apt.date}
                    </div>
                    <div className="text-sm text-gray-500 flex items-center gap-1">
                      <Clock size={14} /> {apt.time}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {apt.type === 'Tư vấn từ xa (Telehealth)' ? (
                      <span className="text-sm text-blue-600">Online</span>
                    ) : (
                      <span className="text-sm text-gray-600">Tại cơ sở</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(apt.status)}`}>
                      {apt.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end gap-2">
                      {apt.status === 'Chờ xác nhận' && (
                        <>
                          <button
                            onClick={() => handleStatusChange(apt._id, 'Đã xác nhận')}
                            className="text-green-600 hover:text-green-900"
                            title="Xác nhận"
                          >
                            <CheckCircle size={18} />
                          </button>
                          <button
                            onClick={() => handleStatusChange(apt._id, 'Đã hủy')}
                            className="text-red-600 hover:text-red-900"
                            title="Hủy"
                          >
                            <XCircle size={18} />
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => {
                          setSelectedAppointment(apt);
                          setRescheduleData({ date: apt.date, time: apt.time });
                          setShowRescheduleModal(true);
                        }}
                        className="text-teal-600 hover:text-teal-900"
                        title="Đổi lịch"
                      >
                        <Edit size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {appointments.length === 0 && (
          <div className="text-center py-10 text-gray-500">
            Chưa có lịch hẹn nào
          </div>
        )}
      </div>

      {/* Reschedule Modal */}
      {showRescheduleModal && selectedAppointment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Đổi lịch hẹn</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ngày khám</label>
                <input
                  type="date"
                  value={rescheduleData.date}
                  onChange={(e) => setRescheduleData({ ...rescheduleData, date: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Giờ khám</label>
                <input
                  type="time"
                  value={rescheduleData.time}
                  onChange={(e) => setRescheduleData({ ...rescheduleData, time: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  required
                />
              </div>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowRescheduleModal(false);
                    setSelectedAppointment(null);
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Hủy
                </button>
                <button
                  onClick={handleReschedule}
                  className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700"
                >
                  Đổi lịch
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageAppointments;

