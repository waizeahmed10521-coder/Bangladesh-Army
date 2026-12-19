import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  browserPopupRedirectResolver,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  CURATED_NEWS,
  NewsArticle,
  NewsCategory,
  RecruitmentIntake,
} from './data/armyData';
import {
  auth,
  createGoogleProvider,
  db,
  handleFirestoreError,
  OperationType,
} from './firebase';
import { AboutView } from './components/AboutView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { Navbar, PageId } from './components/Navbar';
import { NewsView } from './components/NewsView';
import { BookmarkRecord, PortalView } from './components/PortalView';
import { RecruitmentView } from './components/RecruitmentView';

function BangladeshArmyApp() {
  const [activePage, setActivePage] = useState<PageId>('home');
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');
  const signInLockRef = useRef(false);

  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);
  const [preselectedIntake, setPreselectedIntake] = useState<RecruitmentIntake | null>(null);
  const [customBulletins, setCustomBulletins] = useState<NewsArticle[]>([]);
  const [bookmarks, setBookmarks] = useState<BookmarkRecord[]>([]);

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        setAuthError('');
        setSigningIn(false);
        signInLockRef.current = false;
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Load public bulletins
  const loadBulletins = useCallback(async () => {
    try {
      const snap = await getDocs(query(collection(db, 'bulletins'), limit(25)));
      const rows: NewsArticle[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        const bodyText = String(d.body || '');
        return {
          id: docSnap.id,
          referenceCode: String(d.referenceCode || 'ISPR-BUL'),
          title: String(d.title || 'Untitled Bulletin'),
          category: (d.category as NewsCategory) || 'Operations',
          publishedDate: String(d.publishedDate || ''),
          readTime: '2 min read',
          summary: String(d.summary || ''),
          body: bodyText.split(/\n+/).filter(Boolean),
          source: 'bulletin',
        };
      });
      setCustomBulletins(rows);
    } catch {
      // Public bulletin list stays empty gracefully if unavailable
    }
  }, []);

  useEffect(() => {
    void loadBulletins();
  }, [loadBulletins]);

  // Load user bookmarks when signed in
  const uid = user?.uid;
  const loadBookmarks = useCallback(async () => {
    if (!uid) {
      setBookmarks([]);
      return;
    }
    try {
      const q = query(
        collection(db, 'bookmarks'),
        where('userId', '==', uid),
        limit(50)
      );
      const snap = await getDocs(q);
      setBookmarks(
        snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            articleId: String(d.articleId),
            articleTitle: String(d.articleTitle),
            category: String(d.category),
            publishedDate: String(d.publishedDate),
          };
        })
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'bookmarks');
    }
  }, [uid]);

  useEffect(() => {
    if (authReady) {
      void loadBookmarks();
    }
  }, [authReady, loadBookmarks]);

  const allArticles = useMemo(
    () => [...customBulletins, ...CURATED_NEWS],
    [customBulletins]
  );

  const bookmarkedIds = useMemo(
    () => new Set(bookmarks.map((bm) => bm.articleId)),
    [bookmarks]
  );

  const handleSignIn = async () => {
    if (signInLockRef.current) return;
    signInLockRef.current = true;
    setAuthError('');
    setSigningIn(true);

    try {
      const provider = createGoogleProvider();
      const credential = await signInWithPopup(auth, provider, browserPopupRedirectResolver);
      setUser(credential.user);
      setAuthError('');
    } catch (error) {
      // In embedded previews, popup close can occasionally race with successful auth
      if (auth.currentUser) {
        setUser(auth.currentUser);
        setAuthError('');
        return;
      }

      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code || '')
          : '';
      console.error('Google Sign-In error:', code, error);

      if (code === 'auth/popup-closed-by-user') {
        setAuthError('Sign-in window was closed before completion. Please try again.');
      } else if (code === 'auth/cancelled-popup-request') {
        setAuthError('Previous sign-in window was interrupted. Click Sign In once to continue.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError(
          'Your browser blocked the sign-in popup. Allow popups for this site and try again.'
        );
      } else if (code === 'auth/unauthorized-domain') {
        setAuthError(
          `Sign-in is not yet authorized for domain "${window.location.hostname}".`
        );
      } else if (code === 'auth/network-request-failed') {
        setAuthError(
          'Network error while connecting to Google Sign-In. Check your connection and try again.'
        );
      } else if (code === 'auth/internal-error') {
        setAuthError(
          'The sign-in service had a temporary interruption. Please wait a moment and try again.'
        );
      } else if (code) {
        setAuthError(`Sign-in could not be completed (${code}). Please try again.`);
      } else {
        setAuthError('Sign-in could not be completed. Please try again.');
      }
    } finally {
      signInLockRef.current = false;
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    setAuthError('');
    setSigningIn(false);
    signInLockRef.current = false;
    try {
      await signOut(auth);
    } finally {
      setUser(null);
      setBookmarks([]);
    }
  };

  const handleToggleBookmark = async (article: NewsArticle) => {
    if (!user) {
      setActivePage('portal');
      return;
    }

    const existingBm = bookmarks.find((bm) => bm.articleId === article.id);
    try {
      if (existingBm) {
        await deleteDoc(doc(db, 'bookmarks', existingBm.id));
      } else {
        const bmId = `bm_${user.uid.slice(0, 12)}_${article.id.slice(0, 48)}`;
        await setDoc(doc(db, 'bookmarks', bmId), {
          userId: user.uid,
          articleId: article.id.slice(0, 80),
          articleTitle: article.title.slice(0, 160),
          category: article.category.slice(0, 40),
          publishedDate: article.publishedDate.slice(0, 40),
          createdAt: serverTimestamp(),
        });
      }
      await loadBookmarks();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'bookmarks');
    }
  };

  const handleRemoveBookmark = async (bookmarkId: string) => {
    try {
      await deleteDoc(doc(db, 'bookmarks', bookmarkId));
      await loadBookmarks();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `bookmarks/${bookmarkId}`);
    }
  };

  const handleSelectArticleFromHome = (article: NewsArticle) => {
    setSelectedArticle(article);
    setActivePage('news');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenBookmarkedArticle = (articleId: string) => {
    const found = allArticles.find((a) => a.id === articleId) || null;
    setSelectedArticle(found);
    setActivePage('news');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleApplyIntake = (intake: RecruitmentIntake) => {
    setPreselectedIntake(intake);
    setActivePage('portal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9F7] text-[#14201A]">
      <Navbar
        activePage={activePage}
        onNavigate={setActivePage}
        isAuthenticated={Boolean(user)}
      />

      <div className="flex-1">
        {activePage === 'home' && (
          <HomeView
            articles={allArticles}
            onNavigate={setActivePage}
            onSelectArticle={handleSelectArticleFromHome}
          />
        )}

        {activePage === 'news' && (
          <NewsView
            articles={allArticles}
            bookmarkedIds={bookmarkedIds}
            selectedArticle={selectedArticle}
            onSelectArticle={setSelectedArticle}
            onToggleBookmark={handleToggleBookmark}
            isAuthenticated={Boolean(user)}
            onRequireSignIn={() => setActivePage('portal')}
          />
        )}

        {activePage === 'recruitment' && (
          <RecruitmentView onApplyIntake={handleApplyIntake} />
        )}

        {activePage === 'about' && <AboutView />}

        {activePage === 'portal' && (
          <PortalView
            authReady={authReady}
            user={user}
            signingIn={signingIn}
            authError={authError}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            preselectedIntake={preselectedIntake}
            onClearPreselectedIntake={() => setPreselectedIntake(null)}
            bookmarks={bookmarks}
            onRemoveBookmark={handleRemoveBookmark}
            onOpenBookmarkedArticle={handleOpenBookmarkedArticle}
            customBulletins={customBulletins}
            onRefreshBulletins={loadBulletins}
          />
        )}
      </div>

      <Footer onNavigate={setActivePage} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BangladeshArmyApp />
    </ErrorBoundary>
  );
}
