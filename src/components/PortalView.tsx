import { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  Bookmark,
  CheckCircle2,
  FileText,
  Lock,
  LogOut,
  Plus,
  ShieldCheck,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import {
  APPLICATION_STATUS_LABELS,
  BANGLADESH_DISTRICTS,
  BMA_PARADE_IMAGE,
  CORPS_LIST,
  EDUCATION_LEVELS,
  HERO_IMAGE,
  NewsArticle,
  NewsCategory,
  RECRUITMENT_INTAKES,
  RecruitmentIntake,
} from '../data/armyData';
import {
  ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import { ArmyEmblem } from './ArmyEmblem';
import { SafeImage } from './SafeImage';

export interface BookmarkRecord {
  id: string;
  articleId: string;
  articleTitle: string;
  category: string;
  publishedDate: string;
}

interface ApplicationRecord {
  id: string;
  userId: string;
  referenceCode: string;
  intakeId: string;
  intakeTitle: string;
  fullName: string;
  email: string;
  phone: string;
  educationLevel: string;
  district: string;
  heightCm: string;
  statement: string;
  status: string;
  adminNote: string;
}

interface ProfileData {
  displayName: string;
  phone: string;
  district: string;
  education: string;
  preferredCorps: string;
}

interface PortalViewProps {
  authReady: boolean;
  user: User | null;
  signingIn: boolean;
  authError: string;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  preselectedIntake: RecruitmentIntake | null;
  onClearPreselectedIntake: () => void;
  bookmarks: BookmarkRecord[];
  onRemoveBookmark: (bookmarkId: string) => Promise<void>;
  onOpenBookmarkedArticle: (articleId: string) => void;
  customBulletins: NewsArticle[];
  onRefreshBulletins: () => Promise<void>;
}

type PortalTab = 'overview' | 'applications' | 'profile' | 'saved' | 'admin';

function generateRefCode(): string {
  const random = Math.floor(1000 + Math.random() * 9000);
  return `BA-2027-${random}`;
}

export function PortalView({
  authReady,
  user,
  signingIn,
  authError,
  onSignIn,
  onSignOut,
  preselectedIntake,
  onClearPreselectedIntake,
  bookmarks,
  onRemoveBookmark,
  onOpenBookmarkedArticle,
  customBulletins,
  onRefreshBulletins,
}: PortalViewProps) {
  const isAdmin = Boolean(user?.emailVerified && user.email === ADMIN_EMAIL);

  const [activeTab, setActiveTab] = useState<PortalTab>('overview');
  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [adminApplications, setAdminApplications] = useState<ApplicationRecord[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  // Profile state
  const [profileExists, setProfileExists] = useState(false);
  const [profile, setProfile] = useState<ProfileData>({
    displayName: '',
    phone: '',
    district: 'Dhaka',
    education: 'HSC / Equivalent',
    preferredCorps: CORPS_LIST[0].name,
  });
  const [savingProfile, setSavingProfile] = useState(false);

  // Application form state
  const [showNewAppForm, setShowNewAppForm] = useState(false);
  const [editingAppId, setEditingAppId] = useState<string | null>(null);
  const [appIntakeId, setAppIntakeId] = useState(RECRUITMENT_INTAKES[0].id);
  const [appFullName, setAppFullName] = useState('');
  const [appPhone, setAppPhone] = useState('');
  const [appEducation, setAppEducation] = useState<string>('HSC / Equivalent');
  const [appDistrict, setAppDistrict] = useState('Dhaka');
  const [appHeightCm, setAppHeightCm] = useState('168');
  const [appStatement, setAppStatement] = useState('');
  const [submittingApp, setSubmittingApp] = useState(false);

  // Admin bulletin form state
  const [bulletinTitle, setBulletinTitle] = useState('');
  const [bulletinCategory, setBulletinCategory] = useState<NewsCategory>('Operations');
  const [bulletinRef, setBulletinRef] = useState('ISPR-2027-001');
  const [bulletinSummary, setBulletinSummary] = useState('');
  const [bulletinBody, setBulletinBody] = useState('');
  const [publishingBulletin, setPublishingBulletin] = useState(false);

  // Admin review note drafts keyed by app id
  const [reviewDrafts, setReviewDrafts] = useState<
    Record<string, { status: string; adminNote: string }>
  >({});

  useEffect(() => {
    if (preselectedIntake) {
      setAppIntakeId(preselectedIntake.id);
      setEditingAppId(null);
      setShowNewAppForm(true);
      setActiveTab('applications');
      onClearPreselectedIntake();
    }
  }, [preselectedIntake, onClearPreselectedIntake]);

  const uid = user?.uid;

  useEffect(() => {
    if (!authReady || !uid || !user) return;

    let cancelled = false;
    const loadPortalRecords = async () => {
      setLoadingData(true);
      try {
        // Load own profile
        const profileRef = doc(db, 'users', uid);
        const profileSnap = await getDoc(profileRef);
        if (!cancelled) {
          if (profileSnap.exists()) {
            const d = profileSnap.data();
            setProfileExists(true);
            const loaded = {
              displayName: String(d.displayName || user.displayName || ''),
              phone: String(d.phone || ''),
              district: String(d.district || 'Dhaka'),
              education: String(d.education || 'HSC / Equivalent'),
              preferredCorps: String(d.preferredCorps || CORPS_LIST[0].name),
            };
            setProfile(loaded);
            setAppFullName((prev) => prev || loaded.displayName);
            setAppPhone((prev) => prev || loaded.phone);
            setAppDistrict(loaded.district);
            setAppEducation(loaded.education);
          } else {
            setProfileExists(false);
            const fallbackName = (user.displayName || user.email?.split('@')[0] || 'Applicant').slice(
              0,
              100
            );
            setProfile((prev) => ({ ...prev, displayName: fallbackName }));
            setAppFullName((prev) => prev || fallbackName);
          }
        }

        // Load own applications
        const ownQuery = query(
          collection(db, 'applications'),
          where('userId', '==', uid),
          limit(50)
        );
        const appSnap = await getDocs(ownQuery);
        if (!cancelled) {
          const rows: ApplicationRecord[] = appSnap.docs.map((docSnap) => {
            const d = docSnap.data();
            return {
              id: docSnap.id,
              userId: String(d.userId),
              referenceCode: String(d.referenceCode),
              intakeId: String(d.intakeId),
              intakeTitle: String(d.intakeTitle),
              fullName: String(d.fullName),
              email: String(d.email),
              phone: String(d.phone),
              educationLevel: String(d.educationLevel),
              district: String(d.district),
              heightCm: String(d.heightCm),
              statement: String(d.statement),
              status: String(d.status),
              adminNote: String(d.adminNote || ''),
            };
          });
          setApplications(rows);
        }

        // Load all applications if admin
        if (isAdmin) {
          const allQuery = query(collection(db, 'applications'), limit(50));
          const allSnap = await getDocs(allQuery);
          if (!cancelled) {
            const allRows: ApplicationRecord[] = allSnap.docs.map((docSnap) => {
              const d = docSnap.data();
              return {
                id: docSnap.id,
                userId: String(d.userId),
                referenceCode: String(d.referenceCode),
                intakeId: String(d.intakeId),
                intakeTitle: String(d.intakeTitle),
                fullName: String(d.fullName),
                email: String(d.email),
                phone: String(d.phone),
                educationLevel: String(d.educationLevel),
                district: String(d.district),
                heightCm: String(d.heightCm),
                statement: String(d.statement),
                status: String(d.status),
                adminNote: String(d.adminNote || ''),
              };
            });
            setAdminApplications(allRows);
            const draftMap: Record<string, { status: string; adminNote: string }> = {};
            allRows.forEach((row) => {
              draftMap[row.id] = { status: row.status, adminNote: row.adminNote };
            });
            setReviewDrafts(draftMap);
          }
        }
      } catch (error) {
        if (!cancelled) {
          setFeedback({
            type: 'error',
            text: 'Could not load portal records right now. Please try again.',
          });
        }
        handleFirestoreError(error, OperationType.LIST, 'applications');
      } finally {
        if (!cancelled) setLoadingData(false);
      }
    };

    void loadPortalRecords();
    return () => {
      cancelled = true;
    };
  }, [authReady, uid, isAdmin, user]);

  const reloadApplications = async () => {
    if (!uid) return;
    try {
      const ownQuery = query(
        collection(db, 'applications'),
        where('userId', '==', uid),
        limit(50)
      );
      const snap = await getDocs(ownQuery);
      setApplications(
        snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            userId: String(d.userId),
            referenceCode: String(d.referenceCode),
            intakeId: String(d.intakeId),
            intakeTitle: String(d.intakeTitle),
            fullName: String(d.fullName),
            email: String(d.email),
            phone: String(d.phone),
            educationLevel: String(d.educationLevel),
            district: String(d.district),
            heightCm: String(d.heightCm),
            statement: String(d.statement),
            status: String(d.status),
            adminNote: String(d.adminNote || ''),
          };
        })
      );

      if (isAdmin) {
        const allSnap = await getDocs(query(collection(db, 'applications'), limit(50)));
        const allRows = allSnap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            userId: String(d.userId),
            referenceCode: String(d.referenceCode),
            intakeId: String(d.intakeId),
            intakeTitle: String(d.intakeTitle),
            fullName: String(d.fullName),
            email: String(d.email),
            phone: String(d.phone),
            educationLevel: String(d.educationLevel),
            district: String(d.district),
            heightCm: String(d.heightCm),
            statement: String(d.statement),
            status: String(d.status),
            adminNote: String(d.adminNote || ''),
          };
        });
        setAdminApplications(allRows);
        const draftMap: Record<string, { status: string; adminNote: string }> = {};
        allRows.forEach((row) => {
          draftMap[row.id] = { status: row.status, adminNote: row.adminNote };
        });
        setReviewDrafts(draftMap);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'applications');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setFeedback(null);

    const trimmedName = profile.displayName.trim().slice(0, 100);
    const trimmedPhone = profile.phone.trim().slice(0, 24);
    const trimmedDistrict = profile.district.trim().slice(0, 80);
    const trimmedEducation = profile.education.trim().slice(0, 120);
    const trimmedCorps = profile.preferredCorps.trim().slice(0, 80);

    if (trimmedName.length < 2) {
      setFeedback({ type: 'error', text: 'Full name must be at least 2 characters.' });
      return;
    }

    setSavingProfile(true);
    try {
      const ref = doc(db, 'users', user.uid);
      if (profileExists) {
        await updateDoc(ref, {
          displayName: trimmedName,
          phone: trimmedPhone,
          district: trimmedDistrict,
          education: trimmedEducation,
          preferredCorps: trimmedCorps,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(ref, {
          uid: user.uid,
          displayName: trimmedName,
          email: user.email || '',
          phone: trimmedPhone,
          district: trimmedDistrict,
          education: trimmedEducation,
          preferredCorps: trimmedCorps,
          role: 'applicant',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setProfileExists(true);
      }
      setFeedback({ type: 'success', text: 'Your portal profile has been saved securely.' });
    } catch (error) {
      setFeedback({ type: 'error', text: 'Unable to save profile changes. Please try again.' });
      handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.email) return;
    setFeedback(null);

    const fullName = appFullName.trim().slice(0, 100);
    const phone = appPhone.trim().slice(0, 24);
    const district = appDistrict.trim().slice(0, 80);
    const heightCm = appHeightCm.trim().slice(0, 10);
    const statement = appStatement.trim().slice(0, 1200);

    if (fullName.length < 2) {
      setFeedback({ type: 'error', text: 'Please enter your full legal name.' });
      return;
    }
    if (phone.length < 7) {
      setFeedback({ type: 'error', text: 'Please enter a valid contact phone number.' });
      return;
    }
    if (district.length < 2) {
      setFeedback({ type: 'error', text: 'Please select your permanent district.' });
      return;
    }

    const selectedIntake =
      RECRUITMENT_INTAKES.find((item) => item.id === appIntakeId) || RECRUITMENT_INTAKES[0];

    setSubmittingApp(true);
    try {
      if (editingAppId) {
        await updateDoc(doc(db, 'applications', editingAppId), {
          fullName,
          phone,
          educationLevel: appEducation,
          district,
          heightCm,
          statement,
          updatedAt: serverTimestamp(),
        });
        setFeedback({ type: 'success', text: 'Application draft updated successfully.' });
      } else {
        const docId = `app_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
        await setDoc(doc(db, 'applications', docId), {
          userId: user.uid,
          referenceCode: generateRefCode(),
          intakeId: selectedIntake.id,
          intakeTitle: selectedIntake.title.slice(0, 120),
          fullName,
          email: user.email,
          phone,
          educationLevel: appEducation,
          district,
          heightCm,
          statement,
          status: 'submitted',
          adminNote: '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setFeedback({
          type: 'success',
          text: 'Application submitted and saved to your secure portal record.',
        });
      }

      setShowNewAppForm(false);
      setEditingAppId(null);
      setAppStatement('');
      await reloadApplications();
    } catch (error) {
      setFeedback({ type: 'error', text: 'Could not submit application. Please verify fields.' });
      handleFirestoreError(error, OperationType.WRITE, 'applications');
    } finally {
      setSubmittingApp(false);
    }
  };

  const handleEditApplication = (app: ApplicationRecord) => {
    setEditingAppId(app.id);
    setAppIntakeId(app.intakeId);
    setAppFullName(app.fullName);
    setAppPhone(app.phone);
    setAppEducation(app.educationLevel);
    setAppDistrict(app.district);
    setAppHeightCm(app.heightCm);
    setAppStatement(app.statement);
    setShowNewAppForm(true);
    setFeedback(null);
  };

  const handleWithdrawApplication = async (appId: string) => {
    setFeedback(null);
    try {
      await updateDoc(doc(db, 'applications', appId), {
        status: 'withdrawn',
        updatedAt: serverTimestamp(),
      });
      setFeedback({ type: 'success', text: 'Application status updated to withdrawn.' });
      await reloadApplications();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `applications/${appId}`);
    }
  };

  const handleDeleteWithdrawn = async (appId: string) => {
    setFeedback(null);
    try {
      await deleteDoc(doc(db, 'applications', appId));
      setFeedback({ type: 'success', text: 'Withdrawn application removed.' });
      await reloadApplications();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `applications/${appId}`);
    }
  };

  const handleAdminUpdateApplication = async (appId: string) => {
    const draft = reviewDrafts[appId];
    if (!draft) return;
    setFeedback(null);
    try {
      await updateDoc(doc(db, 'applications', appId), {
        status: draft.status,
        adminNote: draft.adminNote.trim().slice(0, 500),
        updatedAt: serverTimestamp(),
      });
      setFeedback({ type: 'success', text: 'Candidate review status updated.' });
      await reloadApplications();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `applications/${appId}`);
    }
  };

  const handlePublishBulletin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setFeedback(null);

    const title = bulletinTitle.trim().slice(0, 140);
    const referenceCode = bulletinRef.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 32);
    const summary = bulletinSummary.trim().slice(0, 320);
    const body = bulletinBody.trim().slice(0, 4000);

    if (title.length < 4 || referenceCode.length < 4 || summary.length < 10 || body.length < 20) {
      setFeedback({
        type: 'error',
        text: 'Please complete title, reference code (letters/numbers/hyphens), summary, and full body.',
      });
      return;
    }

    setPublishingBulletin(true);
    try {
      const id = `bul_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
      const dateStr = new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
      await setDoc(doc(db, 'bulletins', id), {
        title,
        category: bulletinCategory,
        referenceCode,
        summary,
        body,
        authorId: user.uid,
        publishedDate: dateStr,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setBulletinTitle('');
      setBulletinSummary('');
      setBulletinBody('');
      setFeedback({
        type: 'success',
        text: 'New bulletin published to the public News Updates archive.',
      });
      await onRefreshBulletins();
    } catch (error) {
      setFeedback({ type: 'error', text: 'Unable to publish bulletin.' });
      handleFirestoreError(error, OperationType.CREATE, 'bulletins');
    } finally {
      setPublishingBulletin(false);
    }
  };

  const handleDeleteBulletin = async (bulletinId: string) => {
    try {
      await deleteDoc(doc(db, 'bulletins', bulletinId));
      setFeedback({ type: 'success', text: 'Bulletin removed from archive.' });
      await onRefreshBulletins();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `bulletins/${bulletinId}`);
    }
  };

  // Unauthenticated Gateway
  if (!authReady) {
    return (
      <main className="max-w-3xl mx-auto px-5 sm:px-8 py-24 text-center">
        <p className="text-sm text-[#526058]">Verifying portal session...</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-20">
        <div className="max-w-5xl mx-auto bg-white border border-[#DCE2DD] grid grid-cols-1 lg:grid-cols-12 items-stretch overflow-hidden">
          <div className="lg:col-span-6 relative min-h-[260px] bg-[#102019]">
            <SafeImage
              src={BMA_PARADE_IMAGE}
              alt="Bangladesh Military Academy cadets marching in ceremonial parade"
              className="w-full h-full object-cover"
              fallbackTitle="Bangladesh Army Secure Portal"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0D1A14]/85 via-[#0D1A14]/35 to-transparent"
            />
            <div className="absolute bottom-6 left-6 right-6 text-white">
              <p className="font-bengali text-sm text-[#F0DFAB] mb-1">
                বাংলাদেশ সেনাবাহিনী
              </p>
              <p className="text-xs text-[#DCE4DF] leading-relaxed">
                Authorized applicant tracking, profile records, and verified official bulletins.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center">
            <div className="flex items-center gap-3 mb-6">
              <ArmyEmblem className="w-12 h-12 shrink-0" />
              <div>
                <p className="text-xs font-medium text-[#526058]">Bangladesh Army</p>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#14201A]">
                  Secure Portal Access
                </h1>
              </div>
            </div>

            <p className="text-sm sm:text-base text-[#526058] leading-relaxed mb-6">
              Sign in with your verified Google account to submit recruitment applications, track
              review status, save official circulars, and manage your private applicant profile.
            </p>

            <div className="border-y border-[#E5EAE6] py-5 mb-7 space-y-3 text-xs sm:text-sm text-[#394740]">
              <div className="flex items-start gap-2.5">
                <Lock className="w-4 h-4 text-[#0B4F35] shrink-0 mt-0.5" />
                <span>Private records are strictly isolated to your verified account ID.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#0B4F35] shrink-0 mt-0.5" />
                <span>Application submissions receive an instant tracking reference code.</span>
              </div>
            </div>

            {authError && (
              <div className="mb-5 p-3.5 bg-[#FDF5F5] border border-[#EAC6C8] text-xs sm:text-sm text-[#991B22]">
                {authError}
              </div>
            )}

            <button
              onClick={() => void onSignIn()}
              disabled={signingIn}
              className="w-full py-3 px-6 bg-[#0B4F35] hover:bg-[#083D29] text-white text-sm font-semibold transition-colors disabled:opacity-60"
            >
              {signingIn ? 'Signing in...' : 'Sign In with Google'}
            </button>

            <p className="mt-4 text-xs text-[#6B7A72] text-center">
              No unofficial fees or third-party agents are authorized for portal access.
            </p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-14 space-y-8">
      {/* Portal Header */}
      <div className="relative bg-[#102019] text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 overflow-hidden">
        <div className="absolute inset-0 opacity-25 pointer-events-none">
          <SafeImage
            src={HERO_IMAGE}
            alt="Bangladesh Army parade ground background"
            className="w-full h-full object-cover object-center"
            fallbackTitle=""
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0D1A14]/95 via-[#0D1A14]/80 to-[#0D1A14]/65 pointer-events-none"
        />
        <div className="relative z-10 flex items-center gap-4">
          <ArmyEmblem className="w-12 h-12 shrink-0" />
          <div>
            <p className="text-xs text-[#E6C97A] font-medium mb-1">
              {isAdmin ? 'Portal Administrator' : 'Verified Applicant Account'}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
              {profile.displayName || user.displayName || 'Portal Member'}
            </h1>
            <p className="text-xs text-[#C6D2CB] font-mono mt-1">{user.email}</p>
          </div>
        </div>

        <button
          onClick={() => void onSignOut()}
          className="relative z-10 inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium border border-white/25 text-white hover:bg-white/10 transition-colors self-start sm:self-center whitespace-nowrap shrink-0"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`p-4 border text-sm flex items-center justify-between gap-4 ${
            feedback.type === 'success'
              ? 'bg-[#F0F7F4] border-[#B6D6C6] text-[#0B4F35]'
              : 'bg-[#FDF5F5] border-[#EAC6C8] text-[#991B22]'
          }`}
        >
          <span className="font-medium">{feedback.text}</span>
          <button
            onClick={() => setFeedback(null)}
            className="text-xs underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Portal sections"
        className="flex flex-wrap gap-1 p-1 bg-[#EAEFED] w-fit"
      >
        {[
          { id: 'overview' as PortalTab, label: 'Overview', icon: ShieldCheck },
          { id: 'applications' as PortalTab, label: 'Applications', icon: FileText },
          { id: 'profile' as PortalTab, label: 'Profile', icon: UserIcon },
          { id: 'saved' as PortalTab, label: `Saved (${bookmarks.length})`, icon: Bookmark },
          ...(isAdmin ? [{ id: 'admin' as PortalTab, label: 'Admin Review', icon: Lock }] : []),
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-white text-[#0B4F35] shadow-sm font-semibold'
                  : 'text-[#526058] hover:text-[#14201A]'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {loadingData ? (
        <div className="bg-white border border-[#DCE2DD] p-10 text-center text-sm text-[#526058]">
          Loading your secure portal records...
        </div>
      ) : (
        <>
          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="bg-white border border-[#DCE2DD] p-6">
                  <p className="text-xs text-[#526058] mb-2">Submitted Applications</p>
                  <div className="font-mono text-3xl font-semibold text-[#0B4F35] tabular-nums">
                    {applications.length}
                  </div>
                </div>
                <div className="bg-white border border-[#DCE2DD] p-6">
                  <p className="text-xs text-[#526058] mb-2">Saved Notices</p>
                  <div className="font-mono text-3xl font-semibold text-[#14201A] tabular-nums">
                    {bookmarks.length}
                  </div>
                </div>
                <div className="bg-white border border-[#DCE2DD] p-6">
                  <p className="text-xs text-[#526058] mb-2">Profile Status</p>
                  <div className="text-xl font-semibold text-[#14201A]">
                    {profileExists ? 'Complete' : 'Setup Needed'}
                  </div>
                </div>
              </div>

              <div className="bg-white border border-[#DCE2DD] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#14201A] mb-2">
                    Ready to Submit an Application?
                  </h2>
                  <p className="text-sm text-[#526058] max-w-xl">
                    Select any open 2026–2027 intake, enter your contact and education details, and
                    receive a personal tracking reference code stored privately under your account.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setEditingAppId(null);
                    setShowNewAppForm(true);
                    setActiveTab('applications');
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0B4F35] hover:bg-[#083D29] text-white text-sm font-semibold whitespace-nowrap shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  New Application
                </button>
              </div>
            </div>
          )}

          {/* APPLICATIONS TAB */}
          {activeTab === 'applications' && (
            <div className="space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-display text-2xl font-bold text-[#14201A]">
                  My Recruitment Applications
                </h2>
                <button
                  onClick={() => {
                    setEditingAppId(null);
                    setShowNewAppForm((prev) => !prev);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0B4F35] hover:bg-[#083D29] text-white text-sm font-medium whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  {showNewAppForm ? 'Cancel Form' : 'New Application'}
                </button>
              </div>

              {showNewAppForm && (
                <form
                  onSubmit={(e) => void handleSubmitApplication(e)}
                  className="bg-white border border-[#DCE2DD] p-6 sm:p-8 space-y-5"
                >
                  <h3 className="font-display text-xl font-bold text-[#14201A]">
                    {editingAppId ? 'Update Application Draft' : 'Submit Recruitment Application'}
                  </h3>

                  <div>
                    <label
                      htmlFor="app-intake"
                      className="block text-xs font-semibold text-[#14201A] mb-1.5"
                    >
                      Target Intake
                    </label>
                    <select
                      id="app-intake"
                      value={appIntakeId}
                      disabled={Boolean(editingAppId)}
                      onChange={(e) => setAppIntakeId(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD4CD] disabled:bg-[#F3F5F3]"
                    >
                      {RECRUITMENT_INTAKES.map((intake) => (
                        <option key={intake.id} value={intake.id}>
                          {intake.circularCode} — {intake.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="app-name"
                        className="block text-xs font-semibold text-[#14201A] mb-1.5"
                      >
                        Full Name
                      </label>
                      <input
                        id="app-name"
                        type="text"
                        required
                        maxLength={100}
                        value={appFullName}
                        onChange={(e) => setAppFullName(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD4CD]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="app-phone"
                        className="block text-xs font-semibold text-[#14201A] mb-1.5"
                      >
                        Mobile Number
                      </label>
                      <input
                        id="app-phone"
                        type="tel"
                        required
                        maxLength={24}
                        placeholder="+880 17XX-XXXXXX"
                        value={appPhone}
                        onChange={(e) => setAppPhone(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD4CD]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label
                        htmlFor="app-edu"
                        className="block text-xs font-semibold text-[#14201A] mb-1.5"
                      >
                        Education Level
                      </label>
                      <select
                        id="app-edu"
                        value={appEducation}
                        onChange={(e) => setAppEducation(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD4CD]"
                      >
                        {EDUCATION_LEVELS.map((lvl) => (
                          <option key={lvl} value={lvl}>
                            {lvl}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="app-district"
                        className="block text-xs font-semibold text-[#14201A] mb-1.5"
                      >
                        Home District
                      </label>
                      <select
                        id="app-district"
                        value={appDistrict}
                        onChange={(e) => setAppDistrict(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD4CD]"
                      >
                        {BANGLADESH_DISTRICTS.map((dist) => (
                          <option key={dist} value={dist}>
                            {dist}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="app-height"
                        className="block text-xs font-semibold text-[#14201A] mb-1.5"
                      >
                        Height (cm)
                      </label>
                      <input
                        id="app-height"
                        type="text"
                        maxLength={10}
                        value={appHeightCm}
                        onChange={(e) => setAppHeightCm(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD4CD] tabular-nums"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="app-statement"
                      className="block text-xs font-semibold text-[#14201A] mb-1.5"
                    >
                      Statement of Motivation (Optional)
                    </label>
                    <textarea
                      id="app-statement"
                      rows={3}
                      maxLength={1200}
                      value={appStatement}
                      onChange={(e) => setAppStatement(e.target.value)}
                      placeholder="Briefly describe why you wish to serve in the Bangladesh Army."
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD4CD]"
                    />
                  </div>

                  <div className="flex items-center gap-4">
                    <button
                      type="submit"
                      disabled={submittingApp}
                      className="px-6 py-2.5 bg-[#0B4F35] hover:bg-[#083D29] text-white text-sm font-semibold disabled:opacity-60"
                    >
                      {submittingApp
                        ? 'Saving...'
                        : editingAppId
                        ? 'Save Updates'
                        : 'Submit Application'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowNewAppForm(false);
                        setEditingAppId(null);
                      }}
                      className="text-sm text-[#526058] hover:text-[#14201A]"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {applications.length === 0 ? (
                <div className="bg-white border border-[#DCE2DD] p-10 text-center">
                  <p className="text-base font-medium text-[#14201A] mb-1">
                    No applications submitted yet
                  </p>
                  <p className="text-sm text-[#526058]">
                    Use the button above to create a tracked recruitment application.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {applications.map((app) => {
                    const statusMeta = APPLICATION_STATUS_LABELS[app.status] || {
                      label: app.status,
                      className: 'text-[#4B5851] bg-[#ECEFED]',
                    };
                    const canWithdraw = ['submitted', 'under_review', 'shortlisted'].includes(
                      app.status
                    );
                    return (
                      <div key={app.id} className="bg-white border border-[#DCE2DD] p-6">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-[#526058] mb-1">
                              <span className="font-mono font-semibold text-[#0B4F35]">
                                {app.referenceCode}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{app.district}</span>
                              <span aria-hidden="true">·</span>
                              <span>{app.educationLevel}</span>
                            </div>
                            <h3 className="font-display text-xl font-bold text-[#14201A]">
                              {app.intakeTitle}
                            </h3>
                          </div>
                          <span
                            className={`inline-block text-xs font-semibold px-2.5 py-1 whitespace-nowrap ${statusMeta.className}`}
                          >
                            {statusMeta.label}
                          </span>
                        </div>

                        {app.statement && (
                          <p className="text-sm text-[#526058] leading-relaxed mb-4">
                            {app.statement}
                          </p>
                        )}

                        {app.adminNote && (
                          <div className="mb-4 p-3 bg-[#F3F6F4] border border-[#DCE2DD] text-xs sm:text-sm text-[#14201A]">
                            <span className="font-semibold">Reviewer Note:</span> {app.adminNote}
                          </div>
                        )}

                        <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-[#ECEFED] text-xs sm:text-sm">
                          {app.status === 'submitted' && (
                            <button
                              onClick={() => handleEditApplication(app)}
                              className="font-semibold text-[#0B4F35] hover:underline"
                            >
                              Edit Details
                            </button>
                          )}
                          {canWithdraw && (
                            <button
                              onClick={() => void handleWithdrawApplication(app.id)}
                              className="text-[#991B22] hover:underline"
                            >
                              Withdraw Application
                            </button>
                          )}
                          {app.status === 'withdrawn' && (
                            <button
                              onClick={() => void handleDeleteWithdrawn(app.id)}
                              className="inline-flex items-center gap-1 text-[#526058] hover:text-[#991B22]"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Remove Record
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* PROFILE TAB */}
          {activeTab === 'profile' && (
            <form
              onSubmit={(e) => void handleSaveProfile(e)}
              className="bg-white border border-[#DCE2DD] p-6 sm:p-8 max-w-2xl space-y-5"
            >
              <div>
                <h2 className="font-display text-2xl font-bold text-[#14201A] mb-1">
                  Private Applicant Profile
                </h2>
                <p className="text-xs sm:text-sm text-[#526058]">
                  Stored privately under your account UID. Only you and authorized reviewers may
                  access these details.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="prof-name"
                    className="block text-xs font-semibold text-[#14201A] mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="prof-name"
                    type="text"
                    required
                    maxLength={100}
                    value={profile.displayName}
                    onChange={(e) => setProfile({ ...profile, displayName: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD4CD]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="prof-phone"
                    className="block text-xs font-semibold text-[#14201A] mb-1.5"
                  >
                    Mobile Number
                  </label>
                  <input
                    id="prof-phone"
                    type="tel"
                    maxLength={24}
                    value={profile.phone}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD4CD]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="prof-district"
                    className="block text-xs font-semibold text-[#14201A] mb-1.5"
                  >
                    Home District
                  </label>
                  <select
                    id="prof-district"
                    value={profile.district}
                    onChange={(e) => setProfile({ ...profile, district: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD4CD]"
                  >
                    {BANGLADESH_DISTRICTS.map((dist) => (
                      <option key={dist} value={dist}>
                        {dist}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="prof-edu"
                    className="block text-xs font-semibold text-[#14201A] mb-1.5"
                  >
                    Highest Education
                  </label>
                  <select
                    id="prof-edu"
                    value={profile.education}
                    onChange={(e) => setProfile({ ...profile, education: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD4CD]"
                  >
                    {EDUCATION_LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="prof-corps"
                  className="block text-xs font-semibold text-[#14201A] mb-1.5"
                >
                  Preferred Corps or Service
                </label>
                <select
                  id="prof-corps"
                  value={profile.preferredCorps}
                  onChange={(e) => setProfile({ ...profile, preferredCorps: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD4CD]"
                >
                  {CORPS_LIST.map((corps) => (
                    <option key={corps.name} value={corps.name}>
                      {corps.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#0B4F35] hover:bg-[#083D29] text-white text-sm font-semibold disabled:opacity-60"
              >
                <CheckCircle2 className="w-4 h-4" />
                {savingProfile ? 'Saving...' : 'Save Profile'}
              </button>
            </form>
          )}

          {/* SAVED NOTICES TAB */}
          {activeTab === 'saved' && (
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-bold text-[#14201A]">
                Saved News & Official Circulars
              </h2>
              {bookmarks.length === 0 ? (
                <div className="bg-white border border-[#DCE2DD] p-10 text-center text-sm text-[#526058]">
                  You have not saved any dispatches yet. Click “Save” on any article in the News
                  Updates tab.
                </div>
              ) : (
                <div className="bg-white border border-[#DCE2DD] divide-y divide-[#E5EAE6]">
                  {bookmarks.map((bm) => (
                    <div
                      key={bm.id}
                      className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div>
                        <div className="text-xs text-[#526058] mb-1">
                          <span className="font-medium text-[#0B4F35]">{bm.category}</span>
                          <span aria-hidden="true" className="mx-2">
                            ·
                          </span>
                          <span className="font-mono">{bm.publishedDate}</span>
                        </div>
                        <button
                          onClick={() => onOpenBookmarkedArticle(bm.articleId)}
                          className="text-left font-display text-lg font-bold text-[#14201A] hover:text-[#0B4F35]"
                        >
                          {bm.articleTitle}
                        </button>
                      </div>
                      <button
                        onClick={() => void onRemoveBookmark(bm.id)}
                        className="text-xs font-medium text-[#991B22] hover:underline self-start sm:self-center whitespace-nowrap"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ADMIN REVIEW TAB */}
          {activeTab === 'admin' && isAdmin && (
            <div className="space-y-12">
              {/* Publish Bulletin */}
              <form
                onSubmit={(e) => void handlePublishBulletin(e)}
                className="bg-white border border-[#DCE2DD] p-6 sm:p-8 space-y-4"
              >
                <h2 className="font-display text-2xl font-bold text-[#14201A]">
                  Publish Public News Bulletin
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="bul-title"
                      className="block text-xs font-semibold text-[#14201A] mb-1.5"
                    >
                      Bulletin Headline
                    </label>
                    <input
                      id="bul-title"
                      type="text"
                      required
                      maxLength={140}
                      value={bulletinTitle}
                      onChange={(e) => setBulletinTitle(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-[#CBD4CD]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="bul-ref"
                      className="block text-xs font-semibold text-[#14201A] mb-1.5"
                    >
                      Reference Code
                    </label>
                    <input
                      id="bul-ref"
                      type="text"
                      required
                      maxLength={32}
                      value={bulletinRef}
                      onChange={(e) => setBulletinRef(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm font-mono border border-[#CBD4CD]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label
                      htmlFor="bul-cat"
                      className="block text-xs font-semibold text-[#14201A] mb-1.5"
                    >
                      Category
                    </label>
                    <select
                      id="bul-cat"
                      value={bulletinCategory}
                      onChange={(e) => setBulletinCategory(e.target.value as NewsCategory)}
                      className="w-full px-3.5 py-2 text-sm border border-[#CBD4CD]"
                    >
                      <option value="Operations">Operations</option>
                      <option value="Peacekeeping">Peacekeeping</option>
                      <option value="Disaster Relief">Disaster Relief</option>
                      <option value="Training">Training</option>
                      <option value="Circulars">Circulars</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="bul-summary"
                      className="block text-xs font-semibold text-[#14201A] mb-1.5"
                    >
                      Short Summary
                    </label>
                    <input
                      id="bul-summary"
                      type="text"
                      required
                      maxLength={320}
                      value={bulletinSummary}
                      onChange={(e) => setBulletinSummary(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-[#CBD4CD]"
                    />
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="bul-body"
                    className="block text-xs font-semibold text-[#14201A] mb-1.5"
                  >
                    Full Dispatch Body
                  </label>
                  <textarea
                    id="bul-body"
                    rows={4}
                    required
                    maxLength={4000}
                    value={bulletinBody}
                    onChange={(e) => setBulletinBody(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-[#CBD4CD]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={publishingBulletin}
                  className="px-6 py-2.5 bg-[#0B4F35] hover:bg-[#083D29] text-white text-sm font-semibold disabled:opacity-60"
                >
                  {publishingBulletin ? 'Publishing...' : 'Publish Bulletin'}
                </button>

                {customBulletins.length > 0 && (
                  <div className="pt-5 border-t border-[#E5EAE6] space-y-2">
                    <p className="text-xs font-semibold text-[#526058]">
                      Published Portal Bulletins ({customBulletins.length})
                    </p>
                    {customBulletins.map((b) => (
                      <div
                        key={b.id}
                        className="flex items-center justify-between gap-4 text-xs sm:text-sm py-2 border-b border-[#F0F2F0] last:border-b-0"
                      >
                        <span className="truncate font-medium text-[#14201A]">
                          <span className="font-mono text-[#0B4F35] mr-2">{b.referenceCode}</span>
                          {b.title}
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleDeleteBulletin(b.id)}
                          className="text-[#991B22] hover:underline shrink-0"
                        >
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </form>

              {/* Review Applications */}
              <div className="space-y-4">
                <h2 className="font-display text-2xl font-bold text-[#14201A]">
                  Candidate Application Queue ({adminApplications.length})
                </h2>
                {adminApplications.length === 0 ? (
                  <div className="bg-white border border-[#DCE2DD] p-8 text-sm text-[#526058]">
                    No recruitment applications have been submitted yet.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {adminApplications.map((app) => {
                      const draft = reviewDrafts[app.id] || {
                        status: app.status,
                        adminNote: app.adminNote,
                      };
                      return (
                        <div key={app.id} className="bg-white border border-[#DCE2DD] p-6 space-y-4">
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div>
                              <div className="font-mono text-xs text-[#0B4F35] mb-1">
                                {app.referenceCode} · {app.email} · {app.phone}
                              </div>
                              <h3 className="text-base font-semibold text-[#14201A]">
                                {app.fullName} — {app.intakeTitle}
                              </h3>
                              <p className="text-xs text-[#526058] mt-1">
                                {app.district} · {app.educationLevel} · {app.heightCm} cm
                              </p>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                            <div className="sm:col-span-3">
                              <label className="block text-xs font-semibold text-[#14201A] mb-1">
                                Status
                              </label>
                              <select
                                value={draft.status}
                                onChange={(e) =>
                                  setReviewDrafts((prev) => ({
                                    ...prev,
                                    [app.id]: { ...draft, status: e.target.value },
                                  }))
                                }
                                className="w-full px-3 py-2 text-xs sm:text-sm border border-[#CBD4CD]"
                              >
                                <option value="submitted">Submitted</option>
                                <option value="under_review">Under Review</option>
                                <option value="shortlisted">Shortlisted</option>
                                <option value="approved">Approved</option>
                                <option value="declined">Declined</option>
                                <option value="withdrawn">Withdrawn</option>
                              </select>
                            </div>
                            <div className="sm:col-span-7">
                              <label className="block text-xs font-semibold text-[#14201A] mb-1">
                                Reviewer Note
                              </label>
                              <input
                                type="text"
                                maxLength={500}
                                value={draft.adminNote}
                                onChange={(e) =>
                                  setReviewDrafts((prev) => ({
                                    ...prev,
                                    [app.id]: { ...draft, adminNote: e.target.value },
                                  }))
                                }
                                placeholder="Add board instruction or note"
                                className="w-full px-3 py-2 text-xs sm:text-sm border border-[#CBD4CD]"
                              />
                            </div>
                            <div className="sm:col-span-2">
                              <button
                                onClick={() => void handleAdminUpdateApplication(app.id)}
                                className="w-full py-2 px-3 bg-[#0B4F35] hover:bg-[#083D29] text-white text-xs sm:text-sm font-medium"
                              >
                                Update
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </main>
  );
}
