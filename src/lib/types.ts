import type { Timestamp } from 'firebase/firestore';

export type ProjectStatus = 'planning' | 'in_progress' | 'completed' | 'archived';
export type InitiativeStatus = 'active' | 'upcoming' | 'completed';
export type NewsStatus = 'draft' | 'published';
export type EventStatus = 'upcoming' | 'past' | 'draft';
export type ApplicationStatus = 'new' | 'under_review' | 'accepted' | 'archived';
export type MessageStatus = 'unread' | 'read' | 'resolved';
export type MediaCategory =
  | 'hero'
  | 'projects'
  | 'initiatives'
  | 'team'
  | 'news'
  | 'events'
  | 'general';
export type MediaType = 'image' | 'video';
export type CustomSectionPage = 'home' | 'about' | 'impact';

export interface SiteContentHome {
  id: 'home';
  headline: string;
  subheadline: string;
  intro: string;
  missionTitle: string;
  missionText: string;
  visionTitle: string;
  visionText: string;
  heroImageUrl: string;
  coreValues: string[];
  focusAreas: string[];
  partners: string[];
  christmasBannerEnabled?: boolean;
  published: boolean;
  updatedAt?: Timestamp;
  updatedBy?: string;
}

export interface SiteContentAbout {
  id: 'about';
  title: string;
  subtitle: string;
  overview: string;
  story: string;
  imageUrl: string;
  principles: string[];
  published: boolean;
  updatedAt?: Timestamp;
  updatedBy?: string;
}

export interface SiteContentContact {
  id: 'contact';
  email: string;
  phone: string;
  location: string;
  officeHours: string;
  socialGithub: string;
  socialLinkedin: string;
  socialTwitter: string;
  socialYoutube: string;
  published: boolean;
  updatedAt?: Timestamp;
  updatedBy?: string;
}

export interface CustomSection {
  id: string;
  page: CustomSectionPage;
  title: string;
  subtitle: string;
  body: string;
  imageUrl: string;
  order: number;
  published: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  updatedBy?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  responsibilities: string;
  bio: string;
  photoUrl: string;
  email?: string;
  phone?: string;
  linkedinUrl: string;
  facebookUrl?: string;
  instagramUrl?: string;
  githubUrl: string;
  twitterUrl: string;
  order: number;
  published: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  updatedBy?: string;
}

export interface Project {
  id: string;
  title: string;
  summary: string;
  description: string;
  category: string;
  status: ProjectStatus;
  progress: number;
  imageUrl: string;
  videoUrl: string;
  repoUrl: string;
  featured: boolean;
  published: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  updatedBy?: string;
}

export interface Initiative {
  id: string;
  title: string;
  summary: string;
  description: string;
  focusArea: string;
  status: InitiativeStatus;
  imageUrl: string;
  order: number;
  published: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  updatedBy?: string;
}

export interface NewsArticle {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  imageUrl: string;
  authorName: string;
  publishedDate: string;
  status: NewsStatus;
  published: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  updatedBy?: string;
}

export interface EventItem {
  id: string;
  title: string;
  summary: string;
  description: string;
  eventDate: string;
  eventTime: string;
  venue: string;
  posterUrl: string;
  reportText: string;
  status: EventStatus;
  published: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  updatedBy?: string;
}

export interface ImpactMetric {
  id: string;
  label: string;
  value: string;
  unit: string;
  context: string;
  period: string;
  order: number;
  published: boolean;
  updatedAt?: Timestamp;
  updatedBy?: string;
}

export interface MediaAsset {
  id: string;
  title: string;
  description: string;
  category: MediaCategory;
  mediaType: MediaType;
  mimeType: string;
  fileName: string;
  url: string;
  sizeBytes: number;
  uploadedBy: string;
  uploadedByEmail: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface MembershipApplication {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  location: string;
  areaOfInterest: string;
  skills: string;
  motivation: string;
  status: ApplicationStatus;
  adminNotes: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: MessageStatus;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface AdminUserRecord {
  id: string;
  uid?: string;
  email: string;
  displayName: string;
  role: 'founder_admin';
  addedBy: string;
  createdAt?: Timestamp;
}

export interface ActivityLog {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  actorUid: string;
  actorEmail: string;
  createdAt?: Timestamp;
}

export type EventRsvpRole = 'student' | 'teacher' | 'volunteer' | 'guest';

export interface EventRsvp {
  id: string;
  eventId: string;
  eventTitle: string;
  eventDate: string;
  fullName: string;
  email: string;
  phone: string;
  role: EventRsvpRole;
  status: 'confirmed' | 'cancelled';
  createdAt?: Timestamp;
}

export interface Subscriber {
  id: string;
  email: string;
  name: string;
  source: 'footer' | 'home' | 'events';
  createdAt?: Timestamp;
}

export interface LearningResource {
  id: string;
  title: string;
  category: 'Computer Basics' | 'Productivity' | 'Online Safety' | 'Coding & Career';
  level: 'Beginner' | 'Intermediate';
  duration: string;
  summary: string;
  objectives: string[];
  sections: {
    heading: string;
    points: string[];
  }[];
  practiceTip: string;
}

