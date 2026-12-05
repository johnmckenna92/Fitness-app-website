import React from 'react'
import { Helmet } from 'react-helmet-async'

interface SEOProps {
  title?: string
  description?: string
  keywords?: string[]
  canonical?: string
  ogType?: 'website' | 'article'
  ogImage?: string
  noindex?: boolean
}

export const SEO: React.FC<SEOProps> = ({
  title = 'Evidence-Based Fitness Platform & Precision Macro Tracking UK',
  description = 'Transform your health with scientific macro tracking, swipe-based nutrition preferences, and elite online personal training tailored for UK clients.',
  keywords = [
    'evidence based fitness UK',
    'macro tracking app UK',
    'online personal trainer UK',
    'scientific nutrition planning',
    'flexible dieting macros',
    'evidence based personal training London',
    'calorie counter UK',
    'evidence based coach',
  ],
  canonical = 'https://fitness-app-website.co.uk',
  ogType = 'website',
  ogImage = '/og-image.jpg',
  noindex = false,
}) => {
  const fullTitle = title.includes('Evidence-Based')
    ? title
    : `${title} | Evidence-Based Fitness UK`

  return (
    <Helmet>
      {/* Standard Meta */}
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords.join(', ')} />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <meta name="geo.region" content="GB" />
      <meta name="geo.placename" content="United Kingdom" />
      <meta name="language" content="English" />
      {canonical && <link rel="canonical" href={canonical} />}

      {noindex && <meta name="robots" content="noindex, nofollow" />}

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={ogType} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:site_name" content="Evidence-Based Fitness UK" />
      <meta property="og:locale" content="en_GB" />

      {/* Twitter Cards */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />
    </Helmet>
  )
}
