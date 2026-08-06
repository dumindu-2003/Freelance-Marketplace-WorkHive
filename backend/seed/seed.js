import dns from 'dns';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';

try {
  dns.setServers(['8.8.8.8', '1.1.1.1', ...dns.getServers()]);
} catch {
  // ignore
}

import User from '../models/User.js';
import Category from '../models/Category.js';
import Gig from '../models/Gig.js';
import Order from '../models/Order.js';
import Review from '../models/Review.js';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import Notification from '../models/Notification.js';
import Payment from '../models/Payment.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

const daysAgo = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
};

const daysFromNow = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d;
};

async function seed() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is not defined in .env');
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    console.log('Clearing existing collections...');
    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      Gig.deleteMany({}),
      Order.deleteMany({}),
      Review.deleteMany({}),
      Conversation.deleteMany({}),
      Message.deleteMany({}),
      Notification.deleteMany({}),
      Payment.deleteMany({}),
    ]);
    console.log('Collections cleared');

    // ─── Admin ───────────────────────────────────────────────────────────────
    const admin = await User.create({
      name: 'WorkHive Admin',
      email: 'admin@workhive.com',
      password: 'Admin123!',
      role: 'admin',
      isVerified: true,
      avatar: 'https://ui-avatars.com/api/?name=WorkHive+Admin&background=0D9488&color=fff&size=256',
      bio: 'Platform administrator for WorkHive freelance marketplace.',
      location: 'Colombo, Sri Lanka',
      profileCompletion: 100,
    });

    // ─── Clients ─────────────────────────────────────────────────────────────
    const [client1, client2, client3] = await User.create([
      {
        name: 'Sarah Mitchell',
        email: 'client1@workhive.com',
        password: 'Client123!',
        role: 'client',
        isVerified: true,
        avatar: 'https://ui-avatars.com/api/?name=Sarah+Mitchell&background=2563EB&color=fff&size=256',
        coverImage: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1600&q=80',
        title: 'Startup Founder & Product Manager',
        bio: 'Building SaaS products and always looking for talented freelancers to bring ideas to life. Based in Austin, focused on UX-driven growth.',
        location: 'Austin, TX',
        phone: '+1 512 555 0142',
        website: 'https://sarahmitchell.io',
        languages: [
          { name: 'English', level: 'Native' },
          { name: 'Spanish', level: 'Conversational' },
        ],
        profileCompletion: 80,
      },
      {
        name: 'James Okonkwo',
        email: 'client2@workhive.com',
        password: 'Client123!',
        role: 'client',
        isVerified: true,
        avatar: 'https://ui-avatars.com/api/?name=James+Okonkwo&background=DC2626&color=fff&size=256',
        coverImage: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1600&q=80',
        title: 'Marketing Director',
        bio: 'Leading brand campaigns for e-commerce and DTC brands. Need designers, copywriters, and video editors who ship fast.',
        location: 'London, UK',
        phone: '+44 20 7946 0958',
        languages: [
          { name: 'English', level: 'Native' },
          { name: 'French', level: 'Fluent' },
        ],
        profileCompletion: 75,
      },
      {
        name: 'Priya Sharma',
        email: 'client3@workhive.com',
        password: 'Client123!',
        role: 'client',
        isVerified: false,
        avatar: 'https://ui-avatars.com/api/?name=Priya+Sharma&background=7C3AED&color=fff&size=256',
        coverImage: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=1600&q=80',
        title: 'E-commerce Business Owner',
        bio: 'Running an online fashion boutique. Looking for branding, product photography retouching, and Shopify customization.',
        location: 'Mumbai, India',
        phone: '+91 98765 43210',
        languages: [
          { name: 'English', level: 'Fluent' },
          { name: 'Hindi', level: 'Native' },
        ],
        profileCompletion: 70,
      },
    ]);

    // ─── Freelancers ─────────────────────────────────────────────────────────
    const freelancers = await User.create([
      {
        name: 'Alex Rivera',
        email: 'alex.rivera@workhive.com',
        password: 'Freelancer123!',
        role: 'freelancer',
        isVerified: true,
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face',
        coverImage: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=1600&q=80',
        title: 'Brand Designer & Illustrator',
        bio: 'Award-winning brand designer with 8+ years creating memorable visual identities for startups and Fortune 500 companies. I specialize in logo systems, brand guidelines, and packaging that make products stand out on shelves and screens.',
        skills: ['Logo Design', 'Brand Identity', 'Illustration', 'Adobe Illustrator', 'Figma', 'Packaging Design', 'Typography'],
        languages: [
          { name: 'English', level: 'Native' },
          { name: 'Spanish', level: 'Fluent' },
        ],
        experience: [
          {
            title: 'Senior Brand Designer',
            company: 'Pentagram',
            location: 'New York, NY',
            from: new Date('2019-03-01'),
            to: new Date('2023-06-01'),
            current: false,
            description: 'Led brand identity projects for tech and lifestyle clients.',
          },
          {
            title: 'Freelance Designer',
            company: 'Self-employed',
            location: 'Remote',
            from: new Date('2023-07-01'),
            current: true,
            description: 'Full-time freelance brand and illustration work for global clients.',
          },
        ],
        education: [
          {
            school: 'Rhode Island School of Design',
            degree: 'BFA',
            fieldOfStudy: 'Graphic Design',
            from: new Date('2011-09-01'),
            to: new Date('2015-05-01'),
            description: 'Focus on visual systems and typography.',
          },
        ],
        portfolio: [
          {
            title: 'Bloom Coffee Rebrand',
            description: 'Complete visual identity for a specialty coffee chain across 40 locations.',
            image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&q=80',
            link: 'https://alexrivera.design/bloom',
          },
          {
            title: 'Nova Fintech Logo System',
            description: 'Scalable logo and icon library for a Series B fintech startup.',
            image: 'https://images.unsplash.com/photo-1634942537034-2531766767d1?w=800&q=80',
            link: 'https://alexrivera.design/nova',
          },
        ],
        location: 'Brooklyn, NY',
        phone: '+1 718 555 0199',
        website: 'https://alexrivera.design',
        hourlyRate: 85,
        rating: 4.9,
        reviewCount: 47,
        completedOrders: 52,
        totalEarnings: 28400,
        responseTime: 'within 1 hour',
        profileCompletion: 100,
      },
      {
        name: 'Maya Chen',
        email: 'maya.chen@workhive.com',
        password: 'Freelancer123!',
        role: 'freelancer',
        isVerified: true,
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop&crop=face',
        coverImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1600&q=80',
        title: 'Full-Stack Developer | React & Node.js',
        bio: 'Full-stack engineer who ships production-ready web apps. Expert in React, Next.js, Node.js, and MongoDB. I build clean, scalable codebases with great UX — from MVP to growth stage.',
        skills: ['React', 'Next.js', 'Node.js', 'TypeScript', 'MongoDB', 'PostgreSQL', 'Tailwind CSS', 'AWS'],
        languages: [
          { name: 'English', level: 'Fluent' },
          { name: 'Mandarin', level: 'Native' },
          { name: 'Japanese', level: 'Conversational' },
        ],
        experience: [
          {
            title: 'Senior Software Engineer',
            company: 'Stripe',
            location: 'San Francisco, CA',
            from: new Date('2020-01-01'),
            to: new Date('2024-02-01'),
            current: false,
            description: 'Built merchant dashboard features used by millions of businesses.',
          },
          {
            title: 'Independent Consultant',
            company: 'Self-employed',
            location: 'Remote',
            from: new Date('2024-03-01'),
            current: true,
            description: 'Helping startups build and scale web products.',
          },
        ],
        education: [
          {
            school: 'UC Berkeley',
            degree: 'BS',
            fieldOfStudy: 'Computer Science',
            from: new Date('2014-08-01'),
            to: new Date('2018-05-01'),
          },
        ],
        portfolio: [
          {
            title: 'TaskFlow SaaS',
            description: 'Project management platform with real-time collaboration.',
            image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80',
            link: 'https://mayachen.dev/taskflow',
          },
          {
            title: 'ShopLite E-commerce',
            description: 'Headless Shopify storefront with custom checkout.',
            image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&q=80',
            link: 'https://mayachen.dev/shoplite',
          },
        ],
        location: 'San Francisco, CA',
        website: 'https://mayachen.dev',
        hourlyRate: 120,
        rating: 5.0,
        reviewCount: 31,
        completedOrders: 38,
        totalEarnings: 45600,
        responseTime: 'within a few hours',
        profileCompletion: 100,
      },
      {
        name: 'Daniel Okoro',
        email: 'daniel.okoro@workhive.com',
        password: 'Freelancer123!',
        role: 'freelancer',
        isVerified: true,
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face',
        coverImage: 'https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?w=1600&q=80',
        title: 'Digital Marketing & SEO Specialist',
        bio: 'Performance marketer who turns ad spend into measurable ROI. I run Google Ads, Meta campaigns, and technical SEO audits that move the needle for e-commerce and B2B brands.',
        skills: ['SEO', 'Google Ads', 'Meta Ads', 'Content Strategy', 'Analytics', 'Email Marketing', 'Conversion Optimization'],
        languages: [
          { name: 'English', level: 'Native' },
          { name: 'Yoruba', level: 'Native' },
        ],
        experience: [
          {
            title: 'Growth Marketing Lead',
            company: 'Jumia',
            location: 'Lagos, Nigeria',
            from: new Date('2018-06-01'),
            to: new Date('2022-12-01'),
            current: false,
            description: 'Scaled paid acquisition across West Africa markets.',
          },
          {
            title: 'Freelance Growth Consultant',
            company: 'Self-employed',
            location: 'Remote',
            from: new Date('2023-01-01'),
            current: true,
            description: 'Helping DTC brands scale profitably with paid + organic.',
          },
        ],
        education: [
          {
            school: 'University of Lagos',
            degree: 'BSc',
            fieldOfStudy: 'Marketing',
            from: new Date('2012-09-01'),
            to: new Date('2016-07-01'),
          },
        ],
        portfolio: [
          {
            title: 'Fashion Brand 3x ROAS',
            description: 'Meta Ads strategy that tripled return on ad spend in 90 days.',
            image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80',
            link: 'https://danielokoro.com/case-fashion',
          },
        ],
        location: 'Lagos, Nigeria',
        website: 'https://danielokoro.com',
        hourlyRate: 65,
        rating: 4.8,
        reviewCount: 62,
        completedOrders: 78,
        totalEarnings: 32100,
        responseTime: 'within 2 hours',
        profileCompletion: 95,
      },
      {
        name: 'Elena Vasquez',
        email: 'elena.vasquez@workhive.com',
        password: 'Freelancer123!',
        role: 'freelancer',
        isVerified: true,
        avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop&crop=face',
        coverImage: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=1600&q=80',
        title: 'Video Editor & Motion Designer',
        bio: 'Cinematic video editor and motion designer for brands, YouTubers, and agencies. From short-form Reels to full brand films — I craft stories that hold attention.',
        skills: ['Adobe Premiere Pro', 'After Effects', 'DaVinci Resolve', 'Motion Graphics', 'Color Grading', 'Sound Design'],
        languages: [
          { name: 'English', level: 'Fluent' },
          { name: 'Spanish', level: 'Native' },
          { name: 'Portuguese', level: 'Conversational' },
        ],
        experience: [
          {
            title: 'Senior Video Editor',
            company: 'Vice Media',
            location: 'Los Angeles, CA',
            from: new Date('2017-04-01'),
            to: new Date('2021-11-01'),
            current: false,
            description: 'Edited long-form documentaries and social content.',
          },
          {
            title: 'Freelance Motion Designer',
            company: 'Self-employed',
            location: 'Remote',
            from: new Date('2022-01-01'),
            current: true,
            description: 'Brand films, product launches, and creator content.',
          },
        ],
        education: [
          {
            school: 'ArtCenter College of Design',
            degree: 'BFA',
            fieldOfStudy: 'Film & Motion',
            from: new Date('2012-09-01'),
            to: new Date('2016-05-01'),
          },
        ],
        portfolio: [
          {
            title: 'Nike Product Launch Film',
            description: '60-second cinematic product film with custom motion graphics.',
            image: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=800&q=80',
            link: 'https://elenavasquez.tv/nike',
          },
          {
            title: 'Podcast Show Openers',
            description: 'Animated intros for a top-charted business podcast.',
            image: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=800&q=80',
            link: 'https://elenavasquez.tv/podcast',
          },
        ],
        location: 'Los Angeles, CA',
        website: 'https://elenavasquez.tv',
        hourlyRate: 95,
        rating: 4.9,
        reviewCount: 41,
        completedOrders: 55,
        totalEarnings: 38700,
        responseTime: 'within a few hours',
        profileCompletion: 100,
      },
      {
        name: 'Omar Hassan',
        email: 'omar.hassan@workhive.com',
        password: 'Freelancer123!',
        role: 'freelancer',
        isVerified: false,
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop&crop=face',
        coverImage: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=1600&q=80',
        title: 'Copywriter & Content Strategist',
        bio: 'Words that convert. I write landing pages, email sequences, and brand narratives for SaaS and consumer brands. Clear, persuasive, and on-voice.',
        skills: ['Copywriting', 'Content Strategy', 'Email Marketing', 'SEO Writing', 'Brand Voice', 'Landing Pages'],
        languages: [
          { name: 'English', level: 'Native' },
          { name: 'Arabic', level: 'Native' },
          { name: 'French', level: 'Conversational' },
        ],
        experience: [
          {
            title: 'Content Lead',
            company: 'HubSpot Agency Partner',
            location: 'Dubai, UAE',
            from: new Date('2019-02-01'),
            to: new Date('2023-08-01'),
            current: false,
            description: 'Owned content engines for B2B SaaS clients.',
          },
          {
            title: 'Freelance Copywriter',
            company: 'Self-employed',
            location: 'Remote',
            from: new Date('2023-09-01'),
            current: true,
            description: 'Conversion copy and content systems for startups.',
          },
        ],
        education: [
          {
            school: 'American University of Beirut',
            degree: 'BA',
            fieldOfStudy: 'English Literature',
            from: new Date('2013-09-01'),
            to: new Date('2017-06-01'),
          },
        ],
        portfolio: [
          {
            title: 'SaaS Homepage Rewrite',
            description: 'Rewrote homepage that lifted trial signups by 34%.',
            image: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800&q=80',
            link: 'https://omarhassan.writes/saas-case',
          },
        ],
        location: 'Dubai, UAE',
        website: 'https://omarhassan.writes',
        hourlyRate: 55,
        rating: 4.7,
        reviewCount: 28,
        completedOrders: 34,
        totalEarnings: 15200,
        responseTime: 'within 1 hour',
        profileCompletion: 90,
      },
      {
        name: 'Aisha Patel',
        email: 'aisha.patel@workhive.com',
        password: 'Freelancer123!',
        role: 'freelancer',
        isVerified: true,
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=400&fit=crop&crop=face',
        coverImage: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1600&q=80',
        title: 'AI Engineer & Prompt Specialist',
        bio: 'I build AI-powered products and workflows — custom GPT integrations, RAG pipelines, and automation that saves teams hundreds of hours. Practical AI, not hype.',
        skills: ['Python', 'OpenAI API', 'LangChain', 'Prompt Engineering', 'RAG', 'Machine Learning', 'FastAPI', 'Vector Databases'],
        languages: [
          { name: 'English', level: 'Fluent' },
          { name: 'Hindi', level: 'Native' },
          { name: 'Gujarati', level: 'Native' },
        ],
        experience: [
          {
            title: 'ML Engineer',
            company: 'Google',
            location: 'Bangalore, India',
            from: new Date('2020-07-01'),
            to: new Date('2024-01-01'),
            current: false,
            description: 'Worked on NLP features for Google Cloud AI products.',
          },
          {
            title: 'AI Consultant',
            company: 'Self-employed',
            location: 'Remote',
            from: new Date('2024-02-01'),
            current: true,
            description: 'Custom AI solutions for startups and mid-market companies.',
          },
        ],
        education: [
          {
            school: 'IIT Bombay',
            degree: 'MTech',
            fieldOfStudy: 'Artificial Intelligence',
            from: new Date('2017-07-01'),
            to: new Date('2019-06-01'),
          },
          {
            school: 'BITS Pilani',
            degree: 'BTech',
            fieldOfStudy: 'Computer Science',
            from: new Date('2013-08-01'),
            to: new Date('2017-05-01'),
          },
        ],
        portfolio: [
          {
            title: 'SupportBot RAG System',
            description: 'Customer support chatbot with document retrieval, cut ticket volume 40%.',
            image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&q=80',
            link: 'https://aishapatel.ai/supportbot',
          },
          {
            title: 'Content Gen Pipeline',
            description: 'Automated multi-channel content generation with brand-safe prompts.',
            image: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=800&q=80',
            link: 'https://aishapatel.ai/content-pipeline',
          },
        ],
        location: 'Bangalore, India',
        website: 'https://aishapatel.ai',
        hourlyRate: 110,
        rating: 5.0,
        reviewCount: 19,
        completedOrders: 22,
        totalEarnings: 24800,
        responseTime: 'within a few hours',
        profileCompletion: 100,
      },
    ]);

    const [alex, maya, daniel, elena, omar, aisha] = freelancers;

    // ─── Categories ──────────────────────────────────────────────────────────
    const categories = await Category.create([
      {
        name: 'Graphics & Design',
        slug: 'graphics-design',
        description: 'Logo design, branding, illustration, and visual identity for every business.',
        icon: 'Palette',
        image: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=1200&q=80',
        order: 1,
        isActive: true,
      },
      {
        name: 'Digital Marketing',
        slug: 'digital-marketing',
        description: 'SEO, social ads, email campaigns, and growth strategies that drive results.',
        icon: 'TrendingUp',
        image: 'https://images.unsplash.com/photo-1432888622747-4eb9a8f2c293?w=1200&q=80',
        order: 2,
        isActive: true,
      },
      {
        name: 'Writing & Translation',
        slug: 'writing-translation',
        description: 'Copywriting, content, scripts, and professional translation services.',
        icon: 'PenTool',
        image: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=1200&q=80',
        order: 3,
        isActive: true,
      },
      {
        name: 'Video & Animation',
        slug: 'video-animation',
        description: 'Video editing, motion graphics, explainers, and cinematic production.',
        icon: 'Clapperboard',
        image: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=1200&q=80',
        order: 4,
        isActive: true,
      },
      {
        name: 'Programming & Tech',
        slug: 'programming-tech',
        description: 'Web development, mobile apps, APIs, and technical consulting.',
        icon: 'Code2',
        image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&q=80',
        order: 5,
        isActive: true,
      },
      {
        name: 'Music & Audio',
        slug: 'music-audio',
        description: 'Voiceovers, mixing, podcast production, and original music composition.',
        icon: 'Music',
        image: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=1200&q=80',
        order: 6,
        isActive: true,
      },
      {
        name: 'Business',
        slug: 'business',
        description: 'Business plans, market research, virtual assistance, and consulting.',
        icon: 'Briefcase',
        image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=1200&q=80',
        order: 7,
        isActive: true,
      },
      {
        name: 'AI Services',
        slug: 'ai-services',
        description: 'Custom AI solutions, prompt engineering, chatbots, and automation.',
        icon: 'Sparkles',
        image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1200&q=80',
        order: 8,
        isActive: true,
      },
    ]);

    const [
      catGraphics,
      catMarketing,
      catWriting,
      catVideo,
      catProgramming,
      catMusic,
      catBusiness,
      catAI,
    ] = categories;

    // ─── Gigs ────────────────────────────────────────────────────────────────
    const gigs = await Gig.create([
      // Alex — Graphics
      {
        title: 'I will design a modern logo and brand identity kit',
        description:
          'Get a complete brand identity that looks premium and works everywhere — from your website to packaging.\n\nWhat you get:\n• Custom logo concepts based on your brief\n• Full brand color palette and typography\n• Business card and social media kit\n• Source files (AI, EPS, PNG, SVG)\n\nI have designed brands for startups, restaurants, and tech companies. Every project starts with a discovery call so the final identity feels unmistakably yours.',
        seller: alex._id,
        category: catGraphics._id,
        subcategory: 'Logo Design',
        tags: ['logo', 'branding', 'identity', 'illustration', 'brand kit'],
        images: [
          'https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
        ],
        packages: [
          {
            name: 'basic',
            title: 'Logo Only',
            description: '1 logo concept, 2 revisions, PNG & SVG files',
            price: 75,
            deliveryTime: 3,
            revisions: 2,
            features: ['1 concept', '2 revisions', 'PNG & SVG', 'Commercial use'],
          },
          {
            name: 'standard',
            title: 'Brand Starter',
            description: '3 concepts, color palette, business card, social kit',
            price: 180,
            deliveryTime: 5,
            revisions: 4,
            features: ['3 concepts', 'Color palette', 'Business card', 'Social kit', 'Source files'],
          },
          {
            name: 'premium',
            title: 'Full Brand Kit',
            description: 'Complete identity system with brand guidelines PDF',
            price: 350,
            deliveryTime: 7,
            revisions: 6,
            features: ['Unlimited concepts', 'Brand guidelines', 'Stationery set', 'Icon set', 'Priority support'],
          },
        ],
        price: 75,
        deliveryTime: 3,
        rating: 4.9,
        reviewCount: 24,
        sales: 48,
        views: 1820,
        favorites: 96,
        isFeatured: true,
        status: 'approved',
        faq: [
          {
            question: 'Do you provide source files?',
            answer: 'Yes — AI, EPS, PDF, PNG, and SVG are included in Standard and Premium packages.',
          },
          {
            question: 'Can I use the logo commercially?',
            answer: 'Absolutely. Full commercial rights transfer after final delivery and payment.',
          },
        ],
      },
      {
        title: 'I will create custom illustrations for your brand',
        description:
          'Unique vector and digital illustrations tailored to your brand voice — perfect for websites, apps, marketing, and packaging. I work in a clean modern style that scales from icons to full scenes.',
        seller: alex._id,
        category: catGraphics._id,
        subcategory: 'Illustration',
        tags: ['illustration', 'vector', 'custom art', 'icons'],
        images: [
          'https://images.unsplash.com/photo-1618004912476-29818d81ae2e?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1200&q=80',
        ],
        packages: [
          {
            name: 'basic',
            title: 'Single Illustration',
            description: '1 custom illustration, 2 revisions',
            price: 60,
            deliveryTime: 4,
            revisions: 2,
            features: ['1 illustration', '2 revisions', 'PNG & SVG'],
          },
          {
            name: 'standard',
            title: 'Illustration Pack',
            description: '5 matching illustrations for consistent branding',
            price: 220,
            deliveryTime: 7,
            revisions: 3,
            features: ['5 illustrations', 'Consistent style', 'Source files'],
          },
          {
            name: 'premium',
            title: 'Full Scene Set',
            description: '10 illustrations + icon set for product or website',
            price: 450,
            deliveryTime: 12,
            revisions: 5,
            features: ['10 illustrations', 'Icon set', 'Style guide', 'Priority delivery'],
          },
        ],
        price: 60,
        deliveryTime: 4,
        rating: 4.8,
        reviewCount: 15,
        sales: 22,
        views: 940,
        favorites: 41,
        isFeatured: false,
        status: 'approved',
        faq: [
          {
            question: 'What style do you work in?',
            answer: 'Modern flat and semi-flat vector styles. Share references and I will match your brand.',
          },
        ],
      },
      // Maya — Programming
      {
        title: 'I will build a full-stack web app with React and Node.js',
        description:
          'Need a production-ready web application? I will design, build, and deploy a scalable full-stack app using React/Next.js and Node.js.\n\nIncludes:\n• Clean architecture and typed APIs\n• Auth, dashboards, and CRUD features\n• Responsive UI with Tailwind\n• Deployment to Vercel/AWS\n• Documentation and handoff call\n\nPerfect for MVPs, internal tools, and customer-facing products.',
        seller: maya._id,
        category: catProgramming._id,
        subcategory: 'Web Development',
        tags: ['react', 'nodejs', 'fullstack', 'nextjs', 'mongodb'],
        images: [
          'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80',
        ],
        packages: [
          {
            name: 'basic',
            title: 'Landing + Auth',
            description: 'Landing page with authentication and basic dashboard',
            price: 400,
            deliveryTime: 10,
            revisions: 2,
            features: ['Landing page', 'Auth system', 'Basic dashboard', 'Responsive design'],
          },
          {
            name: 'standard',
            title: 'MVP App',
            description: 'Full MVP with CRUD, API, and database',
            price: 1200,
            deliveryTime: 21,
            revisions: 3,
            features: ['Full CRUD', 'REST API', 'Database setup', 'Admin panel', 'Deployment'],
          },
          {
            name: 'premium',
            title: 'Production App',
            description: 'Complete product with tests, CI/CD, and documentation',
            price: 2800,
            deliveryTime: 35,
            revisions: 5,
            features: ['Everything in Standard', 'Tests', 'CI/CD', 'Docs', '2 weeks support'],
          },
        ],
        price: 400,
        deliveryTime: 10,
        rating: 5.0,
        reviewCount: 18,
        sales: 26,
        views: 2100,
        favorites: 134,
        isFeatured: true,
        status: 'approved',
        faq: [
          {
            question: 'Which tech stack do you use?',
            answer: 'React/Next.js, Node.js/Express, MongoDB or PostgreSQL, Tailwind CSS, and TypeScript by default.',
          },
          {
            question: 'Do you offer ongoing maintenance?',
            answer: 'Yes — retainers available after delivery. Premium includes 2 weeks of support.',
          },
        ],
      },
      {
        title: 'I will develop a custom REST API with Node.js and MongoDB',
        description:
          'Secure, well-documented REST APIs built for real products. Auth, validation, rate limiting, and clean architecture included. Ideal when you need a solid backend for web or mobile clients.',
        seller: maya._id,
        category: catProgramming._id,
        subcategory: 'API Development',
        tags: ['api', 'nodejs', 'mongodb', 'backend', 'express'],
        images: [
          'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80',
        ],
        packages: [
          {
            name: 'basic',
            title: 'Simple API',
            description: 'Up to 8 endpoints with auth and docs',
            price: 200,
            deliveryTime: 7,
            revisions: 2,
            features: ['8 endpoints', 'JWT auth', 'Swagger docs', 'MongoDB'],
          },
          {
            name: 'standard',
            title: 'Feature API',
            description: 'Up to 20 endpoints with roles and file upload',
            price: 450,
            deliveryTime: 12,
            revisions: 3,
            features: ['20 endpoints', 'Role-based access', 'File uploads', 'Tests'],
          },
          {
            name: 'premium',
            title: 'Enterprise API',
            description: 'Complex domain with caching, queues, and deployment',
            price: 900,
            deliveryTime: 20,
            revisions: 4,
            features: ['Unlimited endpoints', 'Redis caching', 'Background jobs', 'CI/CD'],
          },
        ],
        price: 200,
        deliveryTime: 7,
        rating: 4.9,
        reviewCount: 11,
        sales: 15,
        views: 780,
        favorites: 52,
        isFeatured: false,
        status: 'approved',
        faq: [
          {
            question: 'Can you integrate with an existing frontend?',
            answer: 'Yes. Share your frontend requirements and I will design the API contract accordingly.',
          },
        ],
      },
      // Daniel — Marketing
      {
        title: 'I will set up and optimize your Google Ads campaigns',
        description:
          'Stop wasting ad budget. I will audit, structure, and optimize Google Search & Performance Max campaigns for profitable growth.\n\nIncludes keyword research, ad copy, conversion tracking, and weekly optimization notes for the first month.',
        seller: daniel._id,
        category: catMarketing._id,
        subcategory: 'Google Ads',
        tags: ['google ads', 'ppc', 'sem', 'advertising', 'roi'],
        images: [
          'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?auto=format&fit=crop&w=1200&q=80',
        ],
        packages: [
          {
            name: 'basic',
            title: 'Campaign Setup',
            description: '1 campaign with keyword research and ad copy',
            price: 150,
            deliveryTime: 5,
            revisions: 2,
            features: ['1 campaign', 'Keyword research', 'Ad copy', 'Tracking setup'],
          },
          {
            name: 'standard',
            title: 'Growth Pack',
            description: '3 campaigns + 2 weeks optimization',
            price: 350,
            deliveryTime: 7,
            revisions: 3,
            features: ['3 campaigns', 'Competitor research', '2 weeks optimization', 'Report'],
          },
          {
            name: 'premium',
            title: 'Full Funnel',
            description: 'Search + PMax + remarketing with 30-day management',
            price: 700,
            deliveryTime: 10,
            revisions: 4,
            features: ['Full funnel setup', '30-day management', 'Weekly calls', 'CRO tips'],
          },
        ],
        price: 150,
        deliveryTime: 5,
        rating: 4.8,
        reviewCount: 33,
        sales: 61,
        views: 1540,
        favorites: 88,
        isFeatured: true,
        status: 'approved',
        faq: [
          {
            question: 'Do I need an existing Google Ads account?',
            answer: 'Either works — I can create a new account or audit and improve an existing one.',
          },
        ],
      },
      {
        title: 'I will do a complete SEO audit and growth plan',
        description:
          'A technical + content SEO audit with a prioritized action plan. I will find what is holding your rankings back and give you a clear roadmap for the next 90 days.',
        seller: daniel._id,
        category: catMarketing._id,
        subcategory: 'SEO',
        tags: ['seo', 'audit', 'keywords', 'organic traffic'],
        images: [
          'https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&w=1200&q=80',
        ],
        packages: [
          {
            name: 'basic',
            title: 'Quick Audit',
            description: 'Technical SEO check with top 10 fixes',
            price: 100,
            deliveryTime: 3,
            revisions: 1,
            features: ['Technical audit', 'Top 10 fixes', 'PDF report'],
          },
          {
            name: 'standard',
            title: 'Full Audit',
            description: 'Technical + content + competitor analysis',
            price: 250,
            deliveryTime: 6,
            revisions: 2,
            features: ['Full site audit', 'Keyword map', 'Competitor analysis', '90-day plan'],
          },
          {
            name: 'premium',
            title: 'Audit + Implementation',
            description: 'Full audit plus on-page fixes for up to 10 pages',
            price: 500,
            deliveryTime: 12,
            revisions: 3,
            features: ['Everything in Full Audit', 'On-page fixes', 'Schema markup', 'Call'],
          },
        ],
        price: 100,
        deliveryTime: 3,
        rating: 4.7,
        reviewCount: 20,
        sales: 35,
        views: 890,
        favorites: 47,
        isFeatured: false,
        status: 'approved',
        faq: [
          {
            question: 'Which tools do you use?',
            answer: 'Ahrefs, Screaming Frog, Google Search Console, and PageSpeed Insights.',
          },
        ],
      },
      // Elena — Video
      {
        title: 'I will edit cinematic videos for your brand or YouTube',
        description:
          'Professional video editing that feels premium — pacing, color, sound design, and graphics done right. Ideal for brand films, YouTube, product launches, and social ads.\n\nSend your footage and references; I handle the rest.',
        seller: elena._id,
        category: catVideo._id,
        subcategory: 'Video Editing',
        tags: ['video editing', 'youtube', 'cinematic', 'premiere pro'],
        images: [
          'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=1200&q=80',
        ],
        packages: [
          {
            name: 'basic',
            title: 'Short Edit',
            description: 'Up to 60 seconds, color grade, music, captions',
            price: 80,
            deliveryTime: 3,
            revisions: 2,
            features: ['Up to 60s', 'Color grade', 'Music sync', 'Captions'],
          },
          {
            name: 'standard',
            title: 'Brand Spot',
            description: 'Up to 3 minutes with motion graphics',
            price: 200,
            deliveryTime: 5,
            revisions: 3,
            features: ['Up to 3 min', 'Motion graphics', 'Sound design', '2 formats'],
          },
          {
            name: 'premium',
            title: 'Feature Edit',
            description: 'Up to 10 minutes, full post-production package',
            price: 450,
            deliveryTime: 10,
            revisions: 4,
            features: ['Up to 10 min', 'Custom graphics', 'Color pipeline', 'Stem mix'],
          },
        ],
        price: 80,
        deliveryTime: 3,
        rating: 4.9,
        reviewCount: 27,
        sales: 44,
        views: 1680,
        favorites: 112,
        isFeatured: true,
        status: 'approved',
        faq: [
          {
            question: 'What formats do you deliver?',
            answer: 'MP4 (H.264/H.265), ProRes on request, plus vertical cuts for social when included.',
          },
          {
            question: 'Do you add stock footage?',
            answer: 'Yes — licensed stock can be added in Standard and Premium packages.',
          },
        ],
      },
      {
        title: 'I will create motion graphics and animated explainer videos',
        description:
          'Explainer and product animations that make complex ideas simple. Clean motion design, branded style frames, and voiceover-ready timing.',
        seller: elena._id,
        category: catVideo._id,
        subcategory: 'Motion Graphics',
        tags: ['motion graphics', 'explainer', 'after effects', 'animation'],
        images: [
          'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
        ],
        packages: [
          {
            name: 'basic',
            title: 'Logo Animation',
            description: '5–10 second logo sting with sound',
            price: 90,
            deliveryTime: 4,
            revisions: 2,
            features: ['Logo animation', 'Sound effect', 'Transparent PNG sequence'],
          },
          {
            name: 'standard',
            title: 'Short Explainer',
            description: '30–60 second animated explainer',
            price: 300,
            deliveryTime: 8,
            revisions: 3,
            features: ['Script polish', 'Custom scenes', 'Music', 'Voiceover sync'],
          },
          {
            name: 'premium',
            title: 'Full Explainer',
            description: '90–120 second branded explainer film',
            price: 650,
            deliveryTime: 14,
            revisions: 4,
            features: ['Full storyboard', 'Custom illustrations', 'VO direction', 'Social cuts'],
          },
        ],
        price: 90,
        deliveryTime: 4,
        rating: 4.8,
        reviewCount: 14,
        sales: 19,
        views: 720,
        favorites: 58,
        isFeatured: false,
        status: 'approved',
        faq: [
          {
            question: 'Can you work from my existing brand guidelines?',
            answer: 'Yes — send your brand kit and I will match colors, type, and illustration style.',
          },
        ],
      },
      // Omar — Writing
      {
        title: 'I will write high-converting website copy and landing pages',
        description:
          'Conversion-focused copy that sounds like your brand and moves visitors to act. I research your audience, craft a clear narrative, and write sections that sell without sounding salesy.',
        seller: omar._id,
        category: catWriting._id,
        subcategory: 'Website Copy',
        tags: ['copywriting', 'landing page', 'conversion', 'saas'],
        images: [
          'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=1200&q=80',
        ],
        packages: [
          {
            name: 'basic',
            title: 'Hero + CTA',
            description: 'Homepage hero, subhead, and primary CTA section',
            price: 80,
            deliveryTime: 3,
            revisions: 2,
            features: ['Hero copy', 'CTA section', '2 revisions'],
          },
          {
            name: 'standard',
            title: 'Full Landing Page',
            description: 'Complete landing page copy (up to 8 sections)',
            price: 220,
            deliveryTime: 5,
            revisions: 3,
            features: ['Full page copy', 'SEO keywords', 'Meta description', 'Style notes'],
          },
          {
            name: 'premium',
            title: 'Site Copy System',
            description: 'Homepage + 3 key pages + messaging framework',
            price: 500,
            deliveryTime: 10,
            revisions: 4,
            features: ['4 pages', 'Brand voice guide', 'Email welcome sequence', 'Call'],
          },
        ],
        price: 80,
        deliveryTime: 3,
        rating: 4.7,
        reviewCount: 16,
        sales: 29,
        views: 650,
        favorites: 37,
        isFeatured: false,
        status: 'approved',
        faq: [
          {
            question: 'Do you need a brief?',
            answer: 'A short brief helps, but I also provide a questionnaire if you prefer.',
          },
        ],
      },
      {
        title: 'I will write SEO blog posts that rank and convert',
        description:
          'Research-backed blog articles written for search intent and readers. Includes keyword targeting, structure, and a CTA that fits your funnel.',
        seller: omar._id,
        category: catWriting._id,
        subcategory: 'Blog Writing',
        tags: ['seo writing', 'blog', 'content', 'articles'],
        images: [
          'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1456324504439-367cee3b3c32?auto=format&fit=crop&w=1200&q=80',
        ],
        packages: [
          {
            name: 'basic',
            title: '1 Article',
            description: '1,000-word SEO article with meta',
            price: 50,
            deliveryTime: 3,
            revisions: 1,
            features: ['1,000 words', 'Keyword research', 'Meta title & description'],
          },
          {
            name: 'standard',
            title: 'Content Pack',
            description: '3 articles of 1,500 words each',
            price: 180,
            deliveryTime: 7,
            revisions: 2,
            features: ['3 articles', 'Internal linking suggestions', 'Images prompts'],
          },
          {
            name: 'premium',
            title: 'Editorial Series',
            description: '5 long-form posts + content calendar',
            price: 350,
            deliveryTime: 12,
            revisions: 3,
            features: ['5 articles', 'Content calendar', 'Topic cluster map', 'CTA strategy'],
          },
        ],
        price: 50,
        deliveryTime: 3,
        rating: 4.6,
        reviewCount: 12,
        sales: 21,
        views: 540,
        favorites: 29,
        isFeatured: false,
        status: 'approved',
        faq: [
          {
            question: 'Do you include images?',
            answer: 'I provide image prompts and alt text. Stock image sourcing is available on request.',
          },
        ],
      },
      // Aisha — AI
      {
        title: 'I will build a custom AI chatbot with RAG for your business',
        description:
          'A production-ready AI chatbot trained on your documents — PDFs, Notion, Confluence, or website content. Built with modern RAG architecture so answers stay accurate and on-brand.\n\nIncludes ingestion pipeline, chat UI, and deployment guidance.',
        seller: aisha._id,
        category: catAI._id,
        subcategory: 'Chatbots',
        tags: ['ai', 'chatbot', 'rag', 'openai', 'langchain'],
        images: [
          'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1555949963-aa79dcee981c?auto=format&fit=crop&w=1200&q=80',
        ],
        packages: [
          {
            name: 'basic',
            title: 'Starter Bot',
            description: 'Chatbot for up to 50 documents with basic UI',
            price: 300,
            deliveryTime: 10,
            revisions: 2,
            features: ['RAG pipeline', 'Up to 50 docs', 'Web chat widget', 'OpenAI integration'],
          },
          {
            name: 'standard',
            title: 'Business Bot',
            description: 'Multi-source knowledge base with analytics',
            price: 800,
            deliveryTime: 18,
            revisions: 3,
            features: ['Unlimited docs', 'Analytics dashboard', 'Human handoff', 'Custom branding'],
          },
          {
            name: 'premium',
            title: 'Enterprise Bot',
            description: 'Multi-agent system with auth, tools, and deployment',
            price: 1800,
            deliveryTime: 30,
            revisions: 5,
            features: ['Tool calling', 'SSO-ready', 'Cloud deployment', '30-day support'],
          },
        ],
        price: 300,
        deliveryTime: 10,
        rating: 5.0,
        reviewCount: 9,
        sales: 14,
        views: 1320,
        favorites: 97,
        isFeatured: true,
        status: 'approved',
        faq: [
          {
            question: 'Which LLM providers do you support?',
            answer: 'OpenAI, Anthropic, and open-source models via Ollama or vLLM depending on your needs.',
          },
          {
            question: 'Is my data kept private?',
            answer: 'Yes. We can use private embeddings and your own cloud account so data never leaves your infrastructure.',
          },
        ],
      },
      {
        title: 'I will create custom GPT prompts and AI automation workflows',
        description:
          'Turn repetitive work into reliable AI workflows. I design prompt systems, Zapier/Make automations, and internal tools that your team can actually use day to day.',
        seller: aisha._id,
        category: catAI._id,
        subcategory: 'Prompt Engineering',
        tags: ['prompts', 'automation', 'chatgpt', 'workflows', 'ai'],
        images: [
          'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1531746790731-6c087fecd65a?auto=format&fit=crop&w=1200&q=80',
        ],
        packages: [
          {
            name: 'basic',
            title: 'Prompt Pack',
            description: '10 custom prompts for your use case',
            price: 75,
            deliveryTime: 3,
            revisions: 2,
            features: ['10 prompts', 'Usage guide', '2 revisions'],
          },
          {
            name: 'standard',
            title: 'Workflow Setup',
            description: 'Prompt system + 1 automation workflow',
            price: 250,
            deliveryTime: 7,
            revisions: 3,
            features: ['Prompt library', '1 automation', 'SOPs', 'Training call'],
          },
          {
            name: 'premium',
            title: 'AI Ops Bundle',
            description: 'Full prompt system + 3 automations + custom GPT',
            price: 600,
            deliveryTime: 14,
            revisions: 4,
            features: ['Custom GPT', '3 automations', 'Team training', '30-day tweaks'],
          },
        ],
        price: 75,
        deliveryTime: 3,
        rating: 4.9,
        reviewCount: 8,
        sales: 17,
        views: 610,
        favorites: 44,
        isFeatured: false,
        status: 'approved',
        faq: [
          {
            question: 'Which automation tools do you use?',
            answer: 'Zapier, Make, n8n, and custom Python scripts depending on complexity.',
          },
        ],
      },
      // Extra gigs — Business & Music for coverage
      {
        title: 'I will create a professional business plan and pitch deck',
        description:
          'Investor-ready business plan and pitch deck for startups seeking funding or strategic clarity. Market research, financial projections overview, and compelling narrative included.',
        seller: daniel._id,
        category: catBusiness._id,
        subcategory: 'Business Plans',
        tags: ['business plan', 'pitch deck', 'startup', 'fundraising'],
        images: [
          'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80',
        ],
        packages: [
          {
            name: 'basic',
            title: 'Pitch Deck',
            description: '10–12 slide investor pitch deck',
            price: 150,
            deliveryTime: 5,
            revisions: 2,
            features: ['12 slides', 'Market slide', 'Problem/solution', 'PDF & PPTX'],
          },
          {
            name: 'standard',
            title: 'Plan + Deck',
            description: 'Business plan document + pitch deck',
            price: 350,
            deliveryTime: 10,
            revisions: 3,
            features: ['15-page plan', 'Pitch deck', 'Competitor analysis', 'Call'],
          },
          {
            name: 'premium',
            title: 'Fundraising Pack',
            description: 'Full plan, deck, and financial model outline',
            price: 700,
            deliveryTime: 14,
            revisions: 4,
            features: ['Full plan', 'Deck', 'Financial outline', 'Investor Q&A prep'],
          },
        ],
        price: 150,
        deliveryTime: 5,
        rating: 4.7,
        reviewCount: 10,
        sales: 16,
        views: 480,
        favorites: 31,
        isFeatured: false,
        status: 'approved',
        faq: [
          {
            question: 'Do you include financial models?',
            answer: 'Premium includes a financial outline. Full Excel models can be scoped separately.',
          },
        ],
      },
      {
        title: 'I will produce professional voiceovers for ads and videos',
        description:
          'Warm, clear voiceover for commercials, explainers, and podcasts. Delivered with clean audio ready for your editor. English native delivery with multiple tone options.',
        seller: omar._id,
        category: catMusic._id,
        subcategory: 'Voice Over',
        tags: ['voiceover', 'voice over', 'narration', 'ads'],
        images: [
          'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=1200&q=80',
        ],
        packages: [
          {
            name: 'basic',
            title: 'Short VO',
            description: 'Up to 100 words, WAV + MP3',
            price: 40,
            deliveryTime: 2,
            revisions: 1,
            features: ['100 words', 'WAV & MP3', '1 revision'],
          },
          {
            name: 'standard',
            title: 'Commercial VO',
            description: 'Up to 300 words with 2 tone options',
            price: 90,
            deliveryTime: 3,
            revisions: 2,
            features: ['300 words', '2 tones', 'Noise reduction', 'Commercial rights'],
          },
          {
            name: 'premium',
            title: 'Long Form VO',
            description: 'Up to 1,000 words with timed markers',
            price: 200,
            deliveryTime: 5,
            revisions: 3,
            features: ['1,000 words', 'Timed markers', 'Multiple takes', 'Rush option'],
          },
        ],
        price: 40,
        deliveryTime: 2,
        rating: 4.8,
        reviewCount: 7,
        sales: 12,
        views: 310,
        favorites: 18,
        isFeatured: false,
        status: 'approved',
        faq: [
          {
            question: 'Can I hear a sample first?',
            answer: 'Yes — I can record a short unpaid sample of your script on request.',
          },
        ],
      },
    ]);

    // Update category gig counts
    for (const cat of categories) {
      const count = gigs.filter((g) => g.category.toString() === cat._id.toString()).length;
      await Category.findByIdAndUpdate(cat._id, { gigCount: count });
    }

    const gigByTitle = (partial) =>
      gigs.find((g) => g.title.toLowerCase().includes(partial.toLowerCase()));

    const logoGig = gigByTitle('modern logo');
    const webAppGig = gigByTitle('full-stack web app');
    const adsGig = gigByTitle('google ads');
    const videoGig = gigByTitle('cinematic videos');
    const chatbotGig = gigByTitle('ai chatbot');
    const copyGig = gigByTitle('website copy');
    const seoGig = gigByTitle('seo audit');

    // ─── Orders ──────────────────────────────────────────────────────────────
    const orders = await Order.create([
      {
        gig: logoGig._id,
        client: client1._id,
        freelancer: alex._id,
        packageType: 'standard',
        title: logoGig.title,
        description: 'Brand identity for a new coffee subscription startup',
        requirements:
          'Brand name: Bloom Roast. Warm, premium, modern. Prefer deep greens and cream. Need logo + social kit for Instagram.',
        price: 180,
        deliveryTime: 5,
        revisions: 4,
        status: 'completed',
        paymentStatus: 'paid',
        stripeSessionId: 'cs_test_seed_logo_001',
        stripePaymentIntentId: 'pi_seed_logo_001',
        deliverables: [
          {
            message: 'Final brand kit delivered — logo files, palette, and social templates attached.',
            files: ['https://images.unsplash.com/photo-1626785774573-4b7993143456?w=800&q=80'],
            deliveredAt: daysAgo(12),
          },
        ],
        dueDate: daysAgo(14),
        completedAt: daysAgo(11),
        createdAt: daysAgo(20),
      },
      {
        gig: webAppGig._id,
        client: client2._id,
        freelancer: maya._id,
        packageType: 'standard',
        title: webAppGig.title,
        description: 'MVP for an internal project management tool',
        requirements:
          'Need auth, projects, tasks, and a simple kanban board. Prefer Next.js + MongoDB. Deploy to Vercel.',
        price: 1200,
        deliveryTime: 21,
        revisions: 3,
        status: 'in_progress',
        paymentStatus: 'paid',
        stripeSessionId: 'cs_test_seed_web_002',
        stripePaymentIntentId: 'pi_seed_web_002',
        dueDate: daysFromNow(10),
        createdAt: daysAgo(8),
      },
      {
        gig: adsGig._id,
        client: client3._id,
        freelancer: daniel._id,
        packageType: 'premium',
        title: adsGig.title,
        description: 'Full-funnel Google Ads for fashion e-commerce',
        requirements:
          'Shopify store selling ethnic wear. Monthly ad budget ~$3k. Need Search + PMax + remarketing.',
        price: 700,
        deliveryTime: 10,
        revisions: 4,
        status: 'completed',
        paymentStatus: 'paid',
        stripeSessionId: 'cs_test_seed_ads_003',
        stripePaymentIntentId: 'pi_seed_ads_003',
        deliverables: [
          {
            message: 'Campaigns live. Tracking verified. Week-1 optimization notes included.',
            files: [],
            deliveredAt: daysAgo(5),
          },
        ],
        dueDate: daysAgo(6),
        completedAt: daysAgo(4),
        createdAt: daysAgo(16),
      },
      {
        gig: videoGig._id,
        client: client1._id,
        freelancer: elena._id,
        packageType: 'standard',
        title: videoGig.title,
        description: 'Product launch spot for Bloom Roast',
        requirements:
          'Raw footage in Drive. Want cinematic 90-second spot + 15s vertical cut for Reels. Warm color grade.',
        price: 200,
        deliveryTime: 5,
        revisions: 3,
        status: 'delivered',
        paymentStatus: 'paid',
        stripeSessionId: 'cs_test_seed_video_004',
        stripePaymentIntentId: 'pi_seed_video_004',
        deliverables: [
          {
            message: 'First cut delivered — landscape + vertical exports.',
            files: ['https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=800&q=80'],
            deliveredAt: daysAgo(1),
          },
        ],
        dueDate: daysFromNow(1),
        createdAt: daysAgo(6),
      },
      {
        gig: chatbotGig._id,
        client: client2._id,
        freelancer: aisha._id,
        packageType: 'basic',
        title: chatbotGig.title,
        description: 'Support chatbot for SaaS help docs',
        requirements:
          'Ingest ~40 PDF/Markdown docs. Embed on docs site. Need citation-style answers.',
        price: 300,
        deliveryTime: 10,
        revisions: 2,
        status: 'in_progress',
        paymentStatus: 'paid',
        stripeSessionId: 'cs_test_seed_ai_005',
        stripePaymentIntentId: 'pi_seed_ai_005',
        dueDate: daysFromNow(5),
        createdAt: daysAgo(4),
      },
      {
        gig: copyGig._id,
        client: client3._id,
        freelancer: omar._id,
        packageType: 'standard',
        title: copyGig.title,
        description: 'Landing page copy for boutique relaunch',
        requirements:
          'Audience: women 22–35. Tone: elegant, confident, not corporate. Need homepage + collection page copy.',
        price: 220,
        deliveryTime: 5,
        revisions: 3,
        status: 'completed',
        paymentStatus: 'paid',
        stripeSessionId: 'cs_test_seed_copy_006',
        stripePaymentIntentId: 'pi_seed_copy_006',
        deliverables: [
          {
            message: 'Final landing page copy + meta descriptions delivered in Google Doc.',
            files: [],
            deliveredAt: daysAgo(18),
          },
        ],
        dueDate: daysAgo(19),
        completedAt: daysAgo(17),
        createdAt: daysAgo(25),
      },
      {
        gig: seoGig._id,
        client: client1._id,
        freelancer: daniel._id,
        packageType: 'standard',
        title: seoGig.title,
        description: 'SEO audit for bloomroast.com',
        requirements: 'Focus on technical issues and content gaps vs local coffee competitors.',
        price: 250,
        deliveryTime: 6,
        revisions: 2,
        status: 'paid',
        paymentStatus: 'paid',
        stripeSessionId: 'cs_test_seed_seo_007',
        stripePaymentIntentId: 'pi_seed_seo_007',
        dueDate: daysFromNow(4),
        createdAt: daysAgo(2),
      },
    ]);

    const [
      orderLogo,
      orderWeb,
      orderAds,
      orderVideo,
      orderChatbot,
      orderCopy,
      orderSeo,
    ] = orders;

    // ─── Payments ────────────────────────────────────────────────────────────
    await Payment.create([
      {
        order: orderLogo._id,
        payer: client1._id,
        payee: alex._id,
        amount: 180,
        currency: 'usd',
        status: 'succeeded',
        invoiceNumber: 'INV-SEED-LOGO-001',
        stripeSessionId: 'cs_test_seed_logo_001',
        stripePaymentIntentId: 'pi_seed_logo_001',
      },
      {
        order: orderWeb._id,
        payer: client2._id,
        payee: maya._id,
        amount: 1200,
        currency: 'usd',
        status: 'succeeded',
        invoiceNumber: 'INV-SEED-WEB-002',
        stripeSessionId: 'cs_test_seed_web_002',
        stripePaymentIntentId: 'pi_seed_web_002',
      },
      {
        order: orderAds._id,
        payer: client3._id,
        payee: daniel._id,
        amount: 700,
        currency: 'usd',
        status: 'succeeded',
        invoiceNumber: 'INV-SEED-ADS-003',
        stripeSessionId: 'cs_test_seed_ads_003',
        stripePaymentIntentId: 'pi_seed_ads_003',
      },
      {
        order: orderVideo._id,
        payer: client1._id,
        payee: elena._id,
        amount: 200,
        currency: 'usd',
        status: 'succeeded',
        invoiceNumber: 'INV-SEED-VIDEO-004',
        stripeSessionId: 'cs_test_seed_video_004',
        stripePaymentIntentId: 'pi_seed_video_004',
      },
      {
        order: orderChatbot._id,
        payer: client2._id,
        payee: aisha._id,
        amount: 300,
        currency: 'usd',
        status: 'succeeded',
        invoiceNumber: 'INV-SEED-AI-005',
        stripeSessionId: 'cs_test_seed_ai_005',
        stripePaymentIntentId: 'pi_seed_ai_005',
      },
      {
        order: orderCopy._id,
        payer: client3._id,
        payee: omar._id,
        amount: 220,
        currency: 'usd',
        status: 'succeeded',
        invoiceNumber: 'INV-SEED-COPY-006',
        stripeSessionId: 'cs_test_seed_copy_006',
        stripePaymentIntentId: 'pi_seed_copy_006',
      },
      {
        order: orderSeo._id,
        payer: client1._id,
        payee: daniel._id,
        amount: 250,
        currency: 'usd',
        status: 'succeeded',
        invoiceNumber: 'INV-SEED-SEO-007',
        stripeSessionId: 'cs_test_seed_seo_007',
        stripePaymentIntentId: 'pi_seed_seo_007',
      },
    ]);

    // ─── Reviews (completed orders only) ─────────────────────────────────────
    await Review.create([
      {
        order: orderLogo._id,
        gig: logoGig._id,
        reviewer: client1._id,
        reviewee: alex._id,
        rating: 5,
        comment:
          'Alex completely nailed our brand. The logo feels premium and the social kit saved us weeks. Communication was excellent throughout.',
        response: 'Thank you Sarah! Loved working on Bloom Roast — excited to see it grow.',
      },
      {
        order: orderAds._id,
        gig: adsGig._id,
        reviewer: client3._id,
        reviewee: daniel._id,
        rating: 5,
        comment:
          'Daniel structured our campaigns properly from day one. Clear reporting and our ROAS improved within the first two weeks.',
        response: 'Appreciate the trust, Priya. Happy to keep optimizing as you scale spend.',
      },
      {
        order: orderCopy._id,
        gig: copyGig._id,
        reviewer: client3._id,
        reviewee: omar._id,
        rating: 4,
        comment:
          'Strong copy that matches our brand voice. A couple of small tweaks needed but overall a great landing page rewrite.',
        response: 'Thanks Priya — glad the tone landed. Happy to refine anytime.',
      },
    ]);

    // Sync gig/freelancer review aggregates for reviewed gigs
    await Gig.findByIdAndUpdate(logoGig._id, { rating: 5.0, reviewCount: 1 });
    await Gig.findByIdAndUpdate(adsGig._id, { rating: 5.0, reviewCount: 1 });
    await Gig.findByIdAndUpdate(copyGig._id, { rating: 4.0, reviewCount: 1 });

    // ─── Conversations & Messages ────────────────────────────────────────────
    const conv1 = await Conversation.create({
      participants: [client1._id, alex._id],
      order: orderLogo._id,
      lastMessage: 'Thanks again — the brand kit looks amazing!',
      lastMessageAt: daysAgo(11),
      unreadCount: { [alex._id.toString()]: 0, [client1._id.toString()]: 0 },
    });

    const conv2 = await Conversation.create({
      participants: [client2._id, maya._id],
      order: orderWeb._id,
      lastMessage: 'Kanban board is next — I will share a preview tomorrow.',
      lastMessageAt: daysAgo(1),
      unreadCount: { [client2._id.toString()]: 1, [maya._id.toString()]: 0 },
    });

    const conv3 = await Conversation.create({
      participants: [client1._id, elena._id],
      order: orderVideo._id,
      lastMessage: 'First cut is ready for review in the deliverables tab.',
      lastMessageAt: daysAgo(1),
      unreadCount: { [client1._id.toString()]: 1, [elena._id.toString()]: 0 },
    });

    await Message.create([
      {
        conversation: conv1._id,
        sender: client1._id,
        content: 'Hi Alex! Excited to start the Bloom Roast brand kit.',
        type: 'text',
        seenBy: [client1._id, alex._id],
        createdAt: daysAgo(19),
      },
      {
        conversation: conv1._id,
        sender: alex._id,
        content: 'Great to meet you Sarah. I reviewed the brief — I will send 3 logo directions by Thursday.',
        type: 'text',
        seenBy: [client1._id, alex._id],
        createdAt: daysAgo(18),
      },
      {
        conversation: conv1._id,
        sender: client1._id,
        content: 'Thanks again — the brand kit looks amazing!',
        type: 'text',
        seenBy: [client1._id, alex._id],
        createdAt: daysAgo(11),
      },
      {
        conversation: conv2._id,
        sender: client2._id,
        content: 'Maya, can we prioritize the kanban board after auth is solid?',
        type: 'text',
        seenBy: [client2._id, maya._id],
        createdAt: daysAgo(3),
      },
      {
        conversation: conv2._id,
        sender: maya._id,
        content: 'Absolutely. Auth and projects CRUD are done. Kanban board is next — I will share a preview tomorrow.',
        type: 'text',
        seenBy: [maya._id],
        createdAt: daysAgo(1),
      },
      {
        conversation: conv3._id,
        sender: elena._id,
        content: 'First cut is ready for review in the deliverables tab.',
        type: 'text',
        seenBy: [elena._id],
        createdAt: daysAgo(1),
      },
      {
        conversation: conv3._id,
        sender: client1._id,
        content: 'Will watch tonight and send notes. Looking forward to it!',
        type: 'text',
        seenBy: [client1._id, elena._id],
        createdAt: daysAgo(1),
      },
    ]);

    // ─── Notifications ───────────────────────────────────────────────────────
    await Notification.create([
      {
        recipient: alex._id,
        sender: client1._id,
        type: 'order',
        title: 'New order received',
        message: 'Sarah Mitchell ordered your Logo & Brand Identity Kit (Standard).',
        link: `/orders/${orderLogo._id}`,
        isRead: true,
        meta: { orderId: orderLogo._id },
      },
      {
        recipient: client1._id,
        sender: alex._id,
        type: 'order',
        title: 'Order completed',
        message: 'Your brand identity order has been marked as completed.',
        link: `/orders/${orderLogo._id}`,
        isRead: true,
        meta: { orderId: orderLogo._id },
      },
      {
        recipient: alex._id,
        sender: client1._id,
        type: 'review',
        title: 'New review received',
        message: 'Sarah Mitchell left a 5-star review on your logo gig.',
        link: `/gigs/${logoGig._id}`,
        isRead: false,
        meta: { gigId: logoGig._id, rating: 5 },
      },
      {
        recipient: maya._id,
        sender: client2._id,
        type: 'order',
        title: 'New order received',
        message: 'James Okonkwo ordered your Full-Stack Web App package (Standard).',
        link: `/orders/${orderWeb._id}`,
        isRead: true,
        meta: { orderId: orderWeb._id },
      },
      {
        recipient: client2._id,
        sender: maya._id,
        type: 'message',
        title: 'New message',
        message: 'Maya Chen: Kanban board is next — I will share a preview tomorrow.',
        link: `/messages/${conv2._id}`,
        isRead: false,
        meta: { conversationId: conv2._id },
      },
      {
        recipient: daniel._id,
        sender: client3._id,
        type: 'payment',
        title: 'Payment received',
        message: 'You received $700 for Google Ads Full Funnel package.',
        link: `/orders/${orderAds._id}`,
        isRead: true,
        meta: { orderId: orderAds._id, amount: 700 },
      },
      {
        recipient: elena._id,
        sender: client1._id,
        type: 'order',
        title: 'Order in progress',
        message: 'Sarah Mitchell is waiting on your video deliverables.',
        link: `/orders/${orderVideo._id}`,
        isRead: false,
        meta: { orderId: orderVideo._id },
      },
      {
        recipient: aisha._id,
        sender: client2._id,
        type: 'order',
        title: 'New order received',
        message: 'James Okonkwo ordered your AI Chatbot with RAG (Basic).',
        link: `/orders/${orderChatbot._id}`,
        isRead: false,
        meta: { orderId: orderChatbot._id },
      },
      {
        recipient: omar._id,
        sender: client3._id,
        type: 'review',
        title: 'New review received',
        message: 'Priya Sharma left a 4-star review on your website copy gig.',
        link: `/gigs/${copyGig._id}`,
        isRead: false,
        meta: { gigId: copyGig._id, rating: 4 },
      },
      {
        recipient: client1._id,
        type: 'system',
        title: 'Welcome to WorkHive',
        message: 'Complete your profile and explore top freelancers to get your next project started.',
        link: '/explore',
        isRead: true,
      },
      {
        recipient: client3._id,
        sender: daniel._id,
        type: 'gig',
        title: 'Gig recommendation',
        message: 'Based on your orders, you might like Daniel\'s SEO Audit gig.',
        link: `/gigs/${seoGig._id}`,
        isRead: false,
        meta: { gigId: seoGig._id },
      },
      {
        recipient: admin._id,
        type: 'system',
        title: 'Seed data loaded',
        message: 'Marketplace seed completed successfully with sample users, gigs, and orders.',
        link: '/admin',
        isRead: false,
      },
    ]);

    // Save a few gigs/freelancers for clients
    await User.findByIdAndUpdate(client1._id, {
      savedGigs: [logoGig._id, videoGig._id, chatbotGig._id],
      savedFreelancers: [alex._id, elena._id],
    });
    await User.findByIdAndUpdate(client2._id, {
      savedGigs: [webAppGig._id, chatbotGig._id],
      savedFreelancers: [maya._id, aisha._id],
    });

    console.log('\n========================================');
    console.log('  WorkHive seed completed successfully');
    console.log('========================================\n');
    console.log('Admin:');
    console.log('  email:    admin@workhive.com');
    console.log('  password: Admin123!\n');
    console.log('Clients:');
    console.log('  client1@workhive.com / Client123!');
    console.log('  client2@workhive.com / Client123!');
    console.log('  client3@workhive.com / Client123!\n');
    console.log('Freelancers (password: Freelancer123!):');
    console.log('  alex.rivera@workhive.com   — Brand Designer');
    console.log('  maya.chen@workhive.com     — Full-Stack Developer');
    console.log('  daniel.okoro@workhive.com  — Digital Marketing');
    console.log('  elena.vasquez@workhive.com — Video Editor');
    console.log('  omar.hassan@workhive.com   — Copywriter');
    console.log('  aisha.patel@workhive.com   — AI Engineer\n');
    console.log(`Seeded: ${categories.length} categories, ${gigs.length} gigs, ${orders.length} orders`);
    console.log('========================================\n');

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    try {
      await mongoose.disconnect();
    } catch {
      // ignore disconnect errors
    }
    process.exit(1);
  }
}

seed();
