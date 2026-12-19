import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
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
import { auth, db, googleProvider, handleFirestoreError, OperationType } from './firebase';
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

  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);
  const [preselectedIntake, setPreselectedIntake] = useState<RecruitmentIntake | null>(null);
  const [customBulletins, setCustomBulletins] = useState<NewsArticle[]>([]);
  const [bookmarks, setBookmarks] = useState<BookmarkRecord[]>([]);

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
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
    setAuthError('');
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unable to sign in.';
      if (msg.includes('popup-closed-by-user')) {
        setAuthError('Sign-in window was closed before completion.');
      } else {
        setAuthError('Sign-in could not be completed. Please allow popups and try again.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setBookmarks([]);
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
