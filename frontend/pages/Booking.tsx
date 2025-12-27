import React, { useState, useEffect } from "react";
import { useLocation, Link } from "react-router-dom";
import { Doctor, AppointmentType } from "../types";
import {
  Calendar,
  Clock,
  MapPin,
  CheckCircle,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { api } from "../services/api";

interface BookingState {
  doctor: Doctor;
  date: string;
  time: string;
}

const Booking: React.FC = () => {
  const location = useLocation();
  const state = location.state as BookingState;
  const [step, setStep] = useState(1);
  const [appointmentType, setAppointmentType] = useState<AppointmentType>(
    AppointmentType.OFFLINE
  );
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    gender: "Nam",
    reason: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Tự động điền thông tin user
  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      const user = JSON.parse(userStr);
      setFormData((prev) => ({
        ...prev,
        name: user.name || "",
        phone: user.phone || "",
        email: user.email || "",
        gender: user.gender || "Nam",
      }));
    }
  }, []);

  if (!state || !state.doctor) {
    return (
      <div className="p-10 text-center">
        <p>
          Thông tin đặt lịch không hợp lệ.{" "}
          <Link to="/" className="text-teal-600">
            Quay lại trang chủ
          </Link>
        </p>
      </div>
    );
  }

  const { doctor, date, time } = state;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // Đảm bảo có _id (ObjectId) từ MongoDB - doctor phải đến từ API
      // const doctorId = (doctor as any)._id;
      const doctorId = doctor._id || doctor.id; // Ưu tiên lấy _id từ MongoDB

      if (!doctorId) {
        throw new Error(
          "Thông tin bác sĩ không hợp lệ. Vui lòng chọn lại bác sĩ từ danh sách trên trang chủ."
        );
      }

      await api.createAppointment({
        doctorId: doctorId,
        doctorName: doctor.name,
        patientName: formData.name,
        phone: formData.phone,
        email: formData.email,
        gender: formData.gender,
        date: date,
        time: time,
        type: appointmentType,
        reason: formData.reason,
      });
      setStep(2);
    } catch (err: any) {
      const msg = err.message
        ? err.message.startsWith("{")
          ? JSON.parse(err.message).message
          : err.message
        : "Đặt lịch thất bại. Vui lòng thử lại.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  if (step === 2) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-lg shadow-xl p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="text-green-600 w-10 h-10" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Đặt lịch thành công!
          </h2>
          <p className="text-gray-600 mb-8">
            Cảm ơn bạn đã đặt lịch khám với <strong>{doctor.name}</strong>.
          </p>

          <div className="bg-gray-50 rounded p-4 text-left mb-8 text-sm text-gray-700 space-y-2">
            <div className="flex justify-between">
              <span>Thời gian:</span>{" "}
              <span className="font-bold">
                {time}, {date}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Hình thức:</span>{" "}
              <span className="font-bold">{appointmentType}</span>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <Link
              to="/dashboard"
              className="w-full bg-teal-600 text-white py-2 rounded-md font-medium hover:bg-teal-700"
            >
              Quản lý lịch hẹn
            </Link>
            <Link to="/" className="w-full text-gray-500 hover:text-gray-900">
              Về trang chủ
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-8">
          Xác nhận & Đặt lịch
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Info Card */}
          <div className="md:col-span-1">
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <h3 className="font-bold text-lg mb-4 text-gray-800">
                Thông tin lịch khám
              </h3>
              <div className="flex items-center gap-3 mb-4">
                <img
                  src={doctor.avatar}
                  alt="Avatar"
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                  <div className="font-bold text-sm">{doctor.name}</div>
                  <div className="text-xs text-gray-500">
                    {doctor.specialty}
                  </div>
                </div>
              </div>

              <div className="space-y-3 text-sm border-t pt-4">
                <div className="flex items-center gap-2 text-gray-700">
                  <Calendar size={16} className="text-teal-600" /> {date}
                </div>
                <div className="flex items-center gap-2 text-gray-700">
                  <Clock size={16} className="text-teal-600" /> {time}
                </div>
                <div className="flex items-center gap-2 text-gray-700">
                  <MapPin size={16} className="text-teal-600" />{" "}
                  {doctor.hospital}
                </div>
              </div>

              <div className="mt-6 bg-teal-50 p-3 rounded text-center">
                <div className="text-xs text-teal-800 uppercase font-semibold">
                  Phí khám
                </div>
                <div className="text-xl font-bold text-teal-700">
                  {doctor.price
                    ? `${doctor.price.toLocaleString("vi-VN")}đ`
                    : "Liên hệ"}
                </div>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="md:col-span-2">
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <form onSubmit={handleSubmit}>
                <h3 className="font-bold text-lg mb-4 text-gray-800">
                  Thông tin bệnh nhân
                </h3>

                {error && (
                  <div className="mb-4 text-red-600 text-sm bg-red-50 p-2 rounded">
                    {error}
                  </div>
                )}

                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Hình thức khám
                  </label>
                  <div className="flex gap-4">
                    <label
                      className={`flex-1 border rounded-md p-3 cursor-pointer flex items-center justify-center gap-2 ${
                        appointmentType === AppointmentType.OFFLINE
                          ? "border-teal-500 bg-teal-50 text-teal-700"
                          : "border-gray-300"
                      }`}
                    >
                      <input
                        type="radio"
                        name="type"
                        className="hidden"
                        checked={appointmentType === AppointmentType.OFFLINE}
                        onChange={() =>
                          setAppointmentType(AppointmentType.OFFLINE)
                        }
                      />
                      <MapPin size={16} /> Khám tại cơ sở
                    </label>
                    {doctor.isOnlineAvailable && (
                      <label
                        className={`flex-1 border rounded-md p-3 cursor-pointer flex items-center justify-center gap-2 ${
                          appointmentType === AppointmentType.ONLINE
                            ? "border-teal-500 bg-teal-50 text-teal-700"
                            : "border-gray-300"
                        }`}
                      >
                        <input
                          type="radio"
                          name="type"
                          className="hidden"
                          checked={appointmentType === AppointmentType.ONLINE}
                          onChange={() =>
                            setAppointmentType(AppointmentType.ONLINE)
                          }
                        />
                        <Clock size={16} /> Khám Online
                      </label>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Họ và tên
                    </label>
                    <input
                      required
                      type="text"
                      className="w-full border border-gray-300 rounded-md p-2 text-sm focus:ring-teal-500 focus:border-teal-500"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      placeholder="Nguyễn Văn A"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Giới tính
                    </label>
                    <select
                      className="w-full border border-gray-300 rounded-md p-2 text-sm focus:ring-teal-500 focus:border-teal-500"
                      value={formData.gender}
                      onChange={(e) =>
                        setFormData({ ...formData, gender: e.target.value })
                      }
                    >
                      <option>Nam</option>
                      <option>Nữ</option>
                      <option>Khác</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Số điện thoại
                    </label>
                    <input
                      required
                      type="tel"
                      className="w-full border border-gray-300 rounded-md p-2 text-sm focus:ring-teal-500 focus:border-teal-500"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                      placeholder="0912xxx..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email (để nhận lịch)
                    </label>
                    <input
                      required
                      type="email"
                      className="w-full border border-gray-300 rounded-md p-2 text-sm focus:ring-teal-500 focus:border-teal-500"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      placeholder="email@example.com"
                    />
                  </div>
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Lý do khám / Triệu chứng
                  </label>
                  <textarea
                    className="w-full border border-gray-300 rounded-md p-2 text-sm focus:ring-teal-500 focus:border-teal-500"
                    rows={3}
                    value={formData.reason}
                    onChange={(e) =>
                      setFormData({ ...formData, reason: e.target.value })
                    }
                    placeholder="Mô tả sơ qua tình trạng của bạn..."
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 px-4 rounded-md transition-colors flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    <>
                      Xác nhận đặt lịch <ArrowRight size={18} />
                    </>
                  )}
                </button>
                <p className="text-xs text-gray-500 mt-4 text-center">
                  Bằng cách đặt lịch, bạn đồng ý với Điều khoản sử dụng của
                  HealthyAI.
                </p>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Booking;
