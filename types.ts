
export type DirectoryType = 'Doctors' | 'Nurses' | 'Institutions' | 'Pharmacies';
export type Role = 'Patient' | 'Doctor' | 'Nurse' | 'Institution' | 'Pharmacy';
export type Language = 'en' | 'fr' | 'ar';
export type AuthMode = 'login' | 'signup';

export interface Appointment {
    id: string;
    userId: string;
    professionalId: string;
    professionalName: string;
    date: string;
    time: string;
    status: 'Scheduled' | 'Completed' | 'Cancelled';
    type: 'In-Person' | 'Telemedicine';
}

export interface Service {
    name: string;
    price: string;
}

export interface BaseUser {
    user_id: string;
    name: string;
    role: Role;
    email: string;
    phone: string;
    location: string;
    commune?: string;
    profile_picture: string;
    bio: string;
    languages: string[];
    verified: boolean;
    accepts_insurance?: ('CNAS' | 'CASNOS' | 'Private')[];
}

export interface Patient extends BaseUser {
    role: 'Patient';
    medical_history?: string[];
    preferred_language?: string;
    past_appointments?: string[];
    national_health_id?: string;
    chifa_card_number?: string;
}

export interface Doctor extends BaseUser {
    role: 'Doctor';
    specialty: string;
    institution: string;
    experience: string;
    certifications?: string[];
    services: Service[];
    rating: number;
    reviews_count: number;
    availability?: string[];
}

export interface Nurse extends BaseUser {
    role: 'Nurse';
    specialty: string;
    institution: string;
    experience: string;
    services: Service[];
    rating: number;
    reviews_count: number;
    availability?: string[];
}

export interface Institution extends BaseUser {
    role: 'Institution';
    services: Service[];
    staff: { name: string; specialty: string }[];
    map_embed?: string;
    rating: number;
    reviews_count: number;
    images?: string[];
}

export interface Pharmacy extends BaseUser {
    role: 'Pharmacy';
    services: string[];
    opening_hours: string;
    on_duty_24h: boolean;
    rating: number;
    reviews_count: number;
}

export type User = Patient | Doctor | Nurse | Institution | Pharmacy;
