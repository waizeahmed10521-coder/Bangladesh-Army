import { useMemo, useState } from 'react';
import { Bookmark, BookmarkCheck, Printer, Search, X } from 'lucide-react';
import { NEWS_CATEGORIES, NewsArticle, NewsCategory } from '../data/armyData';
import { SafeImage } from './SafeImage';

interface NewsViewProps {
  articles: NewsArticle[];
  bookmarkedIds: Set<string>;
  selectedArticle: NewsArticle | null;
  onSelectArticle: (article: NewsArticle | null) => void;
  onToggleBookmark: (article: NewsArticle) => Promise<void>;
  isAuthenticated: boolean;
  onRequireSignIn: () => void;
}

export function NewsView({
  articles,
  bookmarkedIds,
  selectedArticle,
  onSelectArticle,
  onToggleBookmark,
  isAuthenticated,
  onRequireSignIn,
}: NewsViewProps) {
  const [category, setCategory] = useState<'All' | NewsCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [bookmarkBusyId, setBookmarkBusyId] = useState<string | null>(null);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return articles.filter((item) => {
      const matchesCategory = category === 'All' || item.category === category;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.referenceCode.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [articles, category, searchQuery]);

  const featured = filteredArticles.filter((a) => Boolean(a.imageUrl));
  const dispatches = filteredArticles.filter((a) => !a.imageUrl);

  const handleBookmarkClick = async (article: NewsArticle) => {
    if (!isAuthenticated) {
      onRequireSignIn();
      return;
    }
    setBookmarkBusyId(article.id);
    try {
      await onToggleBookmark(article);
    } finally {
      setBookmarkBusyId(null);
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16">
      <div className="pb-8 mb-8 border-b border-[#DCE2DD] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#526058] mb-2">
            Public Relations & Official Circulars
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#14201A] mb-3">
            News Updates & Notices
          </h1>
          <p className="text-sm sm:text-base text-[#526058] leading-relaxed">
            Browse operational highlights, United Nations peacekeeping updates, disaster-relief
            dispatches, and verified recruitment circulars.
          </p>
        </div>

        {/* Search input */}
        <div className="w-full lg:w-80 relative">
          <Search
            className="w-4 h-4 text-[#526058] absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search news or circular code"
            aria-label="Search news or circular code"
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#CBD4CD] text-[#14201A] placeholder:text-[#73827A] focus:border-[#0B4F35] focus:outline-none"
          />
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter news by category"
        className="flex flex-wrap items-center gap-1 p-1 bg-[#EAEFED] w-fit mb-10"
      >
        {NEWS_CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              role="tab"
              aria-selected={active}
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-white text-[#0B4F35] shadow-sm font-semibold'
                  : 'text-[#526058] hover:text-[#14201A]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {filteredArticles.length === 0 ? (
        <div className="bg-white border border-[#DCE2DD] p-12 text-center">
          <p className="text-base font-medium text-[#14201A] mb-2">No matching updates found</p>
          <p className="text-sm text-[#526058] mb-5">
            Try clearing your search term or selecting a different news category.
          </p>
          <button
            onClick={() => {
              setCategory('All');
              setSearchQuery('');
            }}
            className="px-4 py-2 text-sm font-medium bg-[#0B4F35] text-white hover:bg-[#083D29] transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-14">
          {/* Illustrated Feature Grid */}
          {featured.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featured.map((article) => {
                const isSaved = bookmarkedIds.has(article.id);
                return (
                  <article
                    key={article.id}
                    className="bg-white border border-[#DCE2DD] flex flex-col group"
                  >
                    <div
                      onClick={() => onSelectArticle(article)}
                      className="aspect-[4/3] bg-[#13221C] overflow-hidden cursor-pointer"
                    >
                      <SafeImage
                        src={article.imageUrl!}
                        alt={article.title}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        fallbackTitle={article.title}
                      />
                    </div>
                    <div className="p-6 flex flex-col flex-1">
                      <div className="flex items-center gap-2 text-xs text-[#526058] mb-2">
                        <span className="font-medium text-[#0B4F35]">{article.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{article.publishedDate}</span>
                      </div>
                      <h2
                        onClick={() => onSelectArticle(article)}
                        className="font-display text-xl font-bold text-[#14201A] group-hover:text-[#0B4F35] transition-colors leading-snug mb-3 cursor-pointer"
                      >
                        {article.title}
                      </h2>
                      <p className="text-sm text-[#526058] leading-relaxed mb-5 flex-1">
                        {article.summary}
                      </p>
                      <div className="pt-4 border-t border-[#ECEFED] flex items-center justify-between gap-4">
                        <button
                          onClick={() => onSelectArticle(article)}
                          className="text-sm font-semibold text-[#0B4F35] hover:text-[#083D29]"
                        >
                          Read Dispatch
                        </button>
                        <button
                          onClick={() => void handleBookmarkClick(article)}
                          disabled={bookmarkBusyId === article.id}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#526058] hover:text-[#0B4F35] transition-colors disabled:opacity-50"
                          title={isSaved ? 'Remove from saved portal notices' : 'Save notice to portal'}
                        >
                          {isSaved ? (
                            <>
                              <BookmarkCheck className="w-4 h-4 text-[#0B4F35]" />
                              Saved
                            </>
                          ) : (
                            <>
                              <Bookmark className="w-4 h-4" />
                              Save
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Typographic Dispatches & Live Bulletins List */}
          {dispatches.length > 0 && (
            <section>
              <h2 className="font-display text-2xl font-bold text-[#14201A] pb-3 mb-2 border-b border-[#14201A]/15">
                Official Circulars & Briefings
              </h2>
              <div className="divide-y divide-[#DCE2DD]">
                {dispatches.map((article) => {
                  const isSaved = bookmarkedIds.has(article.id);
                  return (
                    <article
                      key={article.id}
                      className="py-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div
                        onClick={() => onSelectArticle(article)}
                        className="cursor-pointer max-w-3xl group"
                      >
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#526058] mb-1.5">
                          <span className="font-mono text-[#0B4F35] font-medium">
                            {article.referenceCode}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{article.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{article.publishedDate}</span>
                          {article.source === 'bulletin' && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#9E782B] font-medium">Portal Bulletin</span>
                            </>
                          )}
                        </div>
                        <h3 className="font-display text-xl font-bold text-[#14201A] group-hover:text-[#0B4F35] transition-colors mb-1.5">
                          {article.title}
                        </h3>
                        <p className="text-sm text-[#526058] leading-relaxed">{article.summary}</p>
                      </div>

                      <div className="flex items-center gap-4 shrink-0">
                        <button
                          onClick={() => onSelectArticle(article)}
                          className="text-sm font-semibold text-[#0B4F35] hover:text-[#083D29] whitespace-nowrap"
                        >
                          Read Full Notice
                        </button>
                        <button
                          onClick={() => void handleBookmarkClick(article)}
                          disabled={bookmarkBusyId === article.id}
                          className="p-2 border border-[#DCE2DD] text-[#526058] hover:text-[#0B4F35] hover:border-[#0B4F35] transition-colors"
                          aria-label={isSaved ? 'Remove bookmark' : 'Bookmark notice'}
                        >
                          {isSaved ? (
                            <BookmarkCheck className="w-4 h-4 text-[#0B4F35]" />
                          ) : (
                            <Bookmark className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Editorial Article Reader Modal */}
      {selectedArticle && (
        <div
          className="fixed inset-0 z-50 bg-[#0E1A14]/70 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="article-modal-title"
          onClick={() => onSelectArticle(null)}
        >
          <div
            className="bg-white border border-[#DCE2DD] max-w-3xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-[#DCE2DD] px-6 py-4 flex items-center justify-between gap-4 z-10">
              <div className="flex items-center gap-2 text-xs text-[#526058] font-mono">
                <span className="text-[#0B4F35] font-semibold">
                  {selectedArticle.referenceCode}
                </span>
                <span aria-hidden="true">·</span>
                <span>{selectedArticle.publishedDate}</span>
              </div>
              <div className="flex items-center gap-2 no-print">
                <button
                  onClick={() => void handleBookmarkClick(selectedArticle)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#DCE2DD] text-[#14201A] hover:border-[#0B4F35] hover:text-[#0B4F35] transition-colors"
                >
                  {bookmarkedIds.has(selectedArticle.id) ? (
                    <>
                      <BookmarkCheck className="w-3.5 h-3.5 text-[#0B4F35]" />
                      Saved
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-3.5 h-3.5" />
                      Save
                    </>
                  )}
                </button>
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#DCE2DD] text-[#14201A] hover:border-[#0B4F35] transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print
                </button>
                <button
                  onClick={() => onSelectArticle(null)}
                  className="p-1.5 text-[#526058] hover:text-[#14201A]"
                  aria-label="Close article reader"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 sm:p-10">
              <p className="text-xs font-medium text-[#0B4F35] mb-2">
                {selectedArticle.category} · {selectedArticle.readTime}
              </p>
              <h2
                id="article-modal-title"
                className="font-display text-2xl sm:text-4xl font-bold text-[#14201A] leading-tight mb-6"
              >
                {selectedArticle.title}
              </h2>

              {selectedArticle.imageUrl && (
                <figure className="mb-8">
                  <div className="aspect-[16/10] bg-[#13221C] overflow-hidden">
                    <SafeImage
                      src={selectedArticle.imageUrl}
                      alt={selectedArticle.title}
                      className="w-full h-full object-cover"
                      fallbackTitle={selectedArticle.title}
                    />
                  </div>
                  {selectedArticle.imageCaption && (
                    <figcaption className="text-xs text-[#526058] mt-2">
                      {selectedArticle.imageCaption}
                    </figcaption>
                  )}
                </figure>
              )}

              <div className="max-w-2xl space-y-5 text-[15px] sm:text-base text-[#233029] leading-[1.75]">
                <p className="font-medium text-[#14201A]">{selectedArticle.summary}</p>
                {selectedArticle.body.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
