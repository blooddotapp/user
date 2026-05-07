/** Backend GET /health payload */
export type HealthCheckResponse = {
  status?: string;
};

export type AuthUser = {
  id: string;
  bloodDotId: string;
  name: string;
  email: string;
  bloodGroup: string;
  dateOfBirth: string;
  gender: 'Male' | 'Female' | 'Other';
  phoneNumber: string;
  isAvailableDonor: boolean;
  hadTattooInPast12Months?: boolean;
  hasTestedPositiveForHiv?: boolean;
  addressLine: string;
  pincode: string;
  profileImageUrl?: string;
  lastBloodDonationDate?: string;
  donatedHistory?: Array<{
    seekerName: string;
    units: string;
    date: string;
    location: string;
    status: string;
  }>;
  receivedHistory?: Array<{
    donorName: string;
    units: string;
    date: string;
    location: string;
    status: string;
  }>;
};

export type AuthResponse = {
  user: AuthUser;
  accessToken: string;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type RegisterPayload = {
  name: string;
  email: string;
  password: string;
  bloodGroup: string;
  dateOfBirth: string;
  gender: 'Male' | 'Female' | 'Other';
  phoneNumber: string;
  isAvailableDonor: boolean;
  addressLine: string;
  pincode: string;
};

export type BannerItem = {
  _id: string;
  imageUrl: string;
  title?: string;
  isActive: boolean;
  sortOrder: number;
};

export type UpdateProfilePayload = {
  dateOfBirth?: string;
  gender?: 'Male' | 'Female' | 'Other';
  addressLine?: string;
  pincode?: string;
  isAvailableDonor?: boolean;
  hadTattooInPast12Months?: boolean;
  hasTestedPositiveForHiv?: boolean;
  lastBloodDonationDate?: string;
  profileImageUrl?: string;
};
