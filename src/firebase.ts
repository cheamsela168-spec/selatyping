import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  User,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import {
  AdminUserRecord,
  CloudLeaderboardEntry,
  LearnerGender,
  UiLanguage,
} from './types/typing';
import { normalizePhoneNumber } from './utils/adminUserMetrics';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'cheamsela168@gmail.com';
export const BOOTSTRAPPED_ADMIN_EMAILS: readonly string[] = [
  'cheamsela168@gmail.com',
  'cheamsela.169@gmail.com',
];

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Validate Firestore connectivity once at startup
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export function isBootstrappedAdminEmail(email?: string | null, emailVerified?: boolean): boolean {
  if (!email || emailVerified === false) return false;
  return BOOTSTRAPPED_ADMIN_EMAILS.includes(email.trim().toLowerCase());
}

export function subscribeToAuth(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGoogle(): Promise<User | null> {
  const cred = await signInWithPopup(auth, googleProvider);
  return cred.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

function clampInt(val: number, max: number): number {
  if (!Number.isFinite(val)) return 0;
  return Math.max(0, Math.min(max, Math.round(val)));
}

function safeTimestampMs(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (val && typeof val === 'object' && 'toMillis' in val && typeof (val as { toMillis: () => number }).toMillis === 'function') {
    return (val as { toMillis: () => number }).toMillis();
  }
  return 0;
}

export interface SyncUserProgressInput {
  displayName?: string;
  schoolName?: string;
  gender?: LearnerGender;
  phoneNumber?: string;
  bestWpm: number;
  avgAccuracy?: number;
  completedLessons?: number;
  totalSessions: number;
  arcadeHighScore: number;
  uiLanguage: UiLanguage;
}

function sanitizeGender(raw?: unknown): LearnerGender {
  if (raw === 'male' || raw === 'female') return raw;
  return '';
}

function sanitizePhone(raw?: unknown): string {
  if (typeof raw !== 'string') return '';
  const clean = normalizePhoneNumber(raw);
  if (!clean) return '';
  if (clean.length >= 7 && /^[0-9+\-\s()]+$/.test(clean)) return clean;
  return '';
}

/**
 * Registers or updates the signed-in user's profile and isolated PII record.
 * Strictly conforms to firestore.rules validation blueprints.
 */
export async function syncSignedInUserProfile(
  user: User,
  progress: SyncUserProgressInput
): Promise<void> {
  if (!user.uid || !user.email || !user.emailVerified) return;

  const userPath = `users/${user.uid}`;
  const privatePath = `users/${user.uid}/private/info`;
  const userRef = doc(db, 'users', user.uid);
  const privateRef = doc(db, 'users', user.uid, 'private', 'info');

  const resolvedName = (
    progress.displayName?.trim() ||
    user.displayName?.trim() ||
    user.email.split('@')[0] ||
    'Sela Typing Learner'
  ).slice(0, 100);
  const resolvedSchool = (progress.schoolName || '').trim().slice(0, 120);
  const resolvedGender = sanitizeGender(progress.gender);
  const resolvedPhone = sanitizePhone(progress.phoneNumber);
  const resolvedPhoto = (user.photoURL || '').trim().slice(0, 512);
  const resolvedLang: UiLanguage = progress.uiLanguage === 'en' ? 'en' : 'km';

  try {
    const existingSnap = await getDoc(userRef);
    if (!existingSnap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        displayName: resolvedName,
        schoolName: resolvedSchool,
        gender: resolvedGender,
        phoneNumber: resolvedPhone,
        photoUrl: resolvedPhoto,
        bestWpm: clampInt(progress.bestWpm, 400),
        avgAccuracy: clampInt(progress.avgAccuracy ?? 0, 100),
        completedLessons: clampInt(progress.completedLessons ?? 0, 500),
        totalSessions: clampInt(progress.totalSessions, 1_000_000),
        arcadeHighScore: clampInt(progress.arcadeHighScore, 100_000_000),
        uiLanguage: resolvedLang,
        createdAt: serverTimestamp(),
        lastActiveAt: serverTimestamp(),
      });
    } else {
      const prev = existingSnap.data();
      const mergedBestWpm = Math.max(Number(prev?.bestWpm) || 0, progress.bestWpm);
      const mergedSessions = Math.max(Number(prev?.totalSessions) || 0, progress.totalSessions);
      const mergedArcade = Math.max(Number(prev?.arcadeHighScore) || 0, progress.arcadeHighScore);
      const mergedCompleted = Math.max(
        Number(prev?.completedLessons) || 0,
        progress.completedLessons ?? 0
      );
      const resolvedAccuracy =
        typeof progress.avgAccuracy === 'number' && progress.avgAccuracy > 0
          ? progress.avgAccuracy
          : Number(prev?.avgAccuracy) || 0;

      await updateDoc(userRef, {
        displayName: resolvedName,
        schoolName:
          progress.schoolName !== undefined
            ? resolvedSchool
            : String(prev?.schoolName || '').slice(0, 120),
        gender:
          progress.gender !== undefined
            ? resolvedGender
            : sanitizeGender(prev?.gender),
        phoneNumber:
          progress.phoneNumber !== undefined
            ? resolvedPhone
            : sanitizePhone(prev?.phoneNumber),
        photoUrl: resolvedPhoto || String(prev?.photoUrl || '').slice(0, 512),
        bestWpm: clampInt(mergedBestWpm, 400),
        avgAccuracy: clampInt(resolvedAccuracy, 100),
        completedLessons: clampInt(mergedCompleted, 500),
        totalSessions: clampInt(mergedSessions, 1_000_000),
        arcadeHighScore: clampInt(mergedArcade, 100_000_000),
        uiLanguage: resolvedLang,
        lastActiveAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }

  try {
    const privSnap = await getDoc(privateRef);
    if (!privSnap.exists()) {
      await setDoc(privateRef, {
        uid: user.uid,
        email: user.email.slice(0, 254),
        emailVerified: Boolean(user.emailVerified),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(privateRef, {
        email: user.email.slice(0, 254),
        emailVerified: Boolean(user.emailVerified),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, privatePath);
  }

  try {
    await upsertCloudLeaderboardEntry({
      entryId: user.uid,
      displayName: resolvedName,
      schoolName: resolvedSchool,
      source: 'google',
      bestWpm: clampInt(progress.bestWpm, 400),
      avgAccuracy: clampInt(progress.avgAccuracy ?? 0, 100),
      completedLessons: clampInt(progress.completedLessons ?? 0, 500),
      totalSessions: clampInt(progress.totalSessions, 1_000_000),
      arcadeHighScore: clampInt(progress.arcadeHighScore, 100_000_000),
    });
  } catch (err) {
    console.warn('Leaderboard projection sync skipped:', err);
  }
}

export function createLearnerId(): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `lrn_${Date.now().toString(36)}_${rand}`;
}

/**
 * Registers or updates a direct (no-Gmail) learner in `/learners/{learnerId}`.
 * Uses update-first with set-fallback so non-admin learners never need read/get permission.
 */
export async function syncDirectLearnerProfile(
  learnerId: string,
  progress: SyncUserProgressInput,
  preferCreate: boolean = false
): Promise<void> {
  const cleanId = learnerId.trim();
  if (!/^[a-zA-Z0-9_\-]{1,128}$/.test(cleanId)) {
    throw new Error('Invalid learner ID.');
  }

  const learnerPath = `learners/${cleanId}`;
  const learnerRef = doc(db, 'learners', cleanId);

  const resolvedName = (progress.displayName?.trim() || 'Sela Typing Learner').slice(0, 100);
  const resolvedSchool = (progress.schoolName || '').trim().slice(0, 120);
  const resolvedGender = sanitizeGender(progress.gender);
  const resolvedPhone = sanitizePhone(progress.phoneNumber);
  const resolvedLang: UiLanguage = progress.uiLanguage === 'en' ? 'en' : 'km';

  const createPayload = {
    learnerId: cleanId,
    displayName: resolvedName,
    schoolName: resolvedSchool,
    gender: resolvedGender,
    phoneNumber: resolvedPhone,
    bestWpm: clampInt(progress.bestWpm, 400),
    avgAccuracy: clampInt(progress.avgAccuracy ?? 0, 100),
    completedLessons: clampInt(progress.completedLessons ?? 0, 500),
    totalSessions: clampInt(progress.totalSessions, 1_000_000),
    arcadeHighScore: clampInt(progress.arcadeHighScore, 100_000_000),
    uiLanguage: resolvedLang,
    createdAt: serverTimestamp(),
    lastActiveAt: serverTimestamp(),
  };

  const updatePayload = {
    displayName: resolvedName,
    schoolName: resolvedSchool,
    gender: resolvedGender,
    phoneNumber: resolvedPhone,
    bestWpm: clampInt(progress.bestWpm, 400),
    avgAccuracy: clampInt(progress.avgAccuracy ?? 0, 100),
    completedLessons: clampInt(progress.completedLessons ?? 0, 500),
    totalSessions: clampInt(progress.totalSessions, 1_000_000),
    arcadeHighScore: clampInt(progress.arcadeHighScore, 100_000_000),
    uiLanguage: resolvedLang,
    lastActiveAt: serverTimestamp(),
  };

  try {
    if (preferCreate) {
      await setDoc(learnerRef, createPayload);
    } else {
      try {
        await updateDoc(learnerRef, updatePayload);
      } catch (err) {
        const code = (err as { code?: string })?.code || '';
        const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
        // If the document was deleted by an admin or never existed in Firestore, evaluating
        // existing() in allow update yields permission-denied instead of not-found. Falling
        // back to setDoc(create) is safe because allow create only passes when doc is absent.
        if (
          code === 'not-found' ||
          code === 'permission-denied' ||
          msg.includes('no document to update') ||
          msg.includes('not found') ||
          msg.includes('missing or insufficient permissions')
        ) {
          await setDoc(learnerRef, createPayload);
        } else {
          throw err;
        }
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, learnerPath);
  }

  try {
    await upsertCloudLeaderboardEntry({
      entryId: cleanId,
      displayName: resolvedName,
      schoolName: resolvedSchool,
      source: 'direct',
      bestWpm: clampInt(progress.bestWpm, 400),
      avgAccuracy: clampInt(progress.avgAccuracy ?? 0, 100),
      completedLessons: clampInt(progress.completedLessons ?? 0, 500),
      totalSessions: clampInt(progress.totalSessions, 1_000_000),
      arcadeHighScore: clampInt(progress.arcadeHighScore, 100_000_000),
    });
  } catch (err) {
    console.warn('Leaderboard projection sync skipped:', err);
  }
}

export async function checkIsUserAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (isBootstrappedAdminEmail(user.email, user.emailVerified)) return true;

  const path = `admins/${user.uid}`;
  try {
    const adminSnap = await getDoc(doc(db, 'admins', user.uid));
    return adminSnap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchAdminDashboardUsers(): Promise<{
  totalServerCount: number;
  users: AdminUserRecord[];
}> {
  const usersCollectionRef = collection(db, 'users');
  const learnersCollectionRef = collection(db, 'learners');

  let usersServerCount = 0;
  try {
    const countSnap = await getCountFromServer(usersCollectionRef);
    usersServerCount = countSnap.data().count;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }

  let learnersServerCount = 0;
  try {
    const learnersCountSnap = await getCountFromServer(learnersCollectionRef);
    learnersServerCount = learnersCountSnap.data().count;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'learners');
  }

  const adminUids = new Set<string>();
  try {
    const adminsSnap = await getDocs(query(collection(db, 'admins'), limit(100)));
    adminsSnap.forEach((d) => adminUids.add(d.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admins');
  }

  let userDocs: Awaited<ReturnType<typeof getDocs>>;
  try {
    userDocs = await getDocs(
      query(usersCollectionRef, orderBy('lastActiveAt', 'desc'), limit(200))
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }

  let learnerDocs: Awaited<ReturnType<typeof getDocs>>;
  try {
    learnerDocs = await getDocs(
      query(learnersCollectionRef, orderBy('lastActiveAt', 'desc'), limit(200))
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'learners');
  }

  const googleRecords = await Promise.all(
    userDocs.docs.map(async (userSnap): Promise<AdminUserRecord> => {
      const data = userSnap.data() as Record<string, unknown>;
      const uid = userSnap.id;

      let email = '';
      let emailVerified = false;
      try {
        const privSnap = await getDoc(doc(db, 'users', uid, 'private', 'info'));
        if (privSnap.exists()) {
          const privData = privSnap.data();
          email = typeof privData?.email === 'string' ? privData.email : '';
          emailVerified = Boolean(privData?.emailVerified);
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.toLowerCase().includes('permission') || msg.toLowerCase().includes('insufficient')) {
          handleFirestoreError(err, OperationType.GET, `users/${uid}/private/info`);
        }
      }

      const isAdmin =
        adminUids.has(uid) || isBootstrappedAdminEmail(email, emailVerified);

      return {
        uid,
        displayName: String(data.displayName || 'Learner'),
        schoolName: String(data.schoolName || ''),
        gender: sanitizeGender(data.gender),
        phoneNumber: sanitizePhone(data.phoneNumber),
        photoUrl: String(data.photoUrl || ''),
        email,
        emailVerified,
        isAdmin,
        registrationSource: 'google',
        bestWpm: Number(data.bestWpm) || 0,
        avgAccuracy: Number(data.avgAccuracy) || 0,
        completedLessons: Number(data.completedLessons) || 0,
        totalSessions: Number(data.totalSessions) || 0,
        arcadeHighScore: Number(data.arcadeHighScore) || 0,
        uiLanguage: data.uiLanguage === 'en' ? 'en' : 'km',
        createdAtMs: safeTimestampMs(data.createdAt),
        lastActiveAtMs: safeTimestampMs(data.lastActiveAt),
      };
    })
  );

  const directRecords: AdminUserRecord[] = learnerDocs.docs.map((learnerSnap) => {
    const data = learnerSnap.data() as Record<string, unknown>;
    return {
      uid: learnerSnap.id,
      displayName: String(data.displayName || 'Learner'),
      schoolName: String(data.schoolName || ''),
      gender: sanitizeGender(data.gender),
      phoneNumber: sanitizePhone(data.phoneNumber),
      photoUrl: '',
      email: '',
      emailVerified: false,
      isAdmin: false,
      registrationSource: 'direct',
      bestWpm: Number(data.bestWpm) || 0,
      avgAccuracy: Number(data.avgAccuracy) || 0,
      completedLessons: Number(data.completedLessons) || 0,
      totalSessions: Number(data.totalSessions) || 0,
      arcadeHighScore: Number(data.arcadeHighScore) || 0,
      uiLanguage: data.uiLanguage === 'en' ? 'en' : 'km',
      createdAtMs: safeTimestampMs(data.createdAt),
      lastActiveAtMs: safeTimestampMs(data.lastActiveAt),
    };
  });

  const combined = [...googleRecords, ...directRecords].sort(
    (a, b) => b.lastActiveAtMs - a.lastActiveAtMs
  );

  return {
    totalServerCount: Math.max(usersServerCount + learnersServerCount, combined.length),
    users: combined,
  };
}

export async function deleteDirectLearnerRecord(learnerId: string): Promise<void> {
  const path = `learners/${learnerId}`;
  try {
    await deleteDoc(doc(db, 'learners', learnerId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
  try {
    await deleteDoc(doc(db, 'leaderboard', learnerId));
  } catch {
    // Non-fatal if leaderboard projection was not yet created
  }
}

export interface UpsertLeaderboardInput {
  entryId: string;
  displayName: string;
  schoolName?: string;
  source: 'google' | 'direct';
  bestWpm: number;
  avgAccuracy: number;
  completedLessons: number;
  totalSessions: number;
  arcadeHighScore: number;
}

/**
 * Writes a PII-free ranking projection to `/leaderboard/{entryId}`.
 * Never stores phoneNumber, email, gender, or photoUrl.
 */
export async function upsertCloudLeaderboardEntry(
  input: UpsertLeaderboardInput
): Promise<void> {
  const cleanId = input.entryId.trim();
  if (!/^[a-zA-Z0-9_\-]{1,128}$/.test(cleanId)) {
    throw new Error('Invalid leaderboard entry ID.');
  }

  const path = `leaderboard/${cleanId}`;
  const payload = {
    entryId: cleanId,
    displayName: (input.displayName?.trim() || 'Sela Typing Learner').slice(0, 100),
    schoolName: (input.schoolName || '').trim().slice(0, 120),
    source: input.source === 'direct' ? 'direct' : 'google',
    bestWpm: clampInt(input.bestWpm, 400),
    avgAccuracy: clampInt(input.avgAccuracy, 100),
    completedLessons: clampInt(input.completedLessons, 500),
    totalSessions: clampInt(input.totalSessions, 1_000_000),
    arcadeHighScore: clampInt(input.arcadeHighScore, 100_000_000),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'leaderboard', cleanId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Fetches up to 100 PII-free student ranking entries ordered by bestWpm.
 */
export async function fetchCloudLeaderboardEntries(): Promise<CloudLeaderboardEntry[]> {
  const path = 'leaderboard';
  try {
    const snap = await getDocs(
      query(collection(db, 'leaderboard'), orderBy('bestWpm', 'desc'), limit(100))
    );
    return snap.docs.map((docSnap) => {
      const data = docSnap.data() as Record<string, unknown>;
      return {
        entryId: String(data.entryId || docSnap.id),
        displayName: String(data.displayName || 'Learner'),
        schoolName: String(data.schoolName || ''),
        source: data.source === 'direct' ? 'direct' : 'google',
        bestWpm: Number(data.bestWpm) || 0,
        avgAccuracy: Number(data.avgAccuracy) || 0,
        completedLessons: Number(data.completedLessons) || 0,
        totalSessions: Number(data.totalSessions) || 0,
        arcadeHighScore: Number(data.arcadeHighScore) || 0,
        updatedAtMs: safeTimestampMs(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/**
 * Admin-triggered explicit publish of existing `/users` + `/learners` records into the
 * PII-free `/leaderboard` collection so previously registered students show up immediately.
 */
export async function publishAdminUsersToLeaderboard(
  records: AdminUserRecord[]
): Promise<number> {
  const bounded = records.slice(0, 200);
  let synced = 0;
  for (const record of bounded) {
    await upsertCloudLeaderboardEntry({
      entryId: record.uid,
      displayName: record.displayName,
      schoolName: record.schoolName,
      source: record.registrationSource === 'direct' ? 'direct' : 'google',
      bestWpm: record.bestWpm,
      avgAccuracy: record.avgAccuracy,
      completedLessons: record.completedLessons,
      totalSessions: record.totalSessions,
      arcadeHighScore: record.arcadeHighScore,
    });
    synced += 1;
  }
  return synced;
}

export async function grantAdminAccess(targetUid: string): Promise<void> {
  const actorUid = auth.currentUser?.uid;
  if (!actorUid) throw new Error('Must be signed in.');
  const path = `admins/${targetUid}`;
  try {
    await setDoc(doc(db, 'admins', targetUid), {
      uid: targetUid,
      grantedBy: actorUid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function revokeAdminAccess(targetUid: string): Promise<void> {
  const path = `admins/${targetUid}`;
  try {
    await deleteDoc(doc(db, 'admins', targetUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
