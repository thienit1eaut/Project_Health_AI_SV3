// Sử dụng relative path để tận dụng Proxy trong vite.config.ts
// Proxy sẽ chuyển /api -> http://localhost:5000/api
const API_URL = "/api";

const getHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

// Hàm xử lý lỗi chung
const handleResponse = async (res: Response) => {
  if (!res.ok) {
    const text = await res.text();
    try {
      const json = JSON.parse(text);
      throw new Error(JSON.stringify(json));
    } catch (e: any) {
      if (e.message && e.message.startsWith("{")) throw e;
      throw new Error(text || `HTTP Error: ${res.status}`);
    }
  }
  return res.json();
};

export const api = {
  // --- AUTHENTICATION ---
  login: async (credentials: any) => {
    // Gọi thẳng API, nếu lỗi sẽ throw ra Component xử lý
    const res = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });
    return handleResponse(res);
  },

  register: async (data: any) => {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },

  // Hàm này dùng để gọi endpoint seed từ Admin (nếu cần),
  // nhưng logic chính giờ đã chuyển sang npm run seed ở backend.
  seedUsers: async () => {
    const res = await fetch(`${API_URL}/auth/seed`, { method: "POST" });
    return handleResponse(res);
  },

  // --- DOCTORS ---
  getDoctors: async (query?: string, spec?: string) => {
    let url = `${API_URL}/doctors?`;
    if (query) url += `q=${query}&`;
    if (spec) url += `spec=${spec}`;

    const res = await fetch(url);
    if (!res.ok) {
      console.error("Lỗi lấy danh sách bác sĩ từ Server");
      return null; // Trả về null để UI fallback sang mock nếu muốn
    }
    return res.json();
  },

  getDoctorById: async (id: string) => {
    const res = await fetch(`${API_URL}/doctors/${id}`);
    if (!res.ok) return null;
    return res.json();
  },

  seedDoctors: async () => {
    // Không làm gì hoặc gọi API seed nếu muốn kích hoạt từ UI
    await fetch(`${API_URL}/doctors/seed`, { method: "POST" });
  },

  // --- APPOINTMENTS ---
  createAppointment: async (data: any) => {
    const res = await fetch(`${API_URL}/appointments`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },

  getMyAppointments: async () => {
    const res = await fetch(`${API_URL}/appointments/my-appointments`, {
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  // --- ADMIN ---
  // Thống kê
  getAdminStats: async () => {
    const res = await fetch(`${API_URL}/admin/stats`, {
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  // Quản lý bác sĩ
  adminGetDoctors: async () => {
    const res = await fetch(`${API_URL}/admin/doctors`, {
      headers: getHeaders(),
    });
    return handleResponse(res);
  },
  adminCreateDoctor: async (data: any) => {
    const res = await fetch(`${API_URL}/admin/doctors`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },
  adminUpdateDoctor: async (id: string, data: any) => {
    const res = await fetch(`${API_URL}/admin/doctors/${id}`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },
  adminDeleteDoctor: async (id: string) => {
    const res = await fetch(`${API_URL}/admin/doctors/${id}`, {
      method: "DELETE",
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  // Quản lý cơ sở y tế
  adminGetHospitals: async () => {
    const res = await fetch(`${API_URL}/admin/hospitals`, {
      headers: getHeaders(),
    });

    return handleResponse(res);
  },
  adminCreateHospital: async (data: any) => {
    const res = await fetch(`${API_URL}/admin/hospitals`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },
  adminUpdateHospital: async (id: string, data: any) => {
    const res = await fetch(`${API_URL}/admin/hospitals/${id}`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },
  adminDeleteHospital: async (id: string) => {
    const res = await fetch(`${API_URL}/admin/hospitals/${id}`, {
      method: "DELETE",
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  // Quản lý lịch hẹn
  adminGetAppointments: async () => {
    const res = await fetch(`${API_URL}/admin/appointments`, {
      headers: getHeaders(),
    });
    return handleResponse(res);
  },
  adminUpdateAppointmentStatus: async (id: string, status: string) => {
    const res = await fetch(`${API_URL}/admin/appointments/${id}/status`, {
      method: "PATCH",
      headers: getHeaders(),
      body: JSON.stringify({ status }),
    });
    return handleResponse(res);
  },
  adminRescheduleAppointment: async (
    id: string,
    date: string,
    time: string
  ) => {
    const res = await fetch(`${API_URL}/admin/appointments/${id}/reschedule`, {
      method: "PATCH",
      headers: getHeaders(),
      body: JSON.stringify({ date, time }),
    });
    return handleResponse(res);
  },

  // Quản lý người dùng
  adminGetUsers: async (role?: string) => {
    let url = `${API_URL}/admin/users`;
    if (role) url += `?role=${role}`;
    const res = await fetch(url, { headers: getHeaders() });
    return handleResponse(res);
  },
  adminUpdateUser: async (id: string, data: any) => {
    const res = await fetch(`${API_URL}/admin/users/${id}`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },
  adminDeleteUser: async (id: string) => {
    const res = await fetch(`${API_URL}/admin/users/${id}`, {
      method: "DELETE",
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  // Quản lý nội dung
  adminGetArticles: async () => {
    const res = await fetch(`${API_URL}/admin/articles`, {
      headers: getHeaders(),
    });
    return handleResponse(res);
  },
  adminCreateArticle: async (data: any) => {
    const res = await fetch(`${API_URL}/admin/articles`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },
  adminUpdateArticle: async (id: string, data: any) => {
    const res = await fetch(`${API_URL}/admin/articles/${id}`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },
  adminDeleteArticle: async (id: string) => {
    const res = await fetch(`${API_URL}/admin/articles/${id}`, {
      method: "DELETE",
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  // Quản lý chuyên khoa bác sĩ
  adminAddDoctorSpecialty: async (doctorId: string, data: any) => {
    const res = await fetch(
      `${API_URL}/admin/doctors/${doctorId}/specialties`,
      {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(data),
      }
    );
    return handleResponse(res);
  },
  adminRemoveDoctorSpecialty: async (doctorId: string, specialty: string) => {
    const res = await fetch(
      `${API_URL}/admin/doctors/${doctorId}/specialties/${encodeURIComponent(
        specialty
      )}`,
      {
        method: "DELETE",
        headers: getHeaders(),
      }
    );
    return handleResponse(res);
  },

  // Quản lý lịch làm việc
  getSchedules: async (doctorId: string, hospitalId?: string) => {
    let url = `${API_URL}/schedules/doctor/${doctorId}`;
    if (hospitalId) url += `?hospitalId=${hospitalId}`;
    const res = await fetch(url, { headers: getHeaders() });
    return handleResponse(res);
  },
  createSchedule: async (data: any) => {
    const res = await fetch(`${API_URL}/schedules`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },
  updateSchedule: async (id: string, data: any) => {
    const res = await fetch(`${API_URL}/schedules/${id}`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },
  deleteSchedule: async (id: string) => {
    const res = await fetch(`${API_URL}/schedules/${id}`, {
      method: "DELETE",
      headers: getHeaders(),
    });
    return handleResponse(res);
  },
  addScheduleException: async (id: string, date: string, reason: string) => {
    const res = await fetch(`${API_URL}/schedules/${id}/exceptions`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ date, reason }),
    });
    return handleResponse(res);
  },
  generateSlots: async (
    scheduleId: string,
    startDate: string,
    endDate: string,
    duration: number = 30
  ) => {
    const res = await fetch(
      `${API_URL}/schedules/${scheduleId}/generate-slots`,
      {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ startDate, endDate, duration }),
      }
    );
    return handleResponse(res);
  },

  // Quản lý slot
  getSlots: async (
    doctorId?: string,
    hospitalId?: string,
    date?: string,
    status?: string
  ) => {
    let url = `${API_URL}/slots?`;
    if (doctorId) url += `doctorId=${doctorId}&`;
    if (hospitalId) url += `hospitalId=${hospitalId}&`;
    if (date) url += `date=${date}&`;
    if (status) url += `status=${status}&`;
    const res = await fetch(url, { headers: getHeaders() });
    return handleResponse(res);
  },
  lockSlot: async (id: string) => {
    const res = await fetch(`${API_URL}/slots/${id}/lock`, {
      method: "PATCH",
      headers: getHeaders(),
    });
    return handleResponse(res);
  },
  unlockSlot: async (id: string) => {
    const res = await fetch(`${API_URL}/slots/${id}/unlock`, {
      method: "PATCH",
      headers: getHeaders(),
    });
    return handleResponse(res);
  },
  deleteSlot: async (id: string) => {
    const res = await fetch(`${API_URL}/slots/${id}`, {
      method: "DELETE",
      headers: getHeaders(),
    });
    return handleResponse(res);
  },
  getAvailableSlots: async (
    doctorId?: string,
    hospitalId?: string,
    date?: string,
    appointmentType?: string
  ) => {
    let url = `${API_URL}/slots/available?`;
    if (doctorId) url += `doctorId=${doctorId}&`;
    if (hospitalId) url += `hospitalId=${hospitalId}&`;
    if (date) url += `date=${date}&`;
    if (appointmentType) url += `appointmentType=${appointmentType}&`;
    const res = await fetch(url);
    return handleResponse(res);
  },

  // Quản lý bác sĩ liên kết với cơ sở
  addHospitalDoctor: async (hospitalId: string, data: any) => {
    const res = await fetch(
      `${API_URL}/admin/hospitals/${hospitalId}/doctors`,
      {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(data),
      }
    );
    return handleResponse(res);
  },
  removeHospitalDoctor: async (hospitalId: string, doctorId: string) => {
    const res = await fetch(
      `${API_URL}/admin/hospitals/${hospitalId}/doctors/${doctorId}`,
      {
        method: "DELETE",
        headers: getHeaders(),
      }
    );
    return handleResponse(res);
  },
};
