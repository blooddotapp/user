export type DonorRow = {
  id: string;
  name: string;
  bloodType: string;
  city: string;
  lastDonation: string;
};

export const MOCK_DONORS: DonorRow[] = [
  { id: '1', name: 'Priya Sharma', bloodType: 'O+', city: 'Hyderabad', lastDonation: 'Jan 2025' },
  { id: '2', name: 'Arjun Mehta', bloodType: 'A-', city: 'Bengaluru', lastDonation: 'Mar 2025' },
  { id: '3', name: 'Neha Khan', bloodType: 'B+', city: 'Mumbai', lastDonation: 'Dec 2024' },
  { id: '4', name: 'Ravi Nair', bloodType: 'AB+', city: 'Chennai', lastDonation: 'Feb 2025' },
];
