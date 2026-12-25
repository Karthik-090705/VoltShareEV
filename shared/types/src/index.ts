export type UserRole = 'BORROWER' | 'CHARGER_GIVER' | 'SUPER_ADMIN';

export type BookingStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'CONFIRMED'
  | 'COMPLETED'
  | 'REJECTED'
  | 'CANCELLED'
  | 'EXPIRED';

export type PaymentStatus = 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED';

export type ConnectorType =
  | 'J1772'
  | 'CCS2'
  | 'TYPE2'
  | 'TESLA_NACS'
  | 'CHADEMO'
  | 'WALL_OUTLET';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  activeRole?: UserRole;
  roles?: UserRole[];
  phoneNumber?: string;
  avatarUrl?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Vehicle {
  id: string;
  userId: string;
  make: string;
  model: string;
  year: number;
  batteryCapacityKwh: number;
  connectorType: ConnectorType;
  licensePlate: string;
  createdAt: string;
}

export interface ChargerAddress {
  street?: string; // Hidden for private charger until booking ACCEPTED
  city: string;
  state: string;
  postalCode: string;
  country: string;
  neighborhood?: string;
}

export interface ChargerAvailability {
  days: ('Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun')[];
  startTime: string; // "08:00"
  endTime: string;   // "22:00"
}

export interface Charger {
  id: string;
  name: string;
  description: string;
  hostId: string;
  hostName: string;
  hostAvatar?: string;
  hostRating?: number;
  hostResponseTime?: string;
  photos: string[];
  address: ChargerAddress;
  location: {
    type: 'Point';
    coordinates: [number, number]; // [longitude, latitude]
  };
  isPrivate: boolean; // If true, exact street hidden until booking is ACCEPTED
  connectorTypes: ConnectorType[];
  powerKw: number;
  pricePerKwh: number;
  parkingType?: 'Driveway' | 'Garage' | 'Dedicated Stall' | 'Curbside' | 'Parking Lot';
  amenities: string[];
  operatingInstructions?: string;
  availabilitySchedule: ChargerAvailability;
  isApproved: boolean;
  isActive: boolean;
  rating: number;
  reviewCount: number;
  distanceMiles?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Booking {
  id: string;
  bookingCode: string;
  borrowerId: string;
  borrowerName: string;
  borrowerEmail: string;
  borrowerPhone?: string;
  hostId: string;
  hostName: string;
  chargerId: string;
  chargerName: string;
  chargerPhoto?: string;
  chargerPowerKw?: number;
  chargerConnector?: ConnectorType;
  // Revealed only if confirmed/accepted or public
  chargerAddress?: ChargerAddress;
  exactLocationRevealed: boolean;
  vehicleId?: string;
  vehicleDetails?: {
    make: string;
    model: string;
    licensePlate: string;
  };
  bookingDate: string; // YYYY-MM-DD
  startTime: string;   // HH:mm
  endTime: string;     // HH:mm
  durationHours: number;
  estimatedKwh: number;
  pricePerKwh: number;
  subtotal: number;
  platformCommission: number;
  hostEarnings: number;
  grossAmount: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  paymentMethod?: string;
  transactionId?: string;
  rejectionReason?: string;
  cancellationReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  transactionId: string;
  bookingId: string;
  payerId: string;
  payerName: string;
  payeeId: string;
  payeeName: string;
  chargerId: string;
  chargerName: string;
  grossAmount: number;
  platformCommission: number;
  hostEarnings: number;
  paymentMethod: string;
  gateway: 'RAZORPAY' | 'MOCK_TEST' | 'STRIPE';
  gatewayOrderId?: string;
  gatewayPaymentId?: string;
  status: PaymentStatus;
  createdAt: string;
}

export interface Review {
  id: string;
  bookingId: string;
  chargerId: string;
  reviewerId: string;
  reviewerName: string;
  reviewerAvatar?: string;
  rating: number; // 1-5
  comment: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type:
    | 'BOOKING_REQUEST'
    | 'BOOKING_ACCEPTED'
    | 'BOOKING_REJECTED'
    | 'BOOKING_CONFIRMED'
    | 'BOOKING_COMPLETED'
    | 'PAYMENT_RECEIVED'
    | 'CHARGER_APPROVED'
    | 'SYSTEM';
  read: boolean;
  data?: Record<string, any>;
  createdAt: string;
}

export interface Payout {
  id: string;
  hostId: string;
  hostName: string;
  amount: number;
  status: 'PENDING' | 'PROCESSED' | 'FAILED';
  requestedAt: string;
  processedAt?: string;
  reference?: string;
}

export interface AdminSettings {
  platformCommissionRate: number; // e.g. 15 for 15%
  minimumPayoutAmount: number;
  allowInstantBooking: boolean;
  autoApproveChargers: boolean;
  updatedAt: string;
}

export interface HostDashboardStats {
  totalEarnings: number;
  monthlyEarnings: number;
  dailyEarnings: number;
  weeklyEarnings: number;
  platformCommissionPaid: number;
  netEarnings: number;
  totalBookings: number;
  pendingRequestsCount: number;
  completedSessions: number;
  activeChargersCount: number;
  averageRating: number;
  recentActivity: {
    id: string;
    description: string;
    amount?: number;
    timestamp: string;
    type: 'booking' | 'payout' | 'review';
  }[];
}

export interface AdminDashboardOverview {
  grossTransactionValue: number;
  platformEarnings: number;
  ownerEarnings: number;
  totalUsers: number;
  totalBorrowers: number;
  totalHosts: number;
  totalChargers: number;
  activeChargers: number;
  pendingChargersCount: number;
  totalBookings: number;
  completedSessions: number;
  pendingBookings: number;
  activeBookings: number;
}

export interface AdminAnalyticsData {
  monthlyRevenue: { month: string; gross: number; platform: number; hosts: number }[];
  weeklySales: { day: string; sales: number; bookings: number }[];
  dailyTransactions: { date: string; count: number; volume: number }[];
  bookingGrowth: { month: string; bookings: number }[];
  userRegistrationGrowth: { month: string; borrowers: number; hosts: number }[];
  chargerStationGrowth: { month: string; stations: number }[];
  revenueByLocation: { city: string; revenue: number; chargers: number }[];
  topPerformingStations: {
    id: string;
    name: string;
    hostName: string;
    bookingsCount: number;
    revenue: number;
    rating: number;
  }[];
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface NearbyChargersQuery {
  latitude: number;
  longitude: number;
  radiusMiles?: number;
  connectorType?: ConnectorType;
  minPowerKw?: number;
  maxPricePerKwh?: number;
  isPrivate?: boolean;
  availableNow?: boolean;
  search?: string;
}
