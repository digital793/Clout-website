'use strict';

/**
 * Default Seed Data for Cloutgency CMS
 * Pre-populated with the exact live content, assets, and metadata from the website.
 */

const defaultSeed = {
  // ── Global Site & SEO Settings ─────────────────────────────────────────────
  seo: {
    siteName: 'Cloutgency',
    siteUrl: process.env.SITE_URL || 'https://cloutgency.com',
    defaultTitle: 'Creative Agency in Chennai — Grow Your Brand Now | Cloutgency',
    defaultDescription: "Cloutgency is Chennai's leading creative agency for branding & digital marketing. The branding agency in Chennai businesses trust. Build yours today.",
    defaultOgImage: '/images/og-image.jpg',
    twitterCard: 'summary_large_image',
    twitterHandle: '@cloutgency',
    gtmId: 'GTM-XXXXXXX',
    gaId: 'G-9P586QVTT9',
    metaPixelId: '',
    phone: '+91 74184 85333',
    email: 'info@cloutgency.com',
    instagram: 'https://www.instagram.com/cloutgency?igsh=eGUyNGxwNTkybHll',
    linkedin: 'https://www.linkedin.com/company/cloutgency/',
    address: 'Chennai, Tamil Nadu, India',
    pages: {
      '/': {
        title: 'Creative Agency in Chennai — Grow Your Brand Now | Cloutgency',
        description: "Cloutgency is Chennai's leading creative agency for branding & digital marketing. The branding agency in Chennai businesses trust. Build yours today.",
        canonical: 'https://cloutgency.com/',
        ogTitle: 'Creative Agency in Chennai — Grow Your Brand Now | Cloutgency',
        ogDescription: "Cloutgency is Chennai's leading creative agency for branding & digital marketing. The branding agency in Chennai businesses trust. Build yours today.",
        ogImage: '/images/og-image.jpg',
        keywords: 'creative agency, branding agency chennai, digital marketing chennai, gen z agency'
      },
      '/about-us': {
        title: 'About Us — Who We Are | Cloutgency',
        description: "Learn about Cloutgency — Chennai's leading creative agency. Our team, our story, and our mission to make brands impossible to ignore.",
        canonical: 'https://cloutgency.com/about-us',
        ogTitle: 'About Us — Who We Are | Cloutgency',
        ogDescription: "Learn about Cloutgency — Chennai's leading creative agency. Our team, our story, and our mission to make brands impossible to ignore.",
        ogImage: '/images/og-image.jpg',
        keywords: 'about cloutgency, agency team, brand philosophy chennai'
      },
      '/our-services': {
        title: 'Our Services — Branding, Digital Marketing & More | Cloutgency',
        description: "Explore Cloutgency's full range of creative services: branding, digital marketing, content creation, performance marketing, web design, and SEO.",
        canonical: 'https://cloutgency.com/our-services',
        ogTitle: 'Our Services — Branding, Digital Marketing & More | Cloutgency',
        ogDescription: "Explore Cloutgency's full range of creative services: branding, digital marketing, content creation, performance marketing, web design, and SEO.",
        ogImage: '/images/og-image.jpg',
        keywords: 'branding services, performance marketing, social media marketing, web development'
      },
      '/our-works': {
        title: 'Our Work — Portfolio & Case Studies | Cloutgency',
        description: "See Cloutgency's portfolio — real results for real brands. Branding, campaigns, content, and web projects that made an impact.",
        canonical: 'https://cloutgency.com/our-works',
        ogTitle: 'Our Work — Portfolio & Case Studies | Cloutgency',
        ogDescription: "See Cloutgency's portfolio — real results for real brands. Branding, campaigns, content, and web projects that made an impact.",
        ogImage: '/images/og-image.jpg',
        keywords: 'cloutgency portfolio, case studies, client campaigns'
      },
      '/contact-us': {
        title: 'Contact Us — Get in Touch | Cloutgency',
        description: "Ready to grow your brand? Get in touch with Cloutgency — Chennai's leading creative agency. Let's build something great together.",
        canonical: 'https://cloutgency.com/contact-us',
        ogTitle: 'Contact Us — Get in Touch | Cloutgency',
        ogDescription: "Ready to grow your brand? Get in touch with Cloutgency — Chennai's leading creative agency. Let's build something great together.",
        ogImage: '/images/og-image.jpg',
        keywords: 'contact cloutgency, hire creative agency, chennai marketing agency'
      },
      '/careers': {
        title: 'Careers — Join Our Team | Cloutgency',
        description: 'Join the Cloutgency team! We are always looking for talented creatives, marketers, and developers. See our open positions.',
        canonical: 'https://cloutgency.com/careers',
        ogTitle: 'Careers — Join Our Team | Cloutgency',
        ogDescription: 'Join the Cloutgency team! We are always looking for talented creatives, marketers, and developers. See our open positions.',
        ogImage: '/images/og-image.jpg',
        keywords: 'careers at cloutgency, marketing jobs chennai, internship chennai'
      },
      '/blog': {
        title: 'Blog — Insights, Tips & Stories | Cloutgency',
        description: 'Cloutgency blog — insights, tips, and stories about branding, digital marketing, content creation, and building brands that Gen Z loves.',
        canonical: 'https://cloutgency.com/blog',
        ogTitle: 'Blog — Insights, Tips & Stories | Cloutgency',
        ogDescription: 'Cloutgency blog — insights, tips, and stories about branding, digital marketing, content creation, and building brands that Gen Z loves.',
        ogImage: '/images/og-image.jpg',
        keywords: 'marketing blog, branding insights, creative trends'
      }
    }
  },

  // ── Page Sections Content (Editable Section-by-Section) ────────────────────
  pages: {
    home: {
      hero: {
        headingLine1: 'Your brand is invisible to anyone',
        headingLine2: 'Under 30',
        subtitleLink: "We're here to fix that.",
        subtitleUrl: '/contact-us',
        tagline: "Cloutgency is built for one job - making consumer brands impossible to ignore by the generation that actually decides what's relevant.",
        starImage: '/images/Astrix_1440.png',
        floatingVideo: '/videos/Cloutgency-Ad-Reeel-1-1_mp4.mp4',
        floatingPoster: '/videos/Cloutgency-Ad-Reeel-1-1_poster.0000000.jpg',
        scrollHintText: 'Scroll to explore'
      },
      expandVideo: {
        videoUrl: '/videos/website_6-resize_mp4.mp4',
        posterUrl: '/videos/website_6-resize_poster.0000000.jpg',
        badgeText: 'SHOWREEL 2026'
      },
      clients: {
        badge: 'TRUSTED BY INNOVATORS',
        heading: 'Our Clients',
        description: 'Powering high-growth consumer brands with unforgettable digital presence.',
        logos: [
          { name: 'Naturals', image: '/images/Naturals_4.png' },
          { name: 'DRA Homes', image: '/images/DRA_4.png' },
          { name: 'Dr. B', image: '/images/Dr-B_1.png' },
          { name: 'Chaitanya', image: '/images/Chaitanya_3.png' },
          { name: 'Raj Paris', image: '/images/Raj-paris.png' },
          { name: 'KKIX Customs', image: '/images/KKIX_3.png' },
          { name: 'Soft Serve', image: '/images/Soft-Serve_2.png' },
          { name: 'Sreerosh', image: '/images/Sreerosh-pro.png' },
          { name: 'BBCL', image: '/images/BBCL_2.png' },
          { name: 'Cherrinet', image: '/images/Cherrinet.png' },
          { name: 'Arihant', image: '/images/Arihant.png' }
        ]
      },
      servicesOverview: {
        badge: 'WHAT WE DO',
        heading: 'Our Services',
        subheading: 'Engineered for Cultural Resonance and High ROI',
        items: [
          { title: 'BRANDING', desc: 'Crafting unforgettable visual identities, logos, voice and design systems.', link: '/our-services' },
          { title: 'Digital Marketing', desc: 'Omnichannel storytelling, organic buzz, and high-engagement content.', link: '/our-services' },
          { title: 'Content Creation', desc: 'Cinematic ad reels, 3D motion, viral video formats and production.', link: '/our-services' },
          { title: 'Performance Marketing', desc: 'Laser-targeted ads with optimized customer acquisition costs and scalable ROAS.', link: '/our-services' },
          { title: 'Web Design', desc: 'Stunning, fluid, high-converting interactive web experiences built to impress.', link: '/our-services' }
        ]
      },
      metrics: {
        heading: "DON'T TAKE OUR WORD FOR IT.",
        stat1Value: '50',
        stat1Suffix: '+',
        stat1Label: 'Brands Elevated',
        stat2Value: '12',
        stat2Suffix: 'M+',
        stat2Label: 'Impressions Generated',
        stat3Value: '98',
        stat3Suffix: '%',
        stat3Label: 'Client Retention Rate',
        stat4Value: '4',
        stat4Suffix: '.9',
        stat4Label: 'Average Rating'
      },
      newsletter: {
        heading: 'STAY AHE@D',
        description: 'Get the insights, ideas, and cultural shifts that matter to consumer brands, before everyone else catches on. Sign up and unlock a Free discovery call with the Cloutgency team.',
        buttonText: '→'
      }
    },

    about: {
      hero: {
        title: 'Making Brands Impossible to Ignore',
        subtitle: 'About Cloutgency',
        description: 'We are a next-generation creative and growth agency headquartered in Chennai, focused on transforming ambitious brands into cultural icons.'
      },
      mission: {
        heading: 'Why We Exist',
        text: 'The playbook for consumer brands has changed. Attention spans are shorter, aesthetics matter more, and legacy advertising fails to connect with Gen Z and millennial buyers. We build cultural relevance directly into your brand DNA.'
      },
      values: [
        { title: 'Obsession with Aesthetics', desc: 'Every visual, interaction, and frame must feel world-class and effortless.' },
        { title: 'Cultural Grounding', desc: 'We do not just chase algorithms; we create trends that resonate locally and globally.' },
        { title: 'Measurable Impact', desc: 'Creative excellence paired with ruthless ROI and business growth.' }
      ]
    },

    services: {
      hero: {
        title: 'Capabilities & Solutions',
        subtitle: 'Our Services',
        description: 'End-to-end creative direction, performance marketing, and digital experiences tailored for market leaders.'
      }
    },

    contact: {
      hero: {
        title: "Let's Build Something Unforgettable",
        subtitle: 'Contact Us',
        description: 'Ready to elevate your brand presence? Fill out the brief or reach out to us directly.'
      },
      info: {
        phone: '+91 74184 85333',
        email: 'info@cloutgency.com',
        location: 'Chennai, Tamil Nadu, India',
        replyTime: 'Usually reply within 4 hours'
      }
    }
  },

  // ── Services Collection ────────────────────────────────────────────────────
  services: [
    {
      id: 1,
      title: 'Branding & Identity',
      slug: 'branding',
      category: 'Creative',
      shortDesc: 'Crafting brand identities that turn casual onlookers into loyal advocates.',
      fullDesc: 'We develop brand architecture, typography, colour systems, logos, guidelines, and tone-of-voice that ensure your brand commands attention in any market.',
      image: '/images/1_2.png',
      tags: ['Brand Identity', 'Logo Design', 'Design Systems', 'Guidelines'],
      sortOrder: 1,
      isActive: true
    },
    {
      id: 2,
      title: 'Digital Marketing & Social',
      slug: 'digital-marketing',
      category: 'Marketing',
      shortDesc: 'Content strategies that dominate social feeds and build vibrant communities.',
      fullDesc: 'From viral short-form reels to omnichannel campaigns, we craft narratives that make people stop scrolling and start talking.',
      image: '/images/2_2.png',
      tags: ['Social Media', 'Community', 'Influencer Marketing', 'Viral Reels'],
      sortOrder: 2,
      isActive: true
    },
    {
      id: 3,
      title: 'Content & Video Production',
      slug: 'content-creation',
      category: 'Production',
      shortDesc: 'Studio-grade video production, 3D motion graphics, and editorial content.',
      fullDesc: 'Our in-house production team produces high-impact visuals, lifestyle photography, and commercial-grade video assets built for the modern consumer.',
      image: '/images/3_2.png',
      tags: ['Video Ads', '3D Motion', 'Photography', 'Commercials'],
      sortOrder: 3,
      isActive: true
    },
    {
      id: 4,
      title: 'Performance Marketing',
      slug: 'performance-marketing',
      category: 'Growth',
      shortDesc: 'Data-driven paid media campaigns engineered for scalable customer acquisition.',
      fullDesc: 'Laser-focused paid advertising across Meta, Google, YouTube, and programmatic channels with real-time conversion rate and ROAS optimization.',
      image: '/images/4_2.png',
      tags: ['Meta Ads', 'Google Ads', 'CAC Optimization', 'ROAS Growth'],
      sortOrder: 4,
      isActive: true
    },
    {
      id: 5,
      title: 'Web Design & Interactive Experiences',
      slug: 'web-design',
      category: 'Technology',
      shortDesc: 'Cutting-edge digital web applications with fluid micro-interactions and high conversion.',
      fullDesc: 'Bespoke web applications built for speed, cinematic animations, SEO authority, and responsive performance across all viewports.',
      image: '/images/5_1.png',
      tags: ['Custom Web Apps', 'Webflow', 'UI/UX Design', 'Full Stack Development'],
      sortOrder: 5,
      isActive: true
    }
  ],

  // ── Works / Portfolio Collection ───────────────────────────────────────────
  works: [
    {
      id: 1,
      client: 'Super Chennai',
      title: 'Grew SuperChennai hit 1.2M followers',
      highlightText: '1.2M',
      category: 'lifestyle',
      tags: ['Social Media', 'E-commerce'],
      shortDesc: 'Built a city-scale community from the ground up - across Instagram, YouTube, and beyond.',
      image: '/images/4.webp',
      videoUrl: '/videos/superchennai_website_2_mp4.mp4',
      link: 'case-study/super-chennai.html',
      sortOrder: 1,
      showOnHome: true,
      isActive: true
    },
    {
      id: 2,
      client: 'Dr.B',
      title: 'Grew Dr B to 60K Followers',
      highlightText: '60K',
      category: 'HPC',
      tags: ['Web', 'Videography', 'Healthcare'],
      shortDesc: 'Built a strong Instagram presence from zero through consistent content and community growth.',
      image: '/images/6_2.png',
      videoUrl: '/videos/dr.b-website_combine_loop_mp4.mp4',
      link: 'case-study/dr-b.html',
      sortOrder: 2,
      showOnHome: true,
      isActive: true
    },
    {
      id: 3,
      client: 'DRA',
      title: 'Scaled DRA 7x Across Social Platforms',
      highlightText: '7x',
      category: 'real-estate',
      tags: ['Social Media', 'Real Estate'],
      shortDesc: 'Grew Instagram from 7K to 50K and YouTube from 2K to 20K through strategic content.',
      image: '/images/dra-p-1080.png',
      videoUrl: '/videos/DRA-websites_3-1_mp4.mp4',
      link: 'case-study/dra.html',
      sortOrder: 3,
      showOnHome: true,
      isActive: true
    },
    {
      id: 4,
      client: 'NATURALS',
      title: 'Brought Naturals Customer First Campaigns to Life Offline',
      highlightText: 'First Campaigns',
      category: 'lifestyle',
      tags: ['Social Media', 'Beauty & Personal Care'],
      shortDesc: 'Executed campaign concepts, ad film shoots, and model shoots to strengthen brand visibility.',
      image: '/images/9.webp',
      videoUrl: '/videos/naturals_1-1_mp4.mp4',
      link: 'case-study/naturals.html',
      sortOrder: 4,
      showOnHome: true,
      isActive: true
    },
    {
      id: 5,
      client: 'Soft Serve',
      title: 'Transformed Soft Serve Into a Local Buzz',
      highlightText: 'Local Buzz',
      category: 'restaurant',
      tags: ['Social Media', 'Packaging', 'Restaurant'],
      shortDesc: 'Delivered 360° branding, footfall-driven campaigns, and viral social content.',
      image: '/images/16.webp',
      videoUrl: '/videos/softserve-website-1_mp4.mp4',
      link: 'case-study/soft-serve.html',
      sortOrder: 5,
      featured: false,
      showOnHome: true,
      isActive: true
    },
    {
      id: 6,
      client: 'kkix',
      title: 'Built KKIX Customs From Idea To Cult Brand',
      highlightText: 'Cult Brand',
      category: 'lifestyle',
      tags: ['Full Product Design', 'E-commerce'],
      shortDesc: 'Designed The Products, Crafted The Identity, And Grew A 10K-Strong Community Loved By Celebrities And Enthusiasts.',
      image: '/images/2.webp',
      videoUrl: '/videos/KKIX_Customs_1_hqjhgc-1_mp4.mp4',
      link: 'case-study/kkix.html',
      sortOrder: 6,
      showOnHome: false,
      isActive: true
    },
    {
      id: 7,
      client: 'Cha Wellness',
      title: 'Scaled CHA Wellness Sales 4x',
      highlightText: '4x',
      category: 'fnb',
      tags: ['Full Product Design', 'E-commerce'],
      shortDesc: 'Built the brand from scratch with 360° marketing, branding, and a conversion-focused website.',
      image: '/images/1.webp',
      videoUrl: '',
      link: 'case-study/cha-wellness.html',
      sortOrder: 7,
      showOnHome: false,
      isActive: true
    },
    {
      id: 8,
      client: 'Everealth',
      title: 'Launched Everealth With A Strong Foundation',
      highlightText: 'Strong Foundation',
      category: 'HPC',
      tags: ['Full Product Design', 'E-commerce'],
      shortDesc: 'Crafted The Brand Identity, Packaging, And Website To Give The Brand A Head Start From Day One.',
      image: '/images/5.webp',
      videoUrl: '/videos/Everealth-motion_mp4.mp4',
      link: 'case-study/everealth.html',
      sortOrder: 8,
      showOnHome: true,
      isActive: true
    },
    {
      id: 9,
      client: 'Chaitanya',
      title: 'Grew Chaitanya From 800 To 6K',
      highlightText: '6K',
      category: 'real-estate',
      tags: ['Social Media', 'E-commerce'],
      shortDesc: "Scaled The Brand's Social Presence Nearly 8x In Just Three Months Through Focused Content Strategy",
      image: '/images/3.webp',
      videoUrl: '',
      link: '#',
      sortOrder: 9,
      showOnHome: false,
      isActive: true
    },
    {
      id: 10,
      client: 'BBCL Homes',
      title: "Reduced BBCL's Cost Per Lead By 35%",
      highlightText: '35%',
      category: 'real-estate',
      tags: ['Social Media', 'Marketing', 'Real Estate'],
      shortDesc: 'Optimized The Digital Funnel Through Performance Marketing, Content, And Web Experience To Improve Lead Acquisition Efficiency.',
      image: '/images/8.webp',
      videoUrl: '',
      link: '#',
      sortOrder: 10,
      showOnHome: false,
      isActive: true
    },
    {
      id: 11,
      client: 'Decorgeous',
      title: 'Grew Decorgeous from 72 to 19K Followers',
      highlightText: '19K',
      category: 'fnb',
      tags: ['Web', 'Luxury Furniture'],
      shortDesc: 'Expanded social presence rapidly with content-driven growth over a three-month period.',
      image: '/images/13.webp',
      videoUrl: '',
      link: 'case-study/decorgeous.html',
      sortOrder: 11,
      showOnHome: false,
      isActive: true
    },
    {
      id: 12,
      client: 'Aave Derm',
      title: 'Built Aave Derm from Brand to Shelf',
      highlightText: 'Brand to Shelf',
      category: 'lifestyle',
      tags: ['Social Media', 'Branding'],
      shortDesc: 'Developed branding, product packaging, and social presence to establish a strong launch identity.',
      image: '/images/Aavederm-thumb.png',
      videoUrl: '',
      link: '#',
      sortOrder: 12,
      showOnHome: false,
      isActive: true
    },
    {
      id: 13,
      client: 'Reboot',
      title: 'Introduced Reboot Podcasts to 10K Organic Followers',
      highlightText: '10K',
      category: 'HPC',
      tags: ['Social Media', 'Healthcare'],
      shortDesc: 'Grew a new Instagram account from zero with Health-centric content and community building organically.',
      image: '/images/10.webp',
      videoUrl: '',
      link: '#',
      sortOrder: 13,
      showOnHome: false,
      isActive: true
    },
    {
      id: 14,
      client: 'K Resorts',
      title: 'Boosted K-Resort Bookings by 22%',
      highlightText: '22%',
      category: 'lifestyle',
      tags: ['Web', 'Videography', 'Hospitality'],
      shortDesc: 'Delivered 360° social marketing, website optimization, and high-ranking SEO campaigns.',
      image: '/images/7.webp',
      videoUrl: '',
      link: '#',
      sortOrder: 14,
      showOnHome: false,
      isActive: true
    },
    {
      id: 15,
      client: 'Magic Box',
      title: 'Built Experiences That Extended Beyond The Product',
      highlightText: 'Extended Beyond',
      category: 'fnb',
      tags: ['Social Media', 'Gifting'],
      shortDesc: 'Delivered 360° social marketing, website optimization, and high-ranking SEO campaigns.',
      image: '/images/14.webp',
      videoUrl: '',
      link: '#',
      sortOrder: 15,
      showOnHome: false,
      isActive: true
    },
    {
      id: 16,
      client: 'Sui Circle',
      title: 'Redefined SUI Circle with 360° Branding',
      highlightText: '360°',
      category: 'lifestyle',
      tags: ['Social Media', 'Lifestyle'],
      shortDesc: 'Refreshed the brand identity and social presence to create a stronger market perception.',
      image: '/images/18.webp',
      videoUrl: '',
      link: '#',
      sortOrder: 16,
      isActive: true
    }
  ],

  // ── Case Studies Collection ────────────────────────────────────────────────
  caseStudies: [
    {
      id: 1,
      title: 'Scaling D2C Wellness with Cultural Branding',
      slug: 'cha-wellness',
      client: 'Cha Wellness',
      category: 'Branding & Social',
      summary: 'How we revitalized an organic matcha brand to capture Gen Z beverage enthusiasts in metropolitan hubs.',
      coverImage: '/images/Cha_3.png',
      metrics: { reach: '+340%', engagement: '6.8%', roas: '4.2x' },
      content: 'Detailed breakdown of the strategy, production, and rollout of the Cha Wellness visual refresh.',
      isPublished: true
    },
    {
      id: 2,
      title: 'Modernizing Premium Real Estate Campaigns',
      slug: 'bbcl-homes',
      client: 'BBCL Homes',
      category: 'Performance & Web',
      summary: 'Generating over 1,200 high-intent homeowner leads in 90 days through cinematic interactive landing pages.',
      coverImage: '/images/BBCL_2.png',
      metrics: { leads: '1,200+', cacReduction: '-32%', salesValue: '₹48 Cr' },
      content: 'A comprehensive study on performance marketing architecture for premium gated villa projects.',
      isPublished: true
    },
    {
      id: 3,
      title: 'Redefining Medical Aesthetics in South India',
      slug: 'dr-b-clinic',
      client: 'Dr. B Clinic',
      category: 'Rebranding & Video',
      summary: 'De-stigmatizing aesthetic treatments with sleek educational storytelling and doctor-led reels.',
      coverImage: '/images/Dr-B_1.png',
      metrics: { followers: '+85K', bookingRate: '+190%', viewCount: '4.5M' },
      content: 'How transparent video production and minimalist identity boosted patient trust and clinic appointments.',
      isPublished: true
    }
  ],

  // ── Blogs Collection ───────────────────────────────────────────────────────
  blogs: [
    {
      id: 1,
      title: 'Rajparis × Cloutgency: Building a Real Estate Brand That Speaks to Chennai With Confidence',
      slug: 'rajparis-x-cloutgency',
      author: 'Cloutgency',
      readTime: '2 min read',
      publishedAt: '2026-09-08',
      excerpt: 'There is a version of a real estate brand that builds excellent properties and lets the work speak for itself.And then there is the version that builds excellent properties and makes sure the right people hear about it, in the right way, in every room that matters.',
      coverImage: '/images/main-slide-16.9.jpg',
      tags: ['Marketing', 'Performance'],
      content: '',
      isPublished: true
    },
    {
      id: 2,
      title: 'Super Chennai × Cloutgency: How We Turned a Cultural Festival Into a City Wide Movement',
      slug: 'super-chennai-x-cloutgency',
      author: 'Cloutgency',
      readTime: '2 min read',
      publishedAt: '2026-08-12',
      excerpt: 'Some clients have a budget. Some have a mission.When Cloutgency first sat down with SuperChennai, there were zero followers and one big idea - that Chennai deserved its own voice on the internet. A year later, 1.2 million people agreed.',
      coverImage: '/images/kow-sheek.png',
      tags: ['Lifestyle', 'Case study'],
      content: '',
      isPublished: true
    },
    {
      id: 3,
      title: 'DR. B × Cloutgency: How 2 Years of Trust Built Chennai\'s Most Recognised Skin Brand',
      slug: 'drb-x-cloutgency',
      author: 'Cloutgency',
      readTime: '3 min read',
      publishedAt: '2026-07-24',
      excerpt: 'Some partnerships are projects.Some are something else entirely.When Cloutgency first sat down with Dr. Bhairavi Senthil, the dermatologist, the expert, the face and force behind what would become one of Chennai\'s most.............',
      coverImage: '/images/Dr.-B---Blog---hero-image---web.jpg.jpeg',
      tags: ['Healthcare', 'Case study'],
      content: '',
      isPublished: true
    },
    {
      id: 4,
      title: 'The Psychology of Colour in Branding: Why Your Brand Colour Is Either Making or Losing You Money?',
      slug: 'psychology-of-colour-in-branding',
      author: 'Cloutgency',
      readTime: '3 min read',
      publishedAt: '2026-07-10',
      excerpt: 'Colour psychology drives every buying decision. Discover what your brand colour says and how to fix it. By Cloutgency, Chennai\'s branding agency.',
      coverImage: '/images/Hero_1.jpg',
      tags: ['Branding', 'Psychology'],
      content: '',
      isPublished: true
    },
    {
      id: 5,
      title: 'Branding vs Digital Marketing: Which One Actually Grows Your Business?',
      slug: 'branding-vs-digital-marketing',
      author: 'Cloutgency',
      readTime: '2 min read',
      publishedAt: '2026-06-10',
      excerpt: 'Branding vs digital marketing is not a choice,it is a sequence. Branding before marketing is the correct order because branding defines who you are, what you stand for, and why anyone should care. Digital marketing then amplifies that message to the right audience.',
      coverImage: '/images/Hero.jpg',
      tags: ['Branding', 'Marketing'],
      content: '',
      isPublished: true
    },
    {
      id: 6,
      title: 'How to Choose the Right Creative Agency for Your Brand Strategy',
      slug: 'how-to-choose-a-creative-agency-for-brand-strategy',
      author: 'Cloutgency',
      readTime: '2 min read',
      publishedAt: '2026-05-10',
      excerpt: 'The right agency asks sharp questions before presenting solutions, has proven experience in your industry, and offers strategic thinking alongside creative execution.',
      coverImage: '/images/1_12.png',
      tags: ['Strategy', 'Branding'],
      content: '',
      isPublished: true
    }
  ],

  // ── Team Members Collection ────────────────────────────────────────────────
  team: [
    {
      id: 1,
      name: 'Naresh',
      role: 'Creative Director & Founder',
      bio: 'Visionary brand architect leading creative direction, digital narrative, and tech-driven campaigns.',
      image: '/images/Flower.svg',
      linkedinUrl: 'https://www.linkedin.com/company/cloutgency/',
      sortOrder: 1,
      isActive: true
    },
    {
      id: 2,
      name: 'Arun',
      role: 'Lead Performance Strategist',
      bio: 'Data scientist turned growth marketer specializing in high-ROAS ad campaigns and conversion optimization.',
      image: '/images/Flower.svg',
      linkedinUrl: 'https://www.linkedin.com/company/cloutgency/',
      sortOrder: 2,
      isActive: true
    },
    {
      id: 3,
      name: 'Priya',
      role: 'Head of Visual Identity',
      bio: 'Crafting luxury design systems, bespoke typography, and unforgettable art direction.',
      image: '/images/Flower.svg',
      linkedinUrl: 'https://www.linkedin.com/company/cloutgency/',
      sortOrder: 3,
      isActive: true
    }
  ],

  // Customer Stories videos (Content Collections → Testimonials). page = 'home' or 'about'
  testimonials: [
    {
      "id": 1,
      "page": "home",
      "name": "Ranjeeth Rathod",
      "role": "MD - DRA Homes, Superchennai",
      "text": "Cloutgency understands what Gen-Z & Gen Alpha audience want, they bring fresh and vibrant ideas to life.",
      "video": "/videos/testimonials/optimized/dra-ranjeeth-coloured-1.web.mp4",
      "poster": "/videos/testimonials/dra-ranjeeth-coloured-1.jpg",
      "sortOrder": 1,
      "isActive": true
    },
    {
      "id": 2,
      "page": "home",
      "name": "Dr. Bhairavi Senthil",
      "role": "Founder - DR.B 360 DERMATOLOGY EXPERIENTIAL CENTER",
      "text": "Cloutgency delivered exactly what I envisioned for my clinic - creative, sharp, receptive. Two years in, and I've found family in this team",
      "video": "/videos/testimonials/optimized/dr-b-testimonial.web.mp4",
      "poster": "/videos/testimonials/dr-b-testimonial.jpg",
      "sortOrder": 2,
      "isActive": true
    },
    {
      "id": 3,
      "page": "home",
      "name": "Anush Rajasekaran",
      "role": "Co-Founder - Soft Serve.co",
      "text": "Cloutgency is doing a phenomenal job in the marketing game, their team of fresh & talented minds are easy to work with.",
      "video": "/videos/testimonials/optimized/soft-serve-testimony.web.mp4",
      "poster": "/videos/testimonials/soft-serve-testimony.jpg",
      "sortOrder": 3,
      "isActive": true
    },
    {
      "id": 4,
      "page": "home",
      "name": "Rajparis",
      "role": "Client testimonial",
      "text": "",
      "video": "/videos/testimonials/optimized/rajparis-testimonial-updated-version.web.mp4",
      "poster": "/videos/testimonials/rajparis-testimonial-updated-version.jpg",
      "sortOrder": 4,
      "isActive": true
    },
    {
      "id": 5,
      "page": "home",
      "name": "Murali",
      "role": "Client testimonial",
      "text": "",
      "video": "/videos/testimonials/optimized/murali-testimonial-final.web.mp4",
      "poster": "/videos/testimonials/murali-testimonial-final.jpg",
      "sortOrder": 5,
      "isActive": true
    },
    {
      "id": 6,
      "page": "home",
      "name": "Anantha",
      "role": "Client testimonial",
      "text": "",
      "video": "/videos/testimonials/optimized/anantha-testimonial.web.mp4",
      "poster": "/videos/testimonials/anantha-testimonial.jpg",
      "sortOrder": 6,
      "isActive": true
    },
    {
      "id": 7,
      "page": "home",
      "name": "Manoj Vasudevan",
      "role": "Head of Sales & Marketing - DRA Homes",
      "text": "Clout team made an exceptional job in scaling our social media presence in a very short time, it's been a fun & exciting journey with them.",
      "video": "/videos/testimonials/optimized/dra-x-cloutgency-v1.web.mp4",
      "poster": "/videos/testimonials/dra-x-cloutgency-v1.jpg",
      "sortOrder": 7,
      "isActive": true
    },
    {
      "id": 8,
      "page": "about",
      "name": "Ranjith Rathod",
      "role": "MD - DRA Homes, Superchennai",
      "text": "Cloutgency understands what Gen-Z & Gen Alpha audience want, they bring fresh and vibrant ideas to life.",
      "video": "/videos/testimonials/optimized/dra-ranjeeth-coloured-1.web.mp4",
      "poster": "/videos/testimonials/dra-ranjeeth-coloured-1.jpg",
      "sortOrder": 1,
      "isActive": true
    },
    {
      "id": 9,
      "page": "about",
      "name": "Dr. Bhairavi Senthil",
      "role": "Founder - DR.B 360 DERMATOLOGY EXPERIENTIAL CENTER",
      "text": "Cloutgency delivered exactly what I envisioned for my clinic - creative, sharp, receptive. Two years in, and I've found family in this team",
      "video": "/videos/testimonials/optimized/dr-b-testimonial.web.mp4",
      "poster": "/videos/testimonials/dr-b-testimonial.jpg",
      "sortOrder": 2,
      "isActive": true
    },
    {
      "id": 10,
      "page": "about",
      "name": "Anush Rajasekaran",
      "role": "Co-Founder - Soft Serve.co",
      "text": "Cloutgency is doing a phenomenal job in the marketing game, their team of fresh & talented minds are easy to work with.",
      "video": "/videos/testimonials/optimized/soft-serve-testimony.web.mp4",
      "poster": "/videos/testimonials/soft-serve-testimony.jpg",
      "sortOrder": 3,
      "isActive": true
    },
    {
      "id": 11,
      "page": "about",
      "name": "Manoj Vasudevan",
      "role": "Head of Sales & Marketing - DRA Homes",
      "text": "Clout team made an exceptional job in scaling our social media presence in a very short time, it's been a fun & exciting journey with them.",
      "video": "/videos/testimonials/optimized/dra-x-cloutgency-v1.web.mp4",
      "poster": "/videos/testimonials/dra-x-cloutgency-v1.jpg",
      "sortOrder": 4,
      "isActive": true
    }
  ],

  // Homepage services cube (Content Collections → Services)
  serviceCube: [
    {
      "id": 1,
      "name": "Branding",
      "line": "Identity *built to convert*, not just look pretty.",
      "points": [
        "Identity",
        "Strategy",
        "Positioning",
        "Guidelines"
      ],
      "media": "/videos/clout-SEO_mp4.mp4",
      "poster": "/videos/clout-SEO_poster.0000000.jpg",
      "alt": "Branding work",
      "sortOrder": 1,
      "isActive": true
    },
    {
      "id": 2,
      "name": "Digital Marketing",
      "line": "Culture moves fast. We build presence that *keeps pace*.",
      "points": [
        "Social Media",
        "Strategy",
        "Content Calendar",
        "Community Mgmt"
      ],
      "media": "/videos/digital-marketing_1_mp4.mp4",
      "poster": "/videos/digital-marketing_1_poster.0000000.jpg",
      "alt": "Digital marketing work",
      "sortOrder": 2,
      "isActive": true
    },
    {
      "id": 3,
      "name": "Content Creation",
      "line": "Scroll speed is brutal. Our content *survives it*.",
      "points": [
        "Video Production",
        "Photography",
        "Motion Graphics",
        "Copywriting"
      ],
      "media": "/videos/digital-marketing_1_mp4.mp4",
      "poster": "/videos/digital-marketing_1_poster.0000000.jpg",
      "alt": "Content creation work",
      "sortOrder": 3,
      "isActive": true
    },
    {
      "id": 4,
      "name": "Performance Marketing",
      "line": "Anyone can get clicks. *We get customers.*",
      "points": [
        "Meta & Google Ads",
        "Funnel Optimization",
        "E-Commerce",
        "AI Automation"
      ],
      "media": "/videos/performace-marketing_mp4.mp4",
      "poster": "/videos/performace-marketing_poster.0000000.jpg",
      "alt": "Performance marketing work",
      "sortOrder": 4,
      "isActive": true
    },
    {
      "id": 5,
      "name": "Web Design",
      "line": "Your site is judged in *3 seconds*. We make them count.",
      "points": [
        "UI/UX",
        "Development",
        "CRO",
        "SEO"
      ],
      "media": "/videos/Web_mp4.mp4",
      "poster": "/videos/Web_poster.0000000.jpg",
      "alt": "Web design work",
      "sortOrder": 5,
      "isActive": true
    }
  ],

  // ── Career Opportunities ───────────────────────────────────────────────────
  careers: [
    {
      id: 1,
      title: "Video Editor",
      slug: "video-editor",
      category: "Video & Motion",
      employmentType: "Full Time",
      location: "Chennai",
      openRoles: "2 Open Roles",
      experience: "1+ years",
      shortDesc: "We're looking for a Video Editor who sees the story hidden inside the footage. Someone who can take raw clips, shape narratives, and deliver content that keeps people watching. You understand that great editing is more than transitions and effects.",
      overview: "We're looking for a Video Editor who sees the story hidden inside the footage. Someone who can take raw clips, shape narratives, and deliver content that keeps people watching. You understand that great editing is more than transitions and effects — it's pacing, emotion, timing, and knowing exactly what to keep and what to cut.\n\nIf you care about storytelling as much as technical execution, you'll fit right in.\n\nGreat content doesn't just look good. It makes people feel something.",
      requirements: [
        "1+ years of experience in video editing, post-production, content creation, or a related creative role.",
        "Strong editing skills across formats — short-form social content, brand films, ad campaigns, YouTube videos, and everything in between.",
        "Proficient in editing software such as Premiere Pro or equivalent. After Effects and motion graphics experience are a strong bonus.",
        "A strong storytelling instinct that goes beyond transitions and trending audio - you understand pacing, narrative structure, audience retention, and emotional impact.",
        "Comfortable working in a fast-paced environment without compromising quality - you can manage feedback, tight deadlines, and changing priorities effectively.",
        "A portfolio that demonstrates versatility - not just polished edits, but clear examples of how your editing enhanced the story, message, or performance of the content."
      ],
      responsibilities: [
        "Own the post-production process end-to-end - from raw footage to final delivery.",
        "Edit across formats: social content, ad films, brand campaigns, product videos, and YouTube content.",
        "Edit with intent - every cut, transition, and audio choice should serve the story.",
        "Collaborate closely with creative and strategy teams to bring ideas to life.",
        "Stay on top of platform trends, formats, and what's actually performing - Reels, YouTube, and beyond.",
        "Manage your own timelines, revisions, and deliverables without needing to be chased."
      ],
      benefits: [
        "Real projects from day one - brand campaigns, ad films, and content seen by real audiences.",
        "A creative environment that values storytelling and craft - not just speed.",
        "Direct collaboration with creative leads and strategists who push the work further.",
        "Room to grow fast - editing, motion design, creative direction, and content strategy are all paths forward.",
        "A team that genuinely enjoys what they build - and the people they build it with."
      ],
      applyUrl: "/careers/apply-job",
      sortOrder: 1,
      status: 'draft',
      isActive: false,
      isPublished: false,
      featured: true
    },
    {
      id: 2,
      title: "Graphic Designer",
      slug: "graphic-designer",
      category: "Design & Creative",
      employmentType: "Full Time",
      location: "Chennai",
      openRoles: "2 Open Roles",
      experience: "2–4 years",
      shortDesc: "We're looking for a designer who thinks in ideas first and pixels second. Someone with a strong visual instinct, a hunger to make things that actually land, and the craft to back it up. You'll work across brand identity, social content, campaigns, and everything in between.",
      overview: "We're looking for a designer who thinks in ideas first and pixels second. Someone with a strong visual instinct, a hunger to make things that actually land, and the craft to back it up. You'll work across brand identity, social content, campaigns, and everything in between - for consumer brands that need to matter to the right people.\n\nIf you care about the details nobody asked you to care about, you'll fit right in.",
      requirements: [
        "2–4 years of experience in graphic design, visual communication, or brand design.",
        "A portfolio that shows range - social content, brand identity, and campaign work, not just one lane.",
        "Proficiency in Illustrator, and Photoshop. Motion Design skills are a strong bonus.",
        "A point of view - you should be able to tell us why a design decision works, not just that it looks good.",
        "Comfortable taking briefs, pushing them further, and presenting the thinking behind it."
      ],
      responsibilities: [
        "Design across brand identity, social media, campaigns, digital ads, and marketing collateral.",
        "Work closely with strategists and content leads to translate briefs into sharp visual output.",
        "Maintain and evolve brand systems for multiple clients across categories.",
        "Deliver work that's on-brief, on-brand, and on time — without letting quality slip under pressure.",
        "Stay plugged into design trends, platform behaviour, and cultural movements that affect how brands show up.",
        "Contribute ideas in concepting sessions — not just execution after the thinking is done."
      ],
      benefits: [
        "The chance to work on real brands with real stakes — not spec work or internal decks.",
        "Direct access to founders and creative leads who will push your work and your thinking.",
        "A culture that takes craft seriously — we care about the difference between good and great.",
        "Room to grow fast — we promote on output, not tenure.",
        "A team that's as invested in your growth as it is in the work."
      ],
      applyUrl: "/careers/apply-job",
      sortOrder: 2,
      status: 'draft',
      isActive: false,
      isPublished: false,
      featured: true
    },
    {
      id: 3,
      title: "Junior Graphic Designer",
      slug: "junior-graphic-designer",
      category: "Design & Creative",
      employmentType: "Full Time",
      location: "Chennai",
      openRoles: "1 Open Role",
      experience: "0–1 year",
      shortDesc: "We're looking for a young designer who's hungry to learn and grow fast. Someone with sharp visual instinct, a good eye for detail, and the drive to turn briefs into work that actually lands. Freshers welcome.",
      overview: "We're looking for a young designer who's hungry to learn and grow fast. Someone with sharp visual instinct, a good eye for detail, and the drive to turn briefs into work that actually lands. You'll get hands-on across ad creatives, social content, and web assets - for consumer brands that need to matter to the right people.",
      requirements: [
        "0–1 year experience in graphic design; freshers welcome.",
        "Working knowledge of Photoshop and Illustrator; Canva a must; Figma is a plus.",
        "A portfolio showing social posts, ad creatives or web assets.",
        "A good eye for detail and willingness to iterate on feedback.",
        "Comfortable juggling tasks across teams in a fast paced setup."
      ],
      responsibilities: [
        "Create engaging digital and social media graphics.",
        "Assist senior designers in campaign asset creation.",
        "Maintain branding guidelines across client assets.",
        "Prepare production-ready design files.",
        "Participate in brainstorming and creative concepting sessions."
      ],
      benefits: [
        "Mentorship from experienced creative directors and senior designers.",
        "Opportunity to work on established and emerging brands.",
        "Accelerated career progression based on talent and output.",
        "Dynamic, fun agency atmosphere in Chennai."
      ],
      applyUrl: "/careers/apply-job",
      sortOrder: 3,
      status: 'draft',
      isActive: false,
      isPublished: false,
      featured: false
    },
    {
      id: 4,
      title: "Product Manager Intern",
      slug: "product-manager-intern",
      category: "Product & Tech",
      employmentType: "Internship",
      location: "Chennai",
      openRoles: "1 Open Role (Fresher)",
      experience: "Fresher",
      shortDesc: "We're looking for a Product Manager Intern who wants to build things that actually ship. Someone curious, structured, and eager to bridge the gap between ideas, design, and execution.",
      overview: "We're looking for a Product Manager Intern who wants to build things that actually ship. Someone curious, structured, and eager to bridge the gap between ideas, design, and execution. You'll work closely with founders, designers, and developers to take products from concept to launch.",
      requirements: [
        "Freshers, pre-final or final year students with strong analytical and problem-solving skills.",
        "Passion for consumer tech, UI/UX, and digital products.",
        "Clear written and verbal communication skills.",
        "Familiarity with Figma, Notion, or product management tools is a plus.",
        "Ability to break complex problems into simple actionable tasks."
      ],
      responsibilities: [
        "Collaborate with engineering and design to define product specifications.",
        "Map user journeys and gather client/user feedback.",
        "Track sprint deliverables and ensure milestones are met.",
        "Conduct competitive benchmarking and market research.",
        "Document feature requirements and release notes."
      ],
      benefits: [
        "Direct mentorship from founders and lead product managers.",
        "Experience building live digital products used by real consumers.",
        "High-impact ownership from week one.",
        "Opportunity for a full-time PPO conversion based on performance."
      ],
      applyUrl: "/careers/apply-web-internship",
      sortOrder: 4,
      status: 'draft',
      isActive: false,
      isPublished: false,
      featured: true
    },
    {
      id: 5,
      title: "Web Development Intern",
      slug: "web-development-intern",
      category: "Product & Tech",
      employmentType: "Internship",
      location: "Chennai",
      openRoles: "2 Open Roles (Fresher)",
      experience: "Fresher",
      shortDesc: "We're looking for a Web Development Intern who loves turning designs into clean, responsive, and high-performance websites with slick animations and interactions.",
      overview: "We're looking for a Web Development Intern who loves turning designs into clean, responsive, and high-performance websites. If you have an eye for detail, care about animations and interactions, and want to build real-world digital experiences for ambitious brands, this is for you.",
      requirements: [
        "Strong foundation in HTML5, CSS3/SCSS, and modern JavaScript (ES6+).",
        "Experience with modern web frameworks or responsive design principles.",
        "Basic understanding of Node.js, Git, and web performance optimization.",
        "Eye for pixel-perfect design translation and smooth micro-interactions (GSAP/CSS animation).",
        "Eagerness to learn and build real client projects."
      ],
      responsibilities: [
        "Translate Figma designs into pixel-perfect, responsive web pages.",
        "Implement interactions, micro-animations, and scroll effects.",
        "Ensure cross-browser compatibility and mobile responsiveness.",
        "Collaborate with backend engineers to integrate APIs and dynamic content.",
        "Optimize web assets and code for speed, accessibility, and SEO."
      ],
      benefits: [
        "Hands-on experience shipping production websites for real brands.",
        "Learn modern frontend performance, animation techniques, and full-stack integration.",
        "One-on-one mentorship from senior developers.",
        "Pathway to full-time junior developer role upon successful internship."
      ],
      applyUrl: "/careers/apply-web-internship",
      sortOrder: 5,
      status: 'draft',
      isActive: false,
      isPublished: false,
      featured: true
    },
    {
      id: 6,
      title: "Content Creator Intern",
      slug: "content-creator-intern",
      category: "Content & Copywriting",
      employmentType: "Internship",
      location: "Chennai",
      openRoles: "1 Open Role (Fresher)",
      experience: "Fresher",
      shortDesc: "We're looking for a Content Creator Intern who lives and breathes social media, trends, and storytelling. Someone who can pick up a phone, shoot, script, and create engaging content that stops the scroll.",
      overview: "We're looking for a Content Creator Intern who lives and breathes social media, trends, and storytelling. Someone who can pick up a phone, shoot, script, and create engaging content that stops the scroll. If you know what makes people share, comment, and connect, let's talk.",
      requirements: [
        "Comfortable on camera or behind the lens shooting viral social formats.",
        "Deep understanding of Instagram Reels, YouTube Shorts, and viral culture.",
        "Proficiency with mobile video editing apps (CapCut, VN, etc.).",
        "Strong scripting and narrative skills with attention-grabbing hooks.",
        "Passion for pop culture, consumer brands, and internet trends."
      ],
      responsibilities: [
        "Ideate, script, and shoot short-form videos for agency and client social channels.",
        "Collaborate with creative strategists to produce trend-jacking content.",
        "Participate in on-site client shoots, events, and brand campaigns.",
        "Analyze social metrics and iterate on hooks, formats, and audio choices.",
        "Keep the content calendar active with fresh, engaging ideas."
      ],
      benefits: [
        "Build a killer portfolio with content reaching tens of thousands of viewers.",
        "Access to professional studio gear, lights, and editing tools.",
        "Creative freedom to test new formats and ideas.",
        "Opportunity to turn into a full-time content lead."
      ],
      applyUrl: "/careers/apply-web-internship",
      sortOrder: 6,
      status: 'draft',
      isActive: false,
      isPublished: false,
      featured: false
    },
    {
      id: 7,
      title: "Sales Intern",
      slug: "sales-intern",
      category: "Marketing & Growth",
      employmentType: "Internship",
      location: "Chennai",
      openRoles: "1 Open Role (Fresher)",
      experience: "Fresher",
      shortDesc: "We're looking for a driven, communicative, and hungry Sales Intern to join our business development team. You'll learn how a creative agency pitches, negotiates, and wins brand partnerships.",
      overview: "We're looking for a driven, communicative, and hungry Sales Intern to join our business development team. You'll learn how a creative agency pitches, negotiates, and wins brand partnerships. If you're confident, love meeting people, and want to learn sales from the ground up, apply now.",
      requirements: [
        "Outgoing, confident communicator with persuasive verbal and written English.",
        "Hunger to learn business development, client pitching, and relationship building.",
        "Organized and proactive with email outreach and follow-ups.",
        "Interest in advertising, branding, and digital media industry.",
        "Tenacity and resilience in prospecting new clients."
      ],
      responsibilities: [
        "Research and identify prospective brand partners and decision makers.",
        "Assist in preparing customized agency pitch decks and proposals.",
        "Manage outreach through LinkedIn, email, and discovery calls.",
        "Coordinate meetings and assist in client presentations.",
        "Track pipeline progress in CRM and report insights to management."
      ],
      benefits: [
        "Front-row seat to deal-making with high-profile brands.",
        "Direct coaching from agency founders on negotiation and sales psychology.",
        "Lucrative incentive opportunities for closed client partnerships.",
        "High probability of full-time Business Development Executive offer."
      ],
      applyUrl: "/careers/apply-web-internship",
      sortOrder: 7,
      status: 'draft',
      isActive: false,
      isPublished: false,
      featured: false
    },
    {
      id: 8,
      title: "Content Writer Intern",
      slug: "content-writer-intern",
      category: "Content & Copywriting",
      employmentType: "Internship",
      location: "Chennai",
      openRoles: "1 Open Role (Fresher)",
      experience: "Fresher",
      shortDesc: "We're looking for a wordsmith who can capture brand voices, craft compelling narratives, and write copy that converts. From social captions and blog posts to pitch decks and website copy.",
      overview: "We're looking for a wordsmith who can capture brand voices, craft compelling narratives, and write copy that converts. From social captions and blog posts to pitch decks and website copy, you'll write across multiple formats for exciting brands.",
      requirements: [
        "Flawless written English with strong grammar, tone modulation, and vocabulary.",
        "Ability to write catchy headlines, punchy hooks, and structured long-form articles.",
        "Portfolio or samples of articles, blogs, social posts, or creative writing.",
        "Understanding of SEO basics and search-friendly content writing.",
        "Receptive to creative feedback and quick turnarounds."
      ],
      responsibilities: [
        "Write engaging social media copy, captions, and script treatments.",
        "Research and draft SEO-optimized blog posts and industry articles.",
        "Write website copy, landing pages, and email newsletters.",
        "Develop distinctive brand tones and copy guidelines for new clients.",
        "Proofread and polish agency communications and decks."
      ],
      benefits: [
        "Byline on high-ranking articles and published campaigns for leading brands.",
        "Daily feedback from senior copywriters and creative directors.",
        "Master the craft of conversion copywriting and brand storytelling.",
        "Full-time copywriter offer for standout performers."
      ],
      applyUrl: "/careers/apply-web-internship",
      sortOrder: 8,
      status: 'draft',
      isActive: false,
      isPublished: false,
      featured: false
    },
    {
      id: 9,
      title: "Graphic Designer Intern",
      slug: "graphic-designer-intern",
      category: "Design & Creative",
      employmentType: "Internship",
      location: "Chennai",
      openRoles: "1 Open Role (Fresher)",
      experience: "Fresher",
      shortDesc: "We're looking for a hungry, creative Graphic Designer Intern to join our design studio. You'll work on brand identity, social creatives, digital campaigns, and marketing collateral under the mentorship of senior designers. Freshers welcome!",
      overview: "We're looking for a hungry, creative Graphic Designer Intern to join our design studio. You'll work on brand identity, social creatives, digital campaigns, and marketing collateral under the mentorship of senior designers. Freshers welcome!",
      requirements: [
        "Good understanding of design principles: typography, grid, layout, and color theory.",
        "Familiarity with Adobe Photoshop, Illustrator, and Canva. Figma is a bonus.",
        "Portfolio of sample design projects (college work, personal projects, or redesigns).",
        "Enthusiastic attitude with eagerness to take feedback and refine work.",
        "Ability to meet deadlines in a fast-paced agency setting."
      ],
      responsibilities: [
        "Design social media graphics, posters, and digital ads for client accounts.",
        "Assist senior designers in creating logo options and brand identity assets.",
        "Format presentation decks and marketing collateral.",
        "Prepare assets for web and print production.",
        "Stay updated with modern visual design trends."
      ],
      benefits: [
        "Work on real client deliverables seen across digital platforms.",
        "Rapid skill development under experienced art directors.",
        "Access to agency design tools, mockups, and premium font libraries.",
        "Path to junior graphic designer role upon completion."
      ],
      applyUrl: "/careers/apply-web-internship",
      sortOrder: 9,
      status: 'draft',
      isActive: false,
      isPublished: false,
      featured: false
    },
    {
      id: 10,
      title: "Video Editor Intern",
      slug: "video-editor-intern",
      category: "Video & Motion",
      employmentType: "Internship",
      location: "Chennai",
      openRoles: "1 Open Role (Fresher)",
      experience: "Fresher",
      shortDesc: "We're looking for a Video Editor Intern who understands pacing, music sync, and modern social video formats (Reels, TikTok, YouTube Shorts). You'll work alongside our video team to edit fast-paced, high-engagement content for top brands.",
      overview: "We're looking for a Video Editor Intern who understands pacing, music sync, and modern social video formats (Reels, TikTok, YouTube Shorts). You'll work alongside our video team to edit fast-paced, high-engagement content for top brands.",
      requirements: [
        "Proficiency in Premiere Pro, Final Cut Pro, DaVinci Resolve, or CapCut.",
        "Strong sense of timing, rhythm, audio leveling, and visual pacing.",
        "Sample video reel or links to videos you have edited.",
        "Basic knowledge of color grading, subtitles, and motion graphics.",
        "Passionate about video storytelling and creator culture."
      ],
      responsibilities: [
        "Edit short-form vertical videos (Reels, Shorts) with kinetic typography and sound design.",
        "Assist in cutting rough assemblies for brand commercials and YouTube videos.",
        "Organize media bins, footage archives, and project files.",
        "Create engaging video thumbnails and teaser clips.",
        "Iterate on feedback and export videos in optimized codecs."
      ],
      benefits: [
        "Edit high-production footage shot with cinema cameras.",
        "Learn advanced editing workflows, pacing, and color science.",
        "Mentorship from experienced commercial video editors.",
        "High chance of absorption into full-time video editing team."
      ],
      applyUrl: "/careers/apply-web-internship",
      sortOrder: 10,
      status: 'draft',
      isActive: false,
      isPublished: false,
      featured: false
    },
    {
      id: 11,
      title: "Project Manager Intern",
      slug: "project-manager-intern",
      category: "Management",
      employmentType: "Internship",
      location: "Chennai",
      openRoles: "1 Open Role (Fresher)",
      experience: "Fresher",
      shortDesc: "We're looking for a detail-oriented Project Manager Intern to coordinate client deliverables, manage creative workflows, and ensure projects cross the finish line on time.",
      overview: "We're looking for a detail-oriented Project Manager Intern to coordinate client deliverables, manage creative workflows, and ensure projects cross the finish line on time. You will be the operational backbone connecting clients and creative teams.",
      requirements: [
        "Exceptional organizational skills, punctuality, and attention to detail.",
        "Clear communication and diplomatic coordination abilities.",
        "Comfortable with task tracking tools (Notion, Trello, Asana, Google Sheets).",
        "Problem-solving mindset under pressure.",
        "Interest in creative agency operations and management."
      ],
      responsibilities: [
        "Track client deliverables, revisions, and project timelines across teams.",
        "Coordinate task handoffs between writers, designers, editors, and developers.",
        "Schedule client review calls and document meeting action items.",
        "Ensure creative assets adhere to quality checklists before client delivery.",
        "Help streamline internal studio workflows."
      ],
      benefits: [
        "Master project management and operations in a premier creative agency.",
        "Direct interaction with leadership, department heads, and clients.",
        "Develop leadership, crisis-management, and negotiation skills.",
        "Fast-track to full-time Project Coordinator / Account Manager position."
      ],
      applyUrl: "/careers/apply-web-internship",
      sortOrder: 11,
      status: 'draft',
      isActive: false,
      isPublished: false,
      featured: false
    }
  ]
};

module.exports = defaultSeed;
