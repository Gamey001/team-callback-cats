import { PetApiData } from '../../interface/Pet';

const handle = (res: Response) => res.json();
const fail = () => ({ error: { message: 'Unable to connect to server. Please try again' } });

export const uploadPetImage = async (file: File): Promise<{ url?: string; error?: { message: string } }> => {
  const formData = new FormData();
  formData.append('petImage', file);
  return fetch('/upload/pet-image', {
    method: 'POST',
    body: formData,
    credentials: 'include',
  })
    .then(handle)
    .catch(fail);
};

export const createPet = async (pet: {
  name: string;
  breed?: string;
  needs?: string;
  photoUrl?: string;
  location?: string;
}): Promise<PetApiData> => {
  return fetch('/pets', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(pet),
    credentials: 'include',
  })
    .then(handle)
    .catch(fail);
};

export const getPets = async (): Promise<PetApiData> => {
  return fetch('/pets', { method: 'GET', credentials: 'include' }).then(handle).catch(fail);
};

export const getMatches = async (petId: string): Promise<PetApiData> => {
  return fetch(`/pets/${petId}/matches`, { method: 'GET', credentials: 'include' })
    .then(handle)
    .catch(fail);
};
