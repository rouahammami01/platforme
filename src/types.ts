export type Role = 'student' | 'teacher' | 'admin';

export type Page =
  | 'landing'
  | 'login'
  | 'student-dashboard'
  | 'student-subjects'
  | 'student-report'
  | 'student-soutenance'
  | 'student-notes'
  | 'student-notifications'
  | 'student-profile'
  | 'teacher-dashboard'
  | 'teacher-subjects'
  | 'teacher-students'
  | 'teacher-reports'
  | 'teacher-evaluations'
  | 'teacher-notifications'
  | 'admin-dashboard'
  | 'admin-students'
  | 'admin-teachers'
  | 'admin-subjects'
  | 'admin-soutenance'
  | 'admin-stats'
  | 'admin-notifications'
  | 'admin-settings';

export interface User {
  name: string;
  email: string;
  role: Role;
  avatar?: string;
  department?: string;
  year?: string;
}

export interface Subject {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  supervisor: string;
  status: 'available' | 'taken' | 'pending' | 'completed';
  type: 'PFE' | 'PFA';
  department: string;
}

export interface Student {
  id: string;
  name: string;
  email: string;
  year: string;
  subject?: string;
  supervisor?: string;
  progress: number;
  status: 'active' | 'graduated' | 'suspended';
}

export interface Teacher {
  id: string;
  name: string;
  email: string;
  department: string;
  speciality: string;
  subjectsCount: number;
  studentsCount: number;
}

export interface Notification {
  id: string;
  type: 'success' | 'warning' | 'info' | 'error';
  title: string;
  message: string;
  time: string;
  read: boolean;
}

export interface SoutenanceSession {
  id: string;
  student: string;
  subject: string;
  date: string;
  time: string;
  room: string;
  supervisor: string;
  jury: string[];
  status: 'scheduled' | 'completed' | 'cancelled';
}
