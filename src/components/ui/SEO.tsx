import { Helmet } from 'react-helmet-async';

interface SEOProps {
  title?: string;
  description?: string;
  canonicalUrl?: string;
  ogImage?: string;
  noIndex?: boolean;
  favicon?: string;
}

export default function SEO({ 
  title, 
  description, 
  canonicalUrl = 'https://daredevildigital.com', 
  ogImage = 'https://daredevildigital.com/images/hero-bg.png',
  noIndex = false,
  favicon
}: SEOProps) {
  const defaultTitle = 'Daredevil Digital | Performance Marketing & Lead Generation Systems';
  const defaultDescription = 'From ads that actually sell to server-side revenue tracking, Daredevil Digital builds Meta ad systems fed by real buyer data to grow your bottom line.';
  
  const finalTitle = title ? `${title} | Daredevil Digital` : defaultTitle;
  const finalDescription = description || defaultDescription;

  return (
    <Helmet>
      <title>{finalTitle}</title>
      <meta name="description" content={finalDescription} />
      {noIndex && <meta name="robots" content="noindex, nofollow" />}
      
      {/* Open Graph / Facebook */}
      <meta property="og:type" content="website" />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:title" content={finalTitle} />
      <meta property="og:description" content={finalDescription} />
      <meta property="og:image" content={ogImage} />
      
      {/* Twitter */}
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:url" content={canonicalUrl} />
      <meta property="twitter:title" content={finalTitle} />
      <meta property="twitter:description" content={finalDescription} />
      <meta property="twitter:image" content={ogImage} />
      
      {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}
      {favicon && <link rel="icon" type="image/png" href={favicon} />}
      {favicon && <link rel="apple-touch-icon" href={favicon} />}
    </Helmet>
  );
}
