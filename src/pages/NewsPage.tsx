import React, { useState } from 'react';
import { Download, X } from 'lucide-react';
import { MediaImg } from '../components/MediaImg';
import type { PublicSiteBundle } from '../lib/cms';
import { ASSETS } from '../lib/defaults';
import type { NewsArticle } from '../lib/types';

interface NewsPageProps {
  data: PublicSiteBundle;
}

export const NewsPage: React.FC<NewsPageProps> = ({ data }) => {
  const [activeArticle, setActiveArticle] = useState<NewsArticle | null>(null);

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-20">
      <div className="max-w-3xl mb-12">
        <p className="text-xs font-medium text-cyan-400 mb-3">News & Updates</p>
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white mb-4">
          Announcements & Field Notes
        </h1>
        <p className="text-base text-slate-300 leading-relaxed">
          Official updates, outreach stories, and research releases published directly by the Elite
          Team editorial and leadership teams.
        </p>
      </div>

      {data.news.length === 0 ? (
        <div className="glass-panel rounded-xl p-12 text-center text-slate-400 text-sm">
          No published news articles yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.news.map((article) => {
            const isChristmasCard = article.imageUrl === ASSETS.christmasCard;
            return (
              <article
                key={article.id}
                onClick={() => setActiveArticle(article)}
                className={`glass-panel rounded-xl overflow-hidden flex flex-col cursor-pointer transition-colors ${
                  isChristmasCard
                    ? 'border border-rose-500/35 hover:border-rose-400/70'
                    : 'hover:border-blue-500/50'
                }`}
              >
                <MediaImg
                  src={article.imageUrl}
                  alt={article.title}
                  aspectClass={isChristmasCard ? 'aspect-[4/3]' : 'aspect-[16/10]'}
                  containerClassName={isChristmasCard ? 'bg-[#f4f7fc] p-2' : ''}
                  className={
                    isChristmasCard
                      ? 'w-full h-full object-contain'
                      : 'w-full h-full object-cover object-center'
                  }
                  fallbackTitle={article.title}
                />
                <div className="p-6 flex flex-col flex-1">
                  <div className="text-xs text-slate-400 flex items-center gap-2 mb-2">
                    <span className={isChristmasCard ? 'text-rose-300 font-medium' : ''}>
                      {article.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{article.publishedDate}</span>
                  </div>
                  <h2 className="text-lg font-semibold text-white mb-2 leading-snug">
                    {article.title}
                  </h2>
                  <p className="text-sm text-slate-300 leading-relaxed flex-1 mb-4">
                    {article.excerpt}
                  </p>
                  <p className="text-xs text-cyan-300 font-medium">Read article →</p>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {activeArticle && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveArticle(null)}
        >
          <article
            className="glass-panel bg-[#091125] rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 p-6 border-b border-slate-800">
              <div>
                <p className="text-xs text-cyan-300 mb-1 tabular-nums">
                  {activeArticle.category} · {activeArticle.publishedDate} ·{' '}
                  {activeArticle.authorName}
                </p>
                <h2 className="text-2xl font-bold text-white leading-snug">
                  {activeArticle.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label="Close article"
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              {activeArticle.imageUrl === ASSETS.christmasCard ? (
                <div className="space-y-3 flex flex-col items-center">
                  <div className="w-full max-w-md rounded-xl overflow-hidden border-4 border-white bg-[#f4f7fc] shadow-xl">
                    <img
                      src={activeArticle.imageUrl}
                      alt={activeArticle.title}
                      className="w-full h-auto object-contain block"
                    />
                  </div>
                  <a
                    href={activeArticle.imageUrl}
                    download="Elite-Team-Merry-Christmas.png"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300 hover:text-white transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download greeting card
                  </a>
                </div>
              ) : (
                <MediaImg
                  src={activeArticle.imageUrl}
                  alt={activeArticle.title}
                  aspectClass="aspect-[16/9]"
                  containerClassName="rounded-lg border border-slate-800"
                />
              )}
              <p className="text-base text-slate-200 leading-relaxed whitespace-pre-line">
                {activeArticle.content}
              </p>
            </div>
          </article>
        </div>
      )}
    </div>
  );
};
