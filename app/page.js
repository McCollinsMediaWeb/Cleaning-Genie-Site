import Site from '@/components/Site';
import { MAIN } from '@/lib/brands';
import { getSiteCached } from '@/lib/store';

export const revalidate = 3600;

const baseUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'https://cleanygenie.com');

export async function generateMetadata() {
  const site = await getSiteCached(MAIN);
  const img = site.seo?.shareImage;
  return {
    metadataBase: new URL(baseUrl),
    title: site.seo?.title || site.name,
    description: site.seo?.description || '',
    openGraph: {
      title: site.seo?.title || site.name,
      description: site.seo?.description || '',
      type: 'website',
      ...(img ? { images: [img] } : {}),
    },
  };
}

export default async function Home() {
  const site = await getSiteCached(MAIN);
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: site.name,
    url: baseUrl,
    description: site.seo?.description || '',
    logo: site.logo ? `${baseUrl}${site.logo}` : undefined,
    sameAs: site.amazonStore ? [site.amazonStore] : undefined,
    contactPoint: site.contact?.whatsappDisplay
      ? {
          '@type': 'ContactPoint',
          contactType: 'sales',
          telephone: site.contact.whatsappDisplay,
          areaServed: 'AE',
        }
      : undefined,
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <Site site={site} />
    </>
  );
}
