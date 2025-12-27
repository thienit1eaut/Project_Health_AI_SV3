export enum AppointmentType {
  OFFLINE = 'Tại cơ sở',
  ONLINE = 'Tư vấn từ xa (Telehealth)'
}

export enum AppointmentStatus {
  PENDING = 'Chờ xác nhận',
  CONFIRMED = 'Đã xác nhận',
  COMPLETED = 'Đã khám',
  CANCELLED = 'Đã hủy',
  MISSED = 'Bị lỡ'
}

export interface Doctor {
  id: string;
  _id?: string;
  name: string;
  specialty?: string; // Legacy field
  primarySpecialty?: string; // New architecture
  hospital?: string; // Legacy field
  experience: number; // years
  rating?: number;
  reviewCount?: number;
  avatar: string;
  price?: number; // May not exist in new architecture
  introduction?: string;
  services?: string[];
  isOnlineAvailable?: boolean;
  location?: string;
}

export interface Appointment {
  id: string;
  doctorId: string;
  doctorName: string;
  patientName: string;
  date: string;
  time: string;
  type: AppointmentType;
  status: AppointmentStatus;
  reason: string;
}

export interface Article {
  id: string;
  title: string;
  summary: string;
  image: string;
  category: string;
  author: string;
  date: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'patient' | 'doctor' | 'admin';
}