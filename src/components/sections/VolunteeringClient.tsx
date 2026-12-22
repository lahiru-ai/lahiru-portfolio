'use client';

import React, { useState, useRef, useEffect, useId } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  HeartHandshake,
  Calendar,
  ExternalLink,
  ArrowLeft,
  Image as ImageIcon,
  X,
  Building2,
  Sparkles,
  Mail,
  Globe,
} from 'lucide-react';
import { LinkedinIcon } from '@/components/icons/SocialIcons';
import { usePortfolio } from '@/context/PortfolioContext';
import { VolunteerCategory, VolunteerItem } from '@/types/portfolio';
import { VOLUNTEER_CATEGORIES, VOLUNTEER_CATEGORY_META } from '@/lib/volunteer';
import { LinkPreviewData } from '@/lib/linkPreview';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

type FilterValue = 'All' | VolunteerCategory;

interface LightboxState {
  src: string;
  title: string;
  organization: string;
}

function RelatedLinkCard({
  url,
  preview,
}: {
  url: string;
  preview?: LinkPreviewData;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  let fallbackHostname = 'external-link';
  let fallbackIsLinkedIn = false;
  try {
    const parsed = new URL(url);
    fallbackHostname = parsed.hostname.replace(/^www\./i, '');
    fallbackIsLinkedIn =
      fallbackHostname === 'linkedin.com' || fallbackHostname.endsWith('.linkedin.com');
  } catch {
    // keep default
  }

  const isLinkedIn = preview?.isLinkedIn ?? fallbackIsLinkedIn;
  const siteName = preview?.siteName ?? (isLinkedIn ? 'LinkedIn' : fallbackHostname);
  const title = preview?.title ?? (isLinkedIn ? 'View Post on LinkedIn' : fallbackHostname);
  const description = preview?.description ?? url;
  const showImage = Boolean(preview?.image) && !imgFailed;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="group/link block overflow-hidden rounded-2xl border border-zinc-800/90 bg-zinc-900/60 hover:bg-zinc-900 hover:border-zinc-700 transition-all"
    >
      {showImage ? (
        <div className="relative aspect-[1.91/1] w-full overflow-hidden bg-zinc-950 border-b border-zinc-800/80">
          <img
            src={preview!.image!}
            alt={title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover group-hover/link:scale-[1.02] transition-transform duration-300"
          />
          <span
            className={`absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono backdrop-blur-md border ${
              isLinkedIn
                ? 'bg-[#0A66C2]/90 text-white border-blue-400/30'
                : 'bg-zinc-950/85 text-zinc-200 border-zinc-700/80'
            }`}
          >
            {isLinkedIn ? (
              <LinkedinIcon className="w-3 h-3" />
            ) : (
              <Globe className="w-3 h-3 text-blue-400" />
            )}
            <span>{siteName}</span>
          </span>
        </div>
      ) : (
        <div
          className={`flex items-center justify-between px-4 py-2.5 border-b border-zinc-800/80 ${
            isLinkedIn
              ? 'bg-gradient-to-r from-[#0A66C2]/20 via-blue-600/10 to-transparent'
              : 'bg-gradient-to-r from-zinc-800/50 to-transparent'
          }`}
        >
          <span className="inline-flex items-center gap-2 text-[11px] font-mono text-zinc-200">
            {isLinkedIn ? (
              <LinkedinIcon className="w-3.5 h-3.5 text-[#38bdf8]" />
            ) : (
              <Globe className="w-3.5 h-3.5 text-blue-400" />
            )}
            <span>{siteName}</span>
          </span>
          <ExternalLink className="w-3.5 h-3.5 text-zinc-400 group-hover/link:text-white transition-colors" />
        </div>
      )}

      <div className="p-3.5 space-y-1">
        <div className="flex items-start justify-between gap-2">
          <p className="text-xs sm:text-sm font-semibold text-white group-hover/link:text-blue-300 transition-colors line-clamp-1">
            {title}
          </p>
          {showImage && (
            <ExternalLink className="w-3.5 h-3.5 text-zinc-400 group-hover/link:text-white shrink-0 mt-0.5 transition-colors" />
          )}
        </div>
        {description && (
          <p className="text-[11px] text-zinc-400 line-clamp-2 leading-relaxed">
            {description}
          </p>
        )}
      </div>
    </a>
  );
}

export default function VolunteeringClient({
  linkPreviews = {},
}: {
  linkPreviews?: Record<string, LinkPreviewData>;
}) {
  const { data } = usePortfolio();
  const activities = data.volunteer || [];
  const [selectedCategory, setSelectedCategory] = useState<FilterValue>('All');
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const lightboxTitleId = useId();

  const counts = VOLUNTEER_CATEGORIES.reduce(
    (acc, cat) => {
      acc[cat] = activities.filter((item) => item.category === cat).length;
      return acc;
    },
    {} as Record<VolunteerCategory, number>
  );

  const uniqueOrganizations = new Set(
    activities.map((a) => a.organization.trim()).filter(Boolean)
  ).size;

  const activeCategoriesCount = VOLUNTEER_CATEGORIES.filter(
    (cat) => counts[cat] > 0
  ).length;

  const filteredActivities =
    selectedCategory === 'All'
      ? activities
      : activities.filter((item) => item.category === selectedCategory);

  const openLightbox = (item: VolunteerItem, src: string) => {
    setLightbox({
      src,
      title: item.projectName,
      organization: item.organization,
    });
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (lightbox && !dialog.open) {
      dialog.showModal();
    } else if (!lightbox && dialog.open) {
      dialog.close();
    }
  }, [lightbox]);

  // Progressive-enhancement fallback for browsers without <dialog closedby="any"> (e.g. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, [lightbox]);

  return (
    <div className="pt-28 pb-24 relative">
      {/* Ambient background lighting */}
      <div className="absolute top-24 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-[130px] pointer-events-none -z-10" />
      <div className="absolute bottom-24 right-1/4 w-96 h-96 bg-emerald-600/10 rounded-full blur-[130px] pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Back link */}
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-mono text-zinc-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Portfolio</span>
          </Link>
        </div>

        {/* Page Header */}
        <SectionHeading
          badgeText="COMMUNITY & VOLUNTEERING"
          badgeVariant="emerald"
          icon={<HeartHandshake className="w-3.5 h-3.5" />}
          title="Volunteering & Community Impact"
          subtitle="Initiatives across IEEE, ZeroPlastic, university committees, and external community organizations."
        />

        {/* Quick Impact Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card variant="glass" className="p-5 flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{activities.length}</p>
              <p className="text-xs text-zinc-400">Published Activities</p>
            </div>
          </Card>

          <Card variant="glass" className="p-5 flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{uniqueOrganizations}</p>
              <p className="text-xs text-zinc-400">Organizations & Chapters</p>
            </div>
          </Card>

          <Card variant="glass" className="p-5 flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{activeCategoriesCount}</p>
              <p className="text-xs text-zinc-400">Community Sectors</p>
            </div>
          </Card>
        </div>

        {/* Category Filter Bar */}
        <div
          role="group"
          aria-label="Filter volunteering activities by organization category"
          className="flex items-center gap-2 overflow-x-auto pb-2 flex-nowrap"
        >
          <button
            type="button"
            aria-pressed={selectedCategory === 'All'}
            onClick={() => setSelectedCategory('All')}
            className={`shrink-0 px-4 py-2 rounded-xl text-xs font-medium border transition-colors ${
              selectedCategory === 'All'
                ? 'bg-white text-zinc-950 border-white font-semibold'
                : 'bg-zinc-900/70 text-zinc-300 border-zinc-800 hover:border-zinc-700 hover:text-white'
            }`}
          >
            All ({activities.length})
          </button>

          {VOLUNTEER_CATEGORIES.map((cat) => {
            const meta = VOLUNTEER_CATEGORY_META[cat];
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium border transition-colors ${
                  isSelected
                    ? 'bg-zinc-100 text-zinc-950 border-zinc-100 font-semibold'
                    : 'bg-zinc-900/70 text-zinc-300 border-zinc-800 hover:border-zinc-700 hover:text-white'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${meta.dotClass}`} />
                <span>
                  {meta.shortLabel} ({counts[cat]})
                </span>
              </button>
            );
          })}
        </div>

        {/* Activities Grid */}
        {filteredActivities.length === 0 ? (
          <Card variant="glass" className="p-10 text-center space-y-3">
            <p className="text-sm font-medium text-zinc-300">
              No published activities in this category yet.
            </p>
            <p className="text-xs text-zinc-500">
              Check back soon or switch to another category filter above.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredActivities.map((item, index) => {
              const catMeta = VOLUNTEER_CATEGORY_META[item.category];
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                >
                  <Card
                    variant="glass"
                    className="p-6 sm:p-7 h-full flex flex-col justify-between gap-5 hover:border-zinc-700/80 transition-colors"
                  >
                    <div className="space-y-4">
                      {/* Meta Row */}
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span
                          className={`text-[11px] font-mono px-2.5 py-0.5 rounded-full border ${catMeta.badgeClass}`}
                        >
                          {catMeta.label}
                        </span>
                        {item.date && (
                          <span className="text-xs font-mono text-zinc-400 flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                            {item.date}
                          </span>
                        )}
                      </div>

                      {/* Title & Role */}
                      <div className="space-y-1">
                        <h2 className="text-lg sm:text-xl font-bold text-white">
                          {item.projectName}
                        </h2>
                        <p className="text-xs sm:text-sm font-medium text-blue-400">
                          {item.role} &bull;{' '}
                          <span className="text-zinc-300">{item.organization}</span>
                        </p>
                      </div>

                      {/* Description */}
                      {item.description && (
                        <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                          {item.description}
                        </p>
                      )}

                      {/* Event Images */}
                      {item.eventImages && item.eventImages.length > 0 && (
                        <div className="space-y-2 pt-1">
                          <div className="flex items-center gap-1.5 text-[11px] font-mono text-zinc-400">
                            <ImageIcon className="w-3.5 h-3.5" />
                            <span>Event Photos</span>
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            {item.eventImages.map((imgSrc, imgIdx) => (
                              <button
                                key={`${item.id}-img-${imgIdx}`}
                                type="button"
                                onClick={() => openLightbox(item, imgSrc)}
                                className="group relative aspect-video rounded-xl overflow-hidden border border-zinc-800 hover:border-blue-500/60 transition-colors bg-zinc-900"
                              >
                                <img
                                  src={imgSrc}
                                  alt={`${item.projectName} photo ${imgIdx + 1}`}
                                  loading="lazy"
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Related Links (Single Featured Preview + Compact Secondary Links) */}
                    {item.relatedLinks && item.relatedLinks.length > 0 && (
                      <div className="pt-4 border-t border-zinc-800/80 space-y-2.5">
                        <RelatedLinkCard
                          url={item.relatedLinks[0]}
                          preview={linkPreviews[item.relatedLinks[0].trim()]}
                        />
                        {item.relatedLinks.length > 1 && (
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            {item.relatedLinks.slice(1).map((url, linkIdx) => {
                              const secPreview = linkPreviews[url.trim()];
                              const label = secPreview?.siteName || 'Additional Link';
                              return (
                                <a
                                  key={`${item.id}-sec-link-${linkIdx}`}
                                  href={url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-800 text-xs text-zinc-300 hover:text-white transition-colors"
                                >
                                  <ExternalLink className="w-3 h-3 text-blue-400" />
                                  <span>
                                    {label}
                                    {item.relatedLinks.length > 2 ? ` #${linkIdx + 2}` : ' (More)'}
                                  </span>
                                </a>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Bottom CTA */}
        <Card
          variant="glass"
          className="p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <h3 className="text-base sm:text-lg font-semibold text-white">
              Interested in collaborating on a community or tech initiative?
            </h3>
            <p className="text-xs sm:text-sm text-zinc-400">
              Feel free to reach out for speaking, organizing, or volunteer partnerships.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button href="/#contact" variant="primary" size="md">
              <Mail className="w-4 h-4" />
              <span>Contact Me</span>
            </Button>
            <Button href="/#projects" variant="secondary" size="md">
              <span>View Projects</span>
            </Button>
          </div>
        </Card>
      </div>

      {/* Native Top-Layer Lightbox Dialog */}
      <dialog
        ref={dialogRef}
        aria-labelledby={lightboxTitleId}
        onClose={() => setLightbox(null)}
        {...({ closedby: 'any' } as any)}
        className="m-auto w-full max-w-3xl rounded-3xl bg-zinc-950 border border-zinc-800 p-4 sm:p-6 text-zinc-100 shadow-2xl"
      >
        {lightbox && (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4 border-b border-zinc-800 pb-3">
              <div>
                <h1 id={lightboxTitleId} className="text-base sm:text-lg font-bold text-white">
                  {lightbox.title}
                </h1>
                <p className="text-xs text-zinc-400">{lightbox.organization}</p>
              </div>
              <form method="dialog">
                <button
                  type="submit"
                  aria-label="Close image preview"
                  className="p-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </form>
            </div>
            <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-black">
              <img
                src={lightbox.src}
                alt={lightbox.title}
                className="w-full max-h-[70vh] object-contain mx-auto"
              />
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
