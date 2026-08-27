export interface AttendanceRecord {
  id: string;
  userId: string;
  salonId: string;
  latitude: number;
  longitude: number;
  distance: number | null;
  timestamp: string;
  status: string;
}

export interface AttendanceToday {
  checkedIn: boolean;
  status: 'CHECKED_IN' | 'NOT_YET';
  attendance: AttendanceRecord | null;
}

export interface CheckInRequest {
  latitude: number;
  longitude: number;
}

export interface CheckInResult extends AttendanceRecord {
  distance: number;
  allowedRadius: number;
  alreadyCheckedIn: boolean;
}
