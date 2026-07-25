export interface Student {
  id: number;
  firstName: string;
  lastName: string;
  className: string;
  gender: string;
  studentType: string;
  schoolId: number;
  userId: number;
}

export interface Parent {
  id: number;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  userId: number;
}

export interface Teacher {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  className: string;
  schoolId: number;
}

export interface AttendanceEvent {
  id: number;
  studentId: number;
  studentName?: string;
  className?: string;
  scanType: 'ARRIVAL' | 'DEPARTURE';
  status: 'ARRIVED' | 'LATE' | 'DEPARTED' | 'ABSENT';
  late: boolean;
  scannedAt: string;
  gate?: string;
}

export interface Exeat {
  id: number;
  studentId: number;
  studentName?: string;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'DENIED' | 'RETURNED';
  startDate: string;
  endDate: string;
  createdAt: string;
}

export interface Notification {
  id: number;
  parentId: number;
  message: string;
  isRead: boolean;
  sentAt: string;
}

export type UserRole = 'admin' | 'teacher' | 'student' | 'parent' | 'gate_attendant';
