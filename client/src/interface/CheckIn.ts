export interface AiReport {
  mood?: string;
  activities?: string[];
  wellbeing?: string;
  summary?: string;
}

export interface CheckIn {
  _id: string;
  petId: string;
  sitterId: string;
  requestId?: string;
  notes: string;
  photoUrls: string[];
  aiReport: AiReport | null;
  createdAt?: string;
}

export interface CheckInApiData {
  checkIn?: CheckIn;
  checkIns?: CheckIn[];
  error?: { message: string };
}
