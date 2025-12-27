import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { Users, Calendar, Activity, DollarSign, Loader2 } from 'lucide-react';
import { api } from '../services/api';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

const Admin: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await api.getAdminStats();
        setStats(data);
      } catch (err) {
        console.error('Error fetching stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin text-teal-600" size={32} />
      </div>
    );
  }

  const chartData = [
    { name: 'Tổng lịch hẹn', value: stats?.totalAppointments || 0 },
    { name: 'Chờ xác nhận', value: stats?.pendingAppointments || 0 },
    { name: 'Đã xác nhận', value: stats?.confirmedAppointments || 0 },
    { name: 'Đã khám', value: stats?.completedAppointments || 0 },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Tổng quan hệ thống</h1>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-gray-500 text-sm">Tổng lịch hẹn</p>
            <h3 className="text-2xl font-bold text-gray-900">{stats?.totalAppointments || 0}</h3>
            <p className="text-xs text-gray-400 mt-1">Tuần này: {stats?.weeklyAppointments || 0}</p>
          </div>
          <div className="bg-blue-100 p-3 rounded-full text-blue-600"><Calendar size={24} /></div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-gray-500 text-sm">Bệnh nhân mới</p>
            <h3 className="text-2xl font-bold text-gray-900">{stats?.newPatients || 0}</h3>
            <p className="text-xs text-gray-400 mt-1">Tháng này</p>
          </div>
          <div className="bg-teal-100 p-3 rounded-full text-teal-600"><Users size={24} /></div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-gray-500 text-sm">Doanh thu tháng</p>
            <h3 className="text-2xl font-bold text-gray-900">{((stats?.monthlyRevenue || 0) / 1000000).toFixed(1)}tr</h3>
            <p className="text-xs text-gray-400 mt-1">VNĐ</p>
          </div>
          <div className="bg-yellow-100 p-3 rounded-full text-yellow-600"><DollarSign size={24} /></div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-gray-500 text-sm">Bác sĩ hoạt động</p>
            <h3 className="text-2xl font-bold text-gray-900">{stats?.activeDoctors || 0}/{stats?.totalDoctors || 0}</h3>
            <p className="text-xs text-gray-400 mt-1">{stats?.totalDoctors ? Math.round((stats.activeDoctors / stats.totalDoctors) * 100) : 0}%</p>
          </div>
          <div className="bg-green-100 p-3 rounded-full text-green-600"><Activity size={24} /></div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-700 mb-4">Phân bổ trạng thái lịch hẹn</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-700 mb-4">Thống kê chi tiết</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
              <span className="text-gray-600">Chờ xác nhận</span>
              <span className="font-bold text-yellow-600">{stats?.pendingAppointments || 0}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
              <span className="text-gray-600">Đã xác nhận</span>
              <span className="font-bold text-blue-600">{stats?.confirmedAppointments || 0}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
              <span className="text-gray-600">Đã khám</span>
              <span className="font-bold text-green-600">{stats?.completedAppointments || 0}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
              <span className="text-gray-600">Tổng bác sĩ</span>
              <span className="font-bold text-teal-600">{stats?.totalDoctors || 0}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
              <span className="text-gray-600">Bệnh nhân mới (tháng)</span>
              <span className="font-bold text-purple-600">{stats?.newPatients || 0}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Admin;