import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  deleteObject,
  getDownloadURL,
  ref as storageRef,
  uploadBytesResumable,
} from 'firebase/storage';
import {
  DEFAULT_ABOUT,
  DEFAULT_CONTACT,
  DEFAULT_HOME,
  SEED_EVENTS,
  SEED_IMPACT,
  SEED_INITIATIVES,
  SEED_NEWS,
  SEED_PROJECTS,
  SEED_TEAM,
} from './defaults';
import {
  BOOTSTRAPPED_ADMIN_EMAILS,
  OperationType,
  auth,
  db,
  handleFirestoreError,
  storage,
} from './firebase';
import type {
  ActivityLog,
  AdminUserRecord,
  ApplicationStatus,
  ContactMessage,
  CustomSection,
  EventItem,
  EventRsvp,
  EventRsvpRole,
  ImpactMetric,
  Initiative,
  MediaAsset,
  MediaCategory,
  MembershipApplication,
  MessageStatus,
  NewsArticle,
  Project,
  SiteContentAbout,
  SiteContentContact,
  SiteContentHome,
  Subscriber,
  TeamMember,
} from './types';
import { slugifyId } from './validation';

export interface PublicSiteBundle {
  home: SiteContentHome;
  about: SiteContentAbout;
  contact: SiteContentContact;
  customSections: CustomSection[];
  team: TeamMember[];
  projects: Project[];
  initiatives: Initiative[];
  news: NewsArticle[];
  events: EventItem[];
  impactMetrics: ImpactMetric[];
  hasDatabaseContent: boolean;
}

export async function logAdminActivity(
  action: string,
  entityType: string,
  entityId: string,
  summary: string,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.email) return;
  try {
    const id = slugifyId(`${entityType}-${action}`);
    await setDoc(doc(db, 'activityLogs', id), {
      action: action.slice(0, 80),
      entityType: entityType.slice(0, 60),
      entityId: entityId.slice(0, 128),
      summary: summary.slice(0, 300),
      actorUid: user.uid,
      actorEmail: user.email,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Activity log write skipped:', err);
  }
}

export async function hashEmailForInvite(email: string): Promise<string> {
  const normalized = email.trim().toLowerCase();
  const bytes = new TextEncoder().encode(normalized);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function isEmailAuthorizedForPortal(email: string): Promise<boolean> {
  const normalized = email.trim().toLowerCase();
  if (!normalized || !/^[^@/\s]+@[^@/\s]+\.[^@/\s]+$/.test(normalized) || normalized.length > 200) {
    return false;
  }
  if (BOOTSTRAPPED_ADMIN_EMAILS.some((e) => e.toLowerCase() === normalized)) {
    return true;
  }
  try {
    const hash = await hashEmailForInvite(normalized);
    const inviteSnap = await getDoc(doc(db, 'adminInvites', hash));
    return inviteSnap.exists() && inviteSnap.data()?.active === true;
  } catch {
    return false;
  }
}

export async function checkIsAdminUser(): Promise<boolean> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified || !user.email) return false;
  const normalizedEmail = user.email.trim().toLowerCase();
  if (BOOTSTRAPPED_ADMIN_EMAILS.some((e) => e.toLowerCase() === normalizedEmail)) {
    return true;
  }
  try {
    const [byEmail, byUid] = await Promise.all([
      getDoc(doc(db, 'admins', normalizedEmail)).catch(() => null),
      getDoc(doc(db, 'admins', user.uid)).catch(() => null),
    ]);
    return Boolean(byEmail?.exists() || byUid?.exists());
  } catch {
    return false;
  }
}

export async function fetchPublicSiteData(): Promise<PublicSiteBundle> {
  const [
    contentSnap,
    sectionsSnap,
    teamSnap,
    projectsSnap,
    initiativesSnap,
    newsSnap,
    eventsSnap,
    impactSnap,
  ] = await Promise.all([
    getDocs(query(collection(db, 'siteContent'), where('published', '==', true), limit(10))).catch(
      () => null,
    ),
    getDocs(
      query(collection(db, 'customSections'), where('published', '==', true), limit(50)),
    ).catch(() => null),
    getDocs(query(collection(db, 'team'), where('published', '==', true), limit(50))).catch(
      () => null,
    ),
    getDocs(query(collection(db, 'projects'), where('published', '==', true), limit(60))).catch(
      () => null,
    ),
    getDocs(query(collection(db, 'initiatives'), where('published', '==', true), limit(50))).catch(
      () => null,
    ),
    getDocs(query(collection(db, 'news'), where('published', '==', true), limit(60))).catch(
      () => null,
    ),
    getDocs(query(collection(db, 'events'), where('published', '==', true), limit(60))).catch(
      () => null,
    ),
    getDocs(
      query(collection(db, 'impactMetrics'), where('published', '==', true), limit(30)),
    ).catch(() => null),
  ]);

  let home = DEFAULT_HOME;
  let about = DEFAULT_ABOUT;
  let contact = DEFAULT_CONTACT;
  let hasDatabaseContent = false;

  contentSnap?.forEach((d) => {
    hasDatabaseContent = true;
    const data = d.data();
    if (d.id === 'home') home = { ...(data as SiteContentHome), id: 'home' };
    if (d.id === 'about') about = { ...(data as SiteContentAbout), id: 'about' };
    if (d.id === 'contact') contact = { ...(data as SiteContentContact), id: 'contact' };
  });

  const customSections = (
    sectionsSnap?.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CustomSection, 'id'>) })) || []
  ).sort((a, b) => a.order - b.order);

  const team = (
    teamSnap?.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TeamMember, 'id'>) })) || []
  ).sort((a, b) => a.order - b.order);

  const projects =
    projectsSnap?.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Project, 'id'>) })) || [];

  const initiatives = (
    initiativesSnap?.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Initiative, 'id'>) })) || []
  ).sort((a, b) => a.order - b.order);

  const news = (
    newsSnap?.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<NewsArticle, 'id'>) })) || []
  ).sort((a, b) => b.publishedDate.localeCompare(a.publishedDate));

  const events = (
    eventsSnap?.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EventItem, 'id'>) })) || []
  ).sort((a, b) => a.eventDate.localeCompare(b.eventDate));

  const impactMetrics = (
    impactSnap?.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ImpactMetric, 'id'>) })) || []
  ).sort((a, b) => a.order - b.order);

  if (
    team.length ||
    projects.length ||
    initiatives.length ||
    news.length ||
    events.length ||
    impactMetrics.length
  ) {
    hasDatabaseContent = true;
  }

  return {
    home,
    about,
    contact,
    customSections,
    team,
    projects,
    initiatives,
    news,
    events,
    impactMetrics,
    hasDatabaseContent,
  };
}

export interface AdminBundle {
  home: SiteContentHome;
  about: SiteContentAbout;
  contact: SiteContentContact;
  customSections: CustomSection[];
  team: TeamMember[];
  projects: Project[];
  initiatives: Initiative[];
  news: NewsArticle[];
  events: EventItem[];
  impactMetrics: ImpactMetric[];
  media: MediaAsset[];
  applications: MembershipApplication[];
  contactMessages: ContactMessage[];
  admins: AdminUserRecord[];
  activityLogs: ActivityLog[];
  eventRsvps: EventRsvp[];
  subscribers: Subscriber[];
}

export async function fetchAdminData(): Promise<AdminBundle> {
  try {
    const [
      contentSnap,
      sectionsSnap,
      teamSnap,
      projectsSnap,
      initiativesSnap,
      newsSnap,
      eventsSnap,
      impactSnap,
      mediaSnap,
      appsSnap,
      messagesSnap,
      adminsSnap,
      logsSnap,
      rsvpsSnap,
      subscribersSnap,
    ] = await Promise.all([
      getDocs(query(collection(db, 'siteContent'), limit(20))),
      getDocs(query(collection(db, 'customSections'), limit(100))),
      getDocs(query(collection(db, 'team'), limit(100))),
      getDocs(query(collection(db, 'projects'), limit(100))),
      getDocs(query(collection(db, 'initiatives'), limit(100))),
      getDocs(query(collection(db, 'news'), limit(100))),
      getDocs(query(collection(db, 'events'), limit(100))),
      getDocs(query(collection(db, 'impactMetrics'), limit(50))),
      getDocs(query(collection(db, 'media'), limit(150))),
      getDocs(query(collection(db, 'applications'), limit(200))),
      getDocs(query(collection(db, 'contactMessages'), limit(200))),
      getDocs(query(collection(db, 'admins'), limit(50))),
      getDocs(query(collection(db, 'activityLogs'), orderBy('createdAt', 'desc'), limit(100))),
      getDocs(query(collection(db, 'eventRsvps'), limit(300))).catch(() => ({ docs: [] })),
      getDocs(query(collection(db, 'subscribers'), limit(500))).catch(() => ({ docs: [] })),
    ]);

    let home = DEFAULT_HOME;
    let about = DEFAULT_ABOUT;
    let contact = DEFAULT_CONTACT;

    contentSnap.forEach((d) => {
      const data = d.data();
      if (d.id === 'home') home = { ...(data as SiteContentHome), id: 'home' };
      if (d.id === 'about') about = { ...(data as SiteContentAbout), id: 'about' };
      if (d.id === 'contact') contact = { ...(data as SiteContentContact), id: 'contact' };
    });

    const sortByOrder = <T extends { order: number }>(items: T[]): T[] =>
      items.sort((a, b) => a.order - b.order);

    const sortByCreatedDesc = <T extends { createdAt?: { toMillis?: () => number } }>(
      items: T[],
    ): T[] => items.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));

    return {
      home,
      about,
      contact,
      customSections: sortByOrder(
        sectionsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CustomSection, 'id'>) })),
      ),
      team: sortByOrder(
        teamSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TeamMember, 'id'>) })),
      ),
      projects: projectsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Project, 'id'>) })),
      initiatives: sortByOrder(
        initiativesSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Initiative, 'id'>) })),
      ),
      news: newsSnap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<NewsArticle, 'id'>) }))
        .sort((a, b) => b.publishedDate.localeCompare(a.publishedDate)),
      events: eventsSnap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<EventItem, 'id'>) }))
        .sort((a, b) => b.eventDate.localeCompare(a.eventDate)),
      impactMetrics: sortByOrder(
        impactSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ImpactMetric, 'id'>) })),
      ),
      media: sortByCreatedDesc(
        mediaSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MediaAsset, 'id'>) })),
      ),
      applications: sortByCreatedDesc(
        appsSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<MembershipApplication, 'id'>),
        })),
      ),
      contactMessages: sortByCreatedDesc(
        messagesSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ContactMessage, 'id'>),
        })),
      ),
      admins: adminsSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<AdminUserRecord, 'id'>),
      })),
      activityLogs: logsSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<ActivityLog, 'id'>),
      })),
      eventRsvps: sortByCreatedDesc(
        rsvpsSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<EventRsvp, 'id'>),
        })),
      ),
      subscribers: sortByCreatedDesc(
        subscribersSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Subscriber, 'id'>),
        })),
      ),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admin-bundle');
  }
}

export async function seedInitialContent(): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Sign in required to initialize content.');

  try {
    const batch = writeBatch(db);
    const { id: _hId, updatedAt: _hAt, updatedBy: _hBy, ...homePayload } = DEFAULT_HOME;
    const { id: _aId, updatedAt: _aAt, updatedBy: _aBy, ...aboutPayload } = DEFAULT_ABOUT;
    const { id: _cId, updatedAt: _cAt, updatedBy: _cBy, ...contactPayload } = DEFAULT_CONTACT;

    batch.set(doc(db, 'siteContent', 'home'), {
      ...homePayload,
      updatedAt: serverTimestamp(),
      updatedBy: user.uid,
    });
    batch.set(doc(db, 'siteContent', 'about'), {
      ...aboutPayload,
      updatedAt: serverTimestamp(),
      updatedBy: user.uid,
    });
    batch.set(doc(db, 'siteContent', 'contact'), {
      ...contactPayload,
      updatedAt: serverTimestamp(),
      updatedBy: user.uid,
    });

    SEED_TEAM.forEach((member, idx) => {
      batch.set(doc(db, 'team', `sample-team-${idx + 1}`), {
        ...member,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: user.uid,
      });
    });

    SEED_PROJECTS.forEach((project, idx) => {
      batch.set(doc(db, 'projects', `sample-project-${idx + 1}`), {
        ...project,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: user.uid,
      });
    });

    SEED_INITIATIVES.forEach((item, idx) => {
      batch.set(doc(db, 'initiatives', `sample-initiative-${idx + 1}`), {
        ...item,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: user.uid,
      });
    });

    SEED_NEWS.forEach((article, idx) => {
      batch.set(doc(db, 'news', `sample-news-${idx + 1}`), {
        ...article,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: user.uid,
      });
    });

    SEED_EVENTS.forEach((evt, idx) => {
      batch.set(doc(db, 'events', `sample-event-${idx + 1}`), {
        ...evt,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: user.uid,
      });
    });

    SEED_IMPACT.forEach((metric, idx) => {
      batch.set(doc(db, 'impactMetrics', `sample-impact-${idx + 1}`), {
        ...metric,
        updatedAt: serverTimestamp(),
        updatedBy: user.uid,
      });
    });

    await batch.commit();
    await logAdminActivity(
      'initialize',
      'siteContent',
      'all',
      'Initialized starter placeholder content across all website collections.',
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'siteContent');
  }
}

export async function saveSiteHome(data: Omit<SiteContentHome, 'id' | 'updatedAt' | 'updatedBy'>) {
  const user = auth.currentUser;
  if (!user) throw new Error('Unauthorized');
  try {
    await setDoc(doc(db, 'siteContent', 'home'), {
      ...data,
      updatedAt: serverTimestamp(),
      updatedBy: user.uid,
    });
    await logAdminActivity('update', 'siteContent', 'home', 'Updated homepage content and mission.');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'siteContent/home');
  }
}

export async function saveSiteAbout(
  data: Omit<SiteContentAbout, 'id' | 'updatedAt' | 'updatedBy'>,
) {
  const user = auth.currentUser;
  if (!user) throw new Error('Unauthorized');
  try {
    await setDoc(doc(db, 'siteContent', 'about'), {
      ...data,
      updatedAt: serverTimestamp(),
      updatedBy: user.uid,
    });
    await logAdminActivity('update', 'siteContent', 'about', 'Updated About Us page content.');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'siteContent/about');
  }
}

export async function saveSiteContact(
  data: Omit<SiteContentContact, 'id' | 'updatedAt' | 'updatedBy'>,
) {
  const user = auth.currentUser;
  if (!user) throw new Error('Unauthorized');
  try {
    await setDoc(doc(db, 'siteContent', 'contact'), {
      ...data,
      updatedAt: serverTimestamp(),
      updatedBy: user.uid,
    });
    await logAdminActivity(
      'update',
      'siteContent',
      'contact',
      'Updated contact information and social links.',
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'siteContent/contact');
  }
}

export async function saveCustomSection(
  id: string | null,
  data: Omit<CustomSection, 'id' | 'createdAt' | 'updatedAt' | 'updatedBy'>,
) {
  const user = auth.currentUser;
  if (!user) throw new Error('Unauthorized');
  const docId = id || slugifyId(data.title);
  try {
    if (id) {
      await updateDoc(doc(db, 'customSections', docId), {
        ...data,
        updatedAt: serverTimestamp(),
        updatedBy: user.uid,
      });
      await logAdminActivity('update', 'customSections', docId, `Updated section: ${data.title}`);
    } else {
      await setDoc(doc(db, 'customSections', docId), {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: user.uid,
      });
      await logAdminActivity('create', 'customSections', docId, `Added section: ${data.title}`);
    }
  } catch (error) {
    handleFirestoreError(error, id ? OperationType.UPDATE : OperationType.CREATE, `customSections/${docId}`);
  }
}

export async function deleteEntityDoc(collectionName: string, id: string, label: string) {
  try {
    await deleteDoc(doc(db, collectionName, id));
    await logAdminActivity('delete', collectionName, id, `Deleted ${collectionName} record: ${label}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${collectionName}/${id}`);
  }
}

export async function saveTeamMember(
  id: string | null,
  data: Omit<TeamMember, 'id' | 'createdAt' | 'updatedAt' | 'updatedBy'>,
) {
  const user = auth.currentUser;
  if (!user) throw new Error('Unauthorized');
  const docId = id || slugifyId(data.name);
  try {
    if (id) {
      await updateDoc(doc(db, 'team', docId), {
        ...data,
        updatedAt: serverTimestamp(),
        updatedBy: user.uid,
      });
      await logAdminActivity('update', 'team', docId, `Updated team member: ${data.name}`);
    } else {
      await setDoc(doc(db, 'team', docId), {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: user.uid,
      });
      await logAdminActivity('create', 'team', docId, `Added team member: ${data.name}`);
    }
  } catch (error) {
    handleFirestoreError(error, id ? OperationType.UPDATE : OperationType.CREATE, `team/${docId}`);
  }
}

export async function saveProject(
  id: string | null,
  data: Omit<Project, 'id' | 'createdAt' | 'updatedAt' | 'updatedBy'>,
) {
  const user = auth.currentUser;
  if (!user) throw new Error('Unauthorized');
  const docId = id || slugifyId(data.title);
  try {
    if (id) {
      await updateDoc(doc(db, 'projects', docId), {
        ...data,
        updatedAt: serverTimestamp(),
        updatedBy: user.uid,
      });
      await logAdminActivity('update', 'projects', docId, `Updated project: ${data.title}`);
    } else {
      await setDoc(doc(db, 'projects', docId), {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: user.uid,
      });
      await logAdminActivity('create', 'projects', docId, `Created project: ${data.title}`);
    }
  } catch (error) {
    handleFirestoreError(error, id ? OperationType.UPDATE : OperationType.CREATE, `projects/${docId}`);
  }
}

export async function saveInitiative(
  id: string | null,
  data: Omit<Initiative, 'id' | 'createdAt' | 'updatedAt' | 'updatedBy'>,
) {
  const user = auth.currentUser;
  if (!user) throw new Error('Unauthorized');
  const docId = id || slugifyId(data.title);
  try {
    if (id) {
      await updateDoc(doc(db, 'initiatives', docId), {
        ...data,
        updatedAt: serverTimestamp(),
        updatedBy: user.uid,
      });
      await logAdminActivity('update', 'initiatives', docId, `Updated initiative: ${data.title}`);
    } else {
      await setDoc(doc(db, 'initiatives', docId), {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: user.uid,
      });
      await logAdminActivity('create', 'initiatives', docId, `Created initiative: ${data.title}`);
    }
  } catch (error) {
    handleFirestoreError(
      error,
      id ? OperationType.UPDATE : OperationType.CREATE,
      `initiatives/${docId}`,
    );
  }
}

export async function saveNewsArticle(
  id: string | null,
  data: Omit<NewsArticle, 'id' | 'createdAt' | 'updatedAt' | 'updatedBy'>,
) {
  const user = auth.currentUser;
  if (!user) throw new Error('Unauthorized');
  const docId = id || slugifyId(data.title);
  const payload = {
    ...data,
    published: data.status === 'published',
  };
  try {
    if (id) {
      await updateDoc(doc(db, 'news', docId), {
        ...payload,
        updatedAt: serverTimestamp(),
        updatedBy: user.uid,
      });
      await logAdminActivity(
        payload.published ? 'publish' : 'update',
        'news',
        docId,
        `${payload.published ? 'Published' : 'Updated draft'} article: ${data.title}`,
      );
    } else {
      await setDoc(doc(db, 'news', docId), {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: user.uid,
      });
      await logAdminActivity(
        payload.published ? 'publish' : 'create',
        'news',
        docId,
        `${payload.published ? 'Published' : 'Drafted'} article: ${data.title}`,
      );
    }
  } catch (error) {
    handleFirestoreError(error, id ? OperationType.UPDATE : OperationType.CREATE, `news/${docId}`);
  }
}

export async function saveEvent(
  id: string | null,
  data: Omit<EventItem, 'id' | 'createdAt' | 'updatedAt' | 'updatedBy'>,
) {
  const user = auth.currentUser;
  if (!user) throw new Error('Unauthorized');
  const docId = id || slugifyId(data.title);
  try {
    if (id) {
      await updateDoc(doc(db, 'events', docId), {
        ...data,
        updatedAt: serverTimestamp(),
        updatedBy: user.uid,
      });
      await logAdminActivity('update', 'events', docId, `Updated event: ${data.title}`);
    } else {
      await setDoc(doc(db, 'events', docId), {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: user.uid,
      });
      await logAdminActivity('create', 'events', docId, `Created event: ${data.title}`);
    }
  } catch (error) {
    handleFirestoreError(error, id ? OperationType.UPDATE : OperationType.CREATE, `events/${docId}`);
  }
}

export async function saveImpactMetric(
  id: string | null,
  data: Omit<ImpactMetric, 'id' | 'updatedAt' | 'updatedBy'>,
) {
  const user = auth.currentUser;
  if (!user) throw new Error('Unauthorized');
  const docId = id || slugifyId(data.label);
  try {
    await setDoc(doc(db, 'impactMetrics', docId), {
      ...data,
      updatedAt: serverTimestamp(),
      updatedBy: user.uid,
    });
    await logAdminActivity(
      id ? 'update' : 'create',
      'impactMetrics',
      docId,
      `${id ? 'Updated' : 'Added'} impact metric: ${data.label}`,
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `impactMetrics/${docId}`);
  }
}

export async function submitMembershipApplication(payload: {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  areaOfInterest: string;
  skills: string;
  motivation: string;
}) {
  const id = slugifyId(`app-${payload.fullName}`);
  try {
    await setDoc(doc(db, 'applications', id), {
      fullName: payload.fullName.trim().slice(0, 140),
      email: payload.email.trim().slice(0, 200),
      phone: payload.phone.trim().slice(0, 40),
      location: payload.location.trim().slice(0, 160),
      areaOfInterest: payload.areaOfInterest.trim().slice(0, 120),
      skills: payload.skills.trim().slice(0, 1500),
      motivation: payload.motivation.trim().slice(0, 2500),
      status: 'new',
      adminNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `applications/${id}`);
  }
}

export async function updateApplicationStatus(
  id: string,
  status: ApplicationStatus,
  adminNotes: string,
  applicantName: string,
) {
  try {
    await updateDoc(doc(db, 'applications', id), {
      status,
      adminNotes: adminNotes.slice(0, 1500),
      updatedAt: serverTimestamp(),
    });
    await logAdminActivity(
      'status_change',
      'applications',
      id,
      `Set application status for ${applicantName} to ${status}.`,
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `applications/${id}`);
  }
}

export async function submitContactMessage(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
}) {
  const id = slugifyId(`msg-${payload.name}`);
  try {
    await setDoc(doc(db, 'contactMessages', id), {
      name: payload.name.trim().slice(0, 140),
      email: payload.email.trim().slice(0, 200),
      subject: payload.subject.trim().slice(0, 180),
      message: payload.message.trim().slice(0, 3000),
      status: 'unread',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `contactMessages/${id}`);
  }
}

export async function updateMessageStatus(id: string, status: MessageStatus, subject: string) {
  try {
    await updateDoc(doc(db, 'contactMessages', id), {
      status,
      updatedAt: serverTimestamp(),
    });
    await logAdminActivity('status_change', 'contactMessages', id, `Marked message "${subject}" as ${status}.`);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `contactMessages/${id}`);
  }
}

export async function submitEventRsvp(payload: {
  eventId: string;
  eventTitle: string;
  eventDate: string;
  fullName: string;
  email: string;
  phone: string;
  role: EventRsvpRole;
}) {
  const safeEventId = payload.eventId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128) || 'event';
  const id = slugifyId(`rsvp-${payload.fullName}`);
  try {
    await setDoc(doc(db, 'eventRsvps', id), {
      eventId: safeEventId,
      eventTitle: payload.eventTitle.trim().slice(0, 180),
      eventDate: payload.eventDate.trim().slice(0, 10),
      fullName: payload.fullName.trim().slice(0, 140),
      email: payload.email.trim().toLowerCase().slice(0, 200),
      phone: payload.phone.trim().slice(0, 40),
      role: payload.role,
      status: 'confirmed',
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `eventRsvps/${id}`);
  }
}

export async function updateEventRsvpStatus(
  id: string,
  status: 'confirmed' | 'cancelled',
  attendeeName: string,
) {
  try {
    await updateDoc(doc(db, 'eventRsvps', id), { status });
    await logAdminActivity('status_change', 'eventRsvps', id, `Set RSVP for ${attendeeName} to ${status}.`);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `eventRsvps/${id}`);
  }
}

export async function submitNewsletterSubscriber(
  email: string,
  name = '',
  source: 'footer' | 'home' | 'events' = 'footer',
): Promise<'subscribed' | 'already_subscribed'> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !/^[^@/\s]+@[^@/\s]+\.[^@/\s]+$/.test(cleanEmail) || cleanEmail.length > 200) {
    throw new Error('Please enter a valid email address.');
  }
  const subscriberId = await hashEmailForInvite(cleanEmail);
  try {
    await setDoc(doc(db, 'subscribers', subscriberId), {
      email: cleanEmail,
      name: name.trim().slice(0, 120),
      source,
      createdAt: serverTimestamp(),
    });
    return 'subscribed';
  } catch (error) {
    const code =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code?: unknown }).code)
        : '';
    if (code === 'permission-denied' || code === 'already-exists') {
      return 'already_subscribed';
    }
    handleFirestoreError(error, OperationType.CREATE, `subscribers/${subscriberId}`);
  }
}

export async function addAuthorizedAdmin(email: string, displayName: string) {
  const user = auth.currentUser;
  if (!user) throw new Error('Unauthorized');
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = displayName.trim();
  if (!cleanEmail || !/^[^@/\s]+@[^@/\s]+\.[^@/\s]+$/.test(cleanEmail) || cleanEmail.length > 200) {
    throw new Error('Please enter a valid email address.');
  }
  if (!cleanName) {
    throw new Error('Please enter the founder’s full name.');
  }
  const inviteHash = await hashEmailForInvite(cleanEmail);
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'admins', cleanEmail), {
      email: cleanEmail,
      displayName: cleanName.slice(0, 140),
      role: 'founder_admin',
      addedBy: user.uid,
      createdAt: serverTimestamp(),
    });
    batch.set(doc(db, 'adminInvites', inviteHash), {
      active: true,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
    await logAdminActivity(
      'create',
      'admins',
      cleanEmail.slice(0, 128),
      `Granted founder admin access to ${cleanEmail}`,
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `admins/${cleanEmail}`);
  }
}

export async function revokeAuthorizedAdmin(adminDocId: string, email: string) {
  const user = auth.currentUser;
  if (!user) throw new Error('Unauthorized');
  const cleanEmail = email.trim().toLowerCase();
  const inviteHash = await hashEmailForInvite(cleanEmail);
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'admins', adminDocId));
    batch.delete(doc(db, 'adminInvites', inviteHash));
    await batch.commit();
    await logAdminActivity(
      'delete',
      'admins',
      adminDocId.slice(0, 128),
      `Revoked founder admin access for ${cleanEmail}`,
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `admins/${adminDocId}`);
  }
}

export async function findMissingInviteAdmins(admins: AdminUserRecord[]): Promise<AdminUserRecord[]> {
  const nonBootstrapped = admins.filter(
    (a) => !BOOTSTRAPPED_ADMIN_EMAILS.some((b) => b.toLowerCase() === a.email.toLowerCase()),
  );
  const checks = await Promise.all(
    nonBootstrapped.map(async (admin) => {
      try {
        const hash = await hashEmailForInvite(admin.email);
        const snap = await getDoc(doc(db, 'adminInvites', hash));
        return snap.exists() ? null : admin;
      } catch {
        return null;
      }
    }),
  );
  return checks.filter((item): item is AdminUserRecord => item !== null);
}

export async function syncMissingInvites(admins: AdminUserRecord[]): Promise<number> {
  const user = auth.currentUser;
  if (!user) throw new Error('Unauthorized');
  if (admins.length === 0) return 0;
  try {
    const batch = writeBatch(db);
    for (const admin of admins) {
      const hash = await hashEmailForInvite(admin.email);
      batch.set(doc(db, 'adminInvites', hash), {
        active: true,
        createdAt: serverTimestamp(),
      });
    }
    await batch.commit();
    await logAdminActivity(
      'sync',
      'adminInvites',
      'batch',
      `Synced pre-signup allowlist for ${admins.length} existing founder email(s).`,
    );
    return admins.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'adminInvites');
  }
}

const ALLOWED_UPLOAD_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'video/mp4']);
const MAX_IMAGE_BYTES = 12 * 1024 * 1024;
const MAX_VIDEO_BYTES = 55 * 1024 * 1024;

export async function uploadMediaFile(
  file: File,
  onProgress: (percent: number) => void,
): Promise<{
  fileName: string;
  url: string;
  mimeType: string;
  mediaType: 'image' | 'video';
  sizeBytes: number;
}> {
  const user = auth.currentUser;
  if (!user) throw new Error('Please sign in to upload media.');

  const mimeType = file.type || '';
  if (!ALLOWED_UPLOAD_MIMES.has(mimeType)) {
    throw new Error('Only JPEG, PNG, WebP images or MP4 videos are supported.');
  }
  const mediaType: 'image' | 'video' = mimeType.startsWith('video/') ? 'video' : 'image';
  const maxBytes = mediaType === 'video' ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
  if (file.size > maxBytes) {
    throw new Error(
      mediaType === 'video'
        ? 'Video must be 55 MB or smaller.'
        : 'Image must be 12 MB or smaller.',
    );
  }

  const ext = (file.name.split('.').pop() || (mediaType === 'video' ? 'mp4' : 'jpg'))
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 8);
  const safeBase = file.name
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'asset';
  const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeBase}.${ext}`;
  const objectPath = `media/${uniqueName}`;

  try {
    const fileRef = storageRef(storage, objectPath);
    const url = await new Promise<string>((resolve, reject) => {
      const task = uploadBytesResumable(fileRef, file, {
        contentType: mimeType,
        cacheControl: 'public,max-age=31536000',
      });
      task.on(
        'state_changed',
        (snapshot) => {
          if (snapshot.totalBytes > 0) {
            onProgress(Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100));
          }
        },
        (err) => reject(err),
        async () => {
          try {
            resolve(await getDownloadURL(task.snapshot.ref));
          } catch (e) {
            reject(e);
          }
        },
      );
    });

    return {
      fileName: objectPath.slice(0, 200),
      url: url.slice(0, 1000),
      mimeType,
      mediaType,
      sizeBytes: file.size,
    };
  } catch (storageErr) {
    const storageCode =
      typeof storageErr === 'object' && storageErr !== null && 'code' in storageErr
        ? String((storageErr as { code?: unknown }).code)
        : '';

    // Fallback to local Express upload route when running inside AI Studio dev server
    if (
      storageCode === 'storage/unauthorized' ||
      storageCode === 'storage/unknown' ||
      storageCode === 'storage/bucket-not-found' ||
      storageCode === 'storage/project-not-found'
    ) {
      try {
        const token = await user.getIdToken();
        const serverResult = await new Promise<{
          fileName: string;
          url: string;
          mimeType: string;
          mediaType: 'image' | 'video';
          sizeBytes: number;
        }>((resolve, reject) => {
          const xhr = new XMLHttpRequest();
          xhr.open('POST', '/api/media/upload');
          xhr.setRequestHeader('Authorization', `Bearer ${token}`);
          xhr.upload.addEventListener('progress', (event) => {
            if (event.lengthComputable) {
              onProgress(Math.round((event.loaded / event.total) * 100));
            }
          });
          xhr.addEventListener('load', () => {
            try {
              const body = JSON.parse(xhr.responseText || '{}');
              if (xhr.status >= 200 && xhr.status < 300) {
                resolve(body);
              } else {
                reject(new Error(body.error || 'Upload failed.'));
              }
            } catch {
              reject(new Error('Server upload route unavailable.'));
            }
          });
          xhr.addEventListener('error', () => reject(new Error('Network error.')));
          const formData = new FormData();
          formData.append('file', file);
          xhr.send(formData);
        });
        return serverResult;
      } catch {
        throw new Error(
          'Firebase Storage upload is not enabled or authorized yet. In Firebase Console, open Storage → Get started and publish rules allowing verified admins to write to /media/.',
        );
      }
    }

    throw storageErr instanceof Error ? storageErr : new Error('Media upload failed.');
  }
}

export async function saveMediaAssetRecord(
  id: string | null,
  data: {
    title: string;
    description: string;
    category: MediaCategory;
    mediaType: 'image' | 'video';
    mimeType: string;
    fileName: string;
    url: string;
    sizeBytes: number;
  },
) {
  const user = auth.currentUser;
  if (!user || !user.email) throw new Error('Unauthorized');
  const docId = id || slugifyId(data.title);
  try {
    if (id) {
      await updateDoc(doc(db, 'media', docId), {
        ...data,
        updatedAt: serverTimestamp(),
      });
      await logAdminActivity('update', 'media', docId, `Updated media item: ${data.title}`);
    } else {
      await setDoc(doc(db, 'media', docId), {
        ...data,
        uploadedBy: user.uid,
        uploadedByEmail: user.email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await logAdminActivity('upload', 'media', docId, `Uploaded ${data.mediaType}: ${data.title}`);
    }
  } catch (error) {
    handleFirestoreError(error, id ? OperationType.UPDATE : OperationType.CREATE, `media/${docId}`);
  }
}

export async function deleteMediaAsset(asset: MediaAsset): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Unauthorized');
  if (asset.url.includes('firebasestorage.googleapis.com')) {
    try {
      await deleteObject(storageRef(storage, asset.fileName));
    } catch (err) {
      console.warn('Firebase Storage delete skipped:', err);
    }
  } else if (asset.url.startsWith('/api/uploads/')) {
    const token = await user.getIdToken();
    const res = await fetch(`/api/media/${encodeURIComponent(asset.fileName)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error || 'Could not remove stored media file.');
    }
  }
  await deleteEntityDoc('media', asset.id, asset.title);
}

// Keep unused import check clean
export { addDoc };
