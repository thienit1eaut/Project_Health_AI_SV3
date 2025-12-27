
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Calendar, Stethoscope, Loader2 } from 'lucide-react';
import { api } from '../../services/api';

const DoctorDetailManagement: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'info' | 'specialties' | 'schedule'>('info');
  const [loading, setLoading] = useState(true);
  const [doctor, setDoctor] = useState<any>(null);
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [schedules, setSchedules] = useState<any[]>([]);
  
  const [formData, setFormData] = useState({
    name: '',
    avatar: '',
    gender: 'Nam',
    title: '',
    experience: 0,
    introduction: '',
    languages: [] as string[],
    status: 'active',
    primarySpecialty: '',
    secondarySpecialties: [] as string[],
    email: '',
    phone: '',
    doctorType: 'primary',
    isOnlineAvailable: false,
    isPublic: true
  });

  const [newSpecialty, setNewSpecialty] = useState({
    specialty: '',
    description: '',
    services: [] as string[]
  });

  const [newSchedule, setNewSchedule] = useState({
    hospitalId: '',
    dayOfWeek: 1,
    startTime: '08:00',
    endTime: '12:00',
    appointmentType: 'both',
    price: 0
  });

  useEffect(() => {
    if (id) {
      fetchDoctor();
      fetchHospitals();
    }
  }, [id]);

  const fetchDoctor = async () => {
    try {
      const data = await api.adminGetDoctors();
      const found = data.find((d: any) => d._id === id);
      if (found) {
        setDoctor(found);
        setFormData({
          name: found.name || '',
          avatar: found.avatar || '',
          gender: found.gender || 'Nam',
          title: found.title || '',
          experience: found.experience || 0,
          introduction: found.introduction || '',
          languages: found.languages || [],
          status: found.status || 'active',
          primarySpecialty: found.primarySpecialty || found.specialty || '',
          secondarySpecialties: found.secondarySpecialties || [],
          email: found.email || '',
          phone: found.phone || '',
          doctorType: found.doctorType || 'primary',
          isOnlineAvailable: found.isOnlineAvailable || false,
          isPublic: found.isPublic !== false
        });
        if (id) {
          const scheds = await api.getSchedules(id);
          setSchedules(scheds || []);
        }
      }
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchHospitals = async () => {
    try {
      const data = await api.adminGetHospitals();
      setHospitals(data || []);
    } catch (err) {
      console.error('Error:', err);
    }
  };

  const handleSave = async () => {
    try {
      if (id) {
        await api.adminUpdateDoctor(id, formData);
        alert('Đã cập nhật thành công');
        fetchDoctor();
      }
    } catch (err: any) {
      alert(err.message || 'Có lỗi xảy ra');
    }
  };

  const handleAddSpecialty = async () => {
    if (!newSpecialty.specialty || !id) return;
    try {
      await api.adminAddDoctorSpecialty(id, newSpecialty);
      setNewSpecialty({ specialty: '', description: '', services: [] });
      fetchDoctor();
    } catch (err: any) {
      alert(err.message || 'Có lỗi xảy ra');
    }
  };

  const handleRemoveSpecialty = async (specialty: string) => {
    if (!id) return;
    try {
      await api.adminRemoveDoctorSpecialty(id, specialty);
      fetchDoctor();
    } catch (err: any) {
      alert(err.message || 'Có lỗi xảy ra');
    }
  };

  const handleCreateSchedule = async () => {
    if (!id) return;
    try {
      await api.createSchedule({
        ...newSchedule,
        doctorId: id,
        hospitalId: newSchedule.hospitalId || null
      });
      setNewSchedule({
        hospitalId: '',
        dayOfWeek: 1,
        startTime: '08:00',
        endTime: '12:00',
        appointmentType: 'both',
        price: 0
      });
      fetchDoctor();
    } catch (err: any) {
      alert(err.message || 'Có lỗi xảy ra');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin text-teal-600" size={32} />
      </div>
    );
  }

  if (!doctor) {
    return <div>Không tìm thấy bác sĩ</div>;
  }

  const daysOfWeek = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => navigate('/admin/doctors')} className="text-gray-600 hover:text-gray-900">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-2xl font-bold text-gray-900">Quản lý Bác sĩ: {doctor.name}</h1>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100">
        {/* Tabs */}
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('info')}
            className={`px-6 py-4 font-medium ${activeTab === 'info' ? 'border-b-2 border-teal-600 text-teal-600' : 'text-gray-500'}`}
          >
            Thông tin cơ bản
          </button>
          <button
            onClick={() => setActiveTab('specialties')}
            className={`px-6 py-4 font-medium ${activeTab === 'specialties' ? 'border-b-2 border-teal-600 text-teal-600' : 'text-gray-500'}`}
          >
            <Stethoscope className="inline mr-2" size={18} /> Chuyên khoa
          </button>
          <button
            onClick={() => setActiveTab('schedule')}
            className={`px-6 py-4 font-medium ${activeTab === 'schedule' ? 'border-b-2 border-teal-600 text-teal-600' : 'text-gray-500'}`}
          >
            <Calendar className="inline mr-2" size={18} /> Lịch làm việc
          </button>
        </div>

        <div className="p-6">
          {/* Tab: Thông tin cơ bản */}
          {activeTab === 'info' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Họ và tên *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Học vị / Chức danh</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="BS, TS, PGS..."
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Giới tính</label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  >
                    <option>Nam</option>
                    <option>Nữ</option>
                    <option>Khác</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Số năm kinh nghiệm</label>
                  <input
                    type="number"
                    value={formData.experience}
                    onChange={(e) => setFormData({ ...formData, experience: parseInt(e.target.value) || 0 })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Số điện thoại</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Chuyên khoa chính *</label>
                  <input
                    type="text"
                    value={formData.primarySpecialty}
                    onChange={(e) => setFormData({ ...formData, primarySpecialty: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  >
                    <option value="active">Hoạt động</option>
                    <option value="inactive">Tạm ngưng</option>
                    <option value="suspended">Đình chỉ</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ảnh đại diện URL</label>
                  <input
                    type="url"
                    value={formData.avatar}
                    onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Loại bác sĩ</label>
                  <select
                    value={formData.doctorType}
                    onChange={(e) => setFormData({ ...formData, doctorType: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  >
                    <option value="primary">Bác sĩ chính</option>
                    <option value="collaborator">Bác sĩ cộng tác</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả / Giới thiệu</label>
                <textarea
                  value={formData.introduction}
                  onChange={(e) => setFormData({ ...formData, introduction: e.target.value })}
                  rows={4}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>
              <div className="flex gap-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.isOnlineAvailable}
                    onChange={(e) => setFormData({ ...formData, isOnlineAvailable: e.target.checked })}
                    className="mr-2"
                  />
                  Hỗ trợ khám từ xa
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.isPublic}
                    onChange={(e) => setFormData({ ...formData, isPublic: e.target.checked })}
                    className="mr-2"
                  />
                  Hiển thị công khai
                </label>
              </div>
              <button
                onClick={handleSave}
                className="bg-teal-600 text-white px-6 py-2 rounded-lg flex items-center gap-2 hover:bg-teal-700"
              >
                <Save size={18} /> Lưu thay đổi
              </button>
            </div>
          )}

          {/* Tab: Chuyên khoa */}
          {activeTab === 'specialties' && (
            <div className="space-y-6">
              <div className="border border-gray-200 rounded-lg p-4">
                <h3 className="font-bold mb-4">Thêm chuyên khoa</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tên chuyên khoa *</label>
                    <input
                      type="text"
                      value={newSpecialty.specialty}
                      onChange={(e) => setNewSpecialty({ ...newSpecialty, specialty: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả</label>
                    <textarea
                      value={newSpecialty.description}
                      onChange={(e) => setNewSpecialty({ ...newSpecialty, description: e.target.value })}
                      rows={2}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                    />
                  </div>
                  <button
                    onClick={handleAddSpecialty}
                    className="bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700"
                  >
                    Thêm chuyên khoa
                  </button>
                </div>
              </div>

              <div>
                <h3 className="font-bold mb-4">Danh sách chuyên khoa</h3>
                <div className="space-y-2">
                  {doctor.specialties && doctor.specialties.length > 0 ? (
                    doctor.specialties.map((spec: any, idx: number) => (
                      <div key={idx} className="border border-gray-200 rounded-lg p-4 flex justify-between items-start">
                        <div>
                          <div className="font-medium">{spec.specialty}</div>
                          {spec.description && <div className="text-sm text-gray-600 mt-1">{spec.description}</div>}
                          {spec.services && spec.services.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1">
                              {spec.services.map((s: string, i: number) => (
                                <span key={i} className="text-xs bg-gray-100 px-2 py-1 rounded">{s}</span>
                              ))}
                            </div>
                          )}
                        </div>
                        <button
                          onClick={() => handleRemoveSpecialty(spec.specialty)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Xóa
                        </button>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500">Chưa có chuyên khoa nào</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Tab: Lịch làm việc */}
          {activeTab === 'schedule' && (
            <div className="space-y-6">
              <div className="border border-gray-200 rounded-lg p-4">
                <h3 className="font-bold mb-4">Thêm lịch làm việc</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Cơ sở y tế (để trống = lịch chung)</label>
                    <select
                      value={newSchedule.hospitalId}
                      onChange={(e) => setNewSchedule({ ...newSchedule, hospitalId: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                    >
                      <option value="">Lịch chung</option>
                      {hospitals.map((h) => (
                        <option key={h._id} value={h._id}>{h.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Ngày trong tuần</label>
                    <select
                      value={newSchedule.dayOfWeek}
                      onChange={(e) => setNewSchedule({ ...newSchedule, dayOfWeek: parseInt(e.target.value) })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                    >
                      {daysOfWeek.map((day, idx) => (
                        <option key={idx} value={idx}>{day}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Giờ bắt đầu</label>
                    <input
                      type="time"
                      value={newSchedule.startTime}
                      onChange={(e) => setNewSchedule({ ...newSchedule, startTime: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Giờ kết thúc</label>
                    <input
                      type="time"
                      value={newSchedule.endTime}
                      onChange={(e) => setNewSchedule({ ...newSchedule, endTime: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Loại khám</label>
                    <select
                      value={newSchedule.appointmentType}
                      onChange={(e) => setNewSchedule({ ...newSchedule, appointmentType: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                    >
                      <option value="both">Cả hai</option>
                      <option value="offline">Tại cơ sở</option>
                      <option value="online">Online</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Giá khám (VNĐ)</label>
                    <input
                      type="number"
                      value={newSchedule.price}
                      onChange={(e) => setNewSchedule({ ...newSchedule, price: parseInt(e.target.value) || 0 })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                    />
                  </div>
                </div>
                <button
                  onClick={handleCreateSchedule}
                  className="mt-4 bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700"
                >
                  Thêm lịch
                </button>
              </div>

              <div>
                <h3 className="font-bold mb-4">Danh sách lịch làm việc</h3>
                <div className="space-y-2">
                  {schedules.length > 0 ? (
                    schedules.map((schedule) => (
                      <div key={schedule._id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="font-medium">{daysOfWeek[schedule.dayOfWeek]}</div>
                            <div className="text-sm text-gray-600">
                              {schedule.startTime} - {schedule.endTime}
                            </div>
                            {schedule.hospitalId && (
                              <div className="text-sm text-gray-500">Tại: {schedule.hospitalId.name}</div>
                            )}
                            <div className="text-sm text-gray-500">
                              Loại: {schedule.appointmentType === 'both' ? 'Cả hai' : schedule.appointmentType === 'offline' ? 'Tại cơ sở' : 'Online'}
                            </div>
                            {schedule.price && (
                              <div className="text-sm text-gray-500">Giá: {schedule.price.toLocaleString('vi-VN')}đ</div>
                            )}
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={async () => {
                                if (confirm('Bạn có chắc muốn xóa lịch này?')) {
                                  try {
                                    await api.deleteSchedule(schedule._id);
                                    fetchDoctor();
                                  } catch (err: any) {
                                    alert(err.message);
                                  }
                                }
                              }}
                              className="text-red-600 hover:text-red-900 text-sm"
                            >
                              Xóa
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500">Chưa có lịch làm việc nào</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DoctorDetailManagement;

