import { CheckInApiData } from '../../interface/CheckIn';

const handle = (res: Response) => res.json();
const fail = () => ({ error: { message: 'Unable to connect to server. Please try again' } });

export const uploadCheckinImages = async (
  files: File[],
): Promise<{ urls?: string[]; error?: { message: string } }> => {
  const formData = new FormData();
  files.slice(0, 4).forEach((f) => formData.append('checkinImages', f));
  return fetch('/upload/checkin-images', {
    method: 'POST',
    body: formData,
    credentials: 'include',
  })
    .then(handle)
    .catch(fail);
};

export const createCheckIn = async (data: {
  petId: string;
  notes?: string;
  photoUrls?: string[];
  requestId?: string;
}): Promise<CheckInApiData> => {
  return fetch('/checkins', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    credentials: 'include',
  })
    .then(handle)
    .catch(fail);
};

export const getCheckIns = async (petId: string): Promise<CheckInApiData> => {
  return fetch(`/checkins?petId=${petId}`, { method: 'GET', credentials: 'include' })
    .then(handle)
    .catch(fail);
};
