export interface PetAnalysis {
  breed?: string;
  characteristics?: string[];
  energyLevel?: 'low' | 'moderate' | 'high' | string;
  careRequirements?: string[];
  grooming?: string;
  diet?: string;
  recommendedSitterTraits?: string[];
  summary?: string;
}

export interface Pet {
  _id: string;
  ownerId: string;
  name: string;
  breed: string;
  needs: string;
  photoUrl: string;
  location: string;
  analysis: PetAnalysis | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface Sitter {
  _id: string;
  username: string;
  firstName?: string;
  lastName?: string;
  location?: string;
  description?: string;
  profilePic?: string;
  available?: boolean;
}

export interface SitterMatch {
  sitterId: string;
  score: number;
  reason: string;
  sitter: Sitter;
}

export interface PetApiData {
  pet?: Pet;
  pets?: Pet[];
  matches?: SitterMatch[];
  error?: { message: string };
}
