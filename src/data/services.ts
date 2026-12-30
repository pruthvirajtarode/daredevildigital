export type Service = {
  id: string;
  title: string;
  slug: string;
  image: string;
  description: string;
  capabilities: string[];
  challenge?: string;
  solution?: string;
};

export const services: Service[] = [
  {
    id: '01',
    title: 'CRM & AUTOMATION',
    slug: 'crm-automation',
    image: '/images/d3-amanah-hero-showcase.png',
    description:
      'Build a closed-loop sales CRM that captures every lead, automates instant follow-ups across WhatsApp and email, and feeds real buyer outcomes back into your ad platforms.',
    capabilities: [
      'Pipeline & stage architecture',
      'Automated WhatsApp & email follow-ups',
      'Meta CAPI & offline outcome sync',
      'Lead routing & speed-to-lead rules',
      'Custom CRM / Automation Builds',
      'Deal tracking & revenue attribution'
    ],
    challenge:
      'Most service businesses lose qualified buyers in the gap between ad click and sales call. Leads sit in spreadsheets for hours, follow-ups depend on manual memory, and ad platforms never learn which enquiries actually turned into paying customers.',
    solution:
      'We architect end-to-end CRM and automation systems tailored to your sales workflow. Every enquiry lands in a clear opportunity pipeline, triggers instant WhatsApp and email nurture sequences within seconds, and syncs real closed-deal outcomes back to Meta and Google so your ad spend compounds toward buyers.'
  },
  {
    id: '02',
    title: 'CHATGPT ADS',
    slug: 'chatgpt-ads',
    image: '/images/chatgpt_ads.png',
    description:
      'Leverage AI-driven advertising strategies to maximize reach, engagement, and conversion with cutting-edge ChatGPT ad placements.',
    capabilities: [
      'AI ad strategy',
      'Campaign optimization',
      'Audience targeting',
      'Performance analytics'
    ]
  },
  {
    id: '03',
    title: 'SOCIAL MEDIA MANAGEMENT',
    slug: 'social-media-management',
    image: '/images/proper_social.jpg',
    description:
      'From strategy to execution, we build consistent social presence that keeps your brand visible, relevant and connected.',
    capabilities: [
      'Campaign strategy',
      'Content planning',
      'Publishing',
      'Community management',
      'Performance reporting'
    ]
  },
  {
    id: '04',
    title: 'SOCIAL MEDIA COACHING',
    slug: 'social-media-coaching',
    image: '/images/proper_coaching2.jpg',
    description:
      'Build the confidence and systems to manage your social presence effectively.',
    capabilities: [
      'Social strategy',
      'Platform best practices',
      'Content planning',
      'Engagement',
      'Performance optimization'
    ]
  },
  {
    id: '05',
    title: 'ANALYTICS & REPORTING',
    slug: 'analytics-reporting',
    image: '/images/unsplash_analytics.jpg',
    description: 'Turn digital activity into actionable business insight.',
    capabilities: [
      'KPI tracking',
      'Campaign analysis',
      'Audience insights',
      'Engagement trends',
      'Conversion tracking',
      'ROI analysis'
    ]
  },
  {
    id: '06',
    title: 'CONTENT CREATION',
    slug: 'content-creation',
    image: '/images/proper_content2.jpg',
    description:
      'Create visual content that makes your brand recognizable and memorable.',
    capabilities: [
      'Social media creatives',
      'Visual campaigns',
      'Image content',
      'Video content',
      'Brand consistency',
      'SEO aware content'
    ]
  },
  {
    id: '07',
    title: 'WEBSITE DEVELOPMENT',
    slug: 'website-development',
    image: '/images/proper_webdev2.jpg',
    description:
      'Turn your digital presence into an experience designed to build trust and drive action.',
    capabilities: [
      'Custom design',
      'UX/UI',
      'Responsive development',
      'SEO foundations',
      'Ecommerce where required',
      'Maintenance'
    ]
  }
];
