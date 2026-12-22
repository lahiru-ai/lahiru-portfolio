import React from 'react';
import type { Metadata } from 'next';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import BackToTop from '@/components/ui/BackToTop';
import ClientExperience from '@/components/layout/ClientExperience';
import VolunteeringClient from '@/components/sections/VolunteeringClient';
import { getSynchronizedPortfolioData } from '@/lib/portfolioSync';
import { getLinkPreviewsMap } from '@/lib/linkPreview';

export const metadata: Metadata = {
  title: 'Volunteering & Community Impact',
  description:
    'Volunteering, leadership, and community initiatives across IEEE, ZeroPlastic, university committees, and external organizations.',
};

export default async function VolunteeringPage() {
  const data = await getSynchronizedPortfolioData();
  const allRelatedUrls = data.volunteer.flatMap((item) => item.relatedLinks || []);
  const linkPreviews = await getLinkPreviewsMap(allRelatedUrls);

  return (
    <div className="relative min-h-screen bg-[#070709] text-zinc-100 flex flex-col selection:bg-blue-600/30 selection:text-white">
      <ClientExperience />
      <Navbar />

      <main className="flex-1 w-full relative z-10">
        <VolunteeringClient linkPreviews={linkPreviews} />
      </main>

      <Footer />
      <BackToTop />
    </div>
  );
}
