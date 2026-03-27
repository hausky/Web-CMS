export const DEFAULT_SHARE_IMAGE = 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080';
export const DEFAULT_THEME_VARS = {
    '--background': '#ffffff',
    '--foreground': 'oklch(0.145 0 0)',
    '--card': '#ffffff',
    '--card-foreground': 'oklch(0.145 0 0)',
    '--popover': '#ffffff',
    '--popover-foreground': 'oklch(0.145 0 0)',
    '--primary': '#2f6f72',
    '--primary-foreground': '#ffffff',
    '--secondary': '#f4f1ea',
    '--secondary-foreground': '#1f2933',
    '--muted': '#ececf0',
    '--muted-foreground': '#717182',
    '--accent': '#e9ebef',
    '--accent-foreground': '#1f2933',
    '--destructive': '#d4183d',
    '--destructive-foreground': '#ffffff',
    '--border': 'rgba(0, 0, 0, 0.1)',
    '--input': 'transparent',
    '--input-background': '#f3f3f5',
    '--switch-background': '#cbced4',
    '--ring': 'oklch(0.708 0 0)',
    '--chart-1': 'oklch(0.646 0.222 41.116)',
    '--chart-2': 'oklch(0.6 0.118 184.704)',
    '--chart-3': 'oklch(0.398 0.07 227.392)',
    '--chart-4': 'oklch(0.828 0.189 84.429)',
    '--chart-5': 'oklch(0.769 0.188 70.08)',
    '--sidebar': 'oklch(0.985 0 0)',
    '--sidebar-foreground': 'oklch(0.145 0 0)',
    '--sidebar-primary': '#2f6f72',
    '--sidebar-primary-foreground': 'oklch(0.985 0 0)',
    '--sidebar-accent': 'oklch(0.97 0 0)',
    '--sidebar-accent-foreground': 'oklch(0.205 0 0)',
    '--sidebar-border': 'oklch(0.922 0 0)',
    '--sidebar-ring': 'oklch(0.708 0 0)',
    '--logo-heart': '#f6d8c7',
    '--logo-outline': '#2f6f72',
    '--media-embed-bg': '#121212',
};
export const DEFAULT_SETTINGS = {
    siteName: 'Your Website',
    siteSubtitle: 'Flexible website builder',
    sharePreviewTitle: 'Your Website',
    sharePreviewDescription: 'A flexible website powered by your CMS.',
    sharePreviewImageUrl: DEFAULT_SHARE_IMAGE,
    heroTitle: 'Build a site that fits your brand',
    heroSubtitle: 'Publish updates, events, media, and landing pages from one admin panel.',
    heroImageUrl: DEFAULT_SHARE_IMAGE,
    welcomeTitle: 'Welcome',
    welcomeText1: 'Create a clear front page that explains who you are and what visitors should do next.',
    welcomeText2: 'This starter content is intentionally generic so you can adapt it to a business, agency, nonprofit, or community site.',
    welcomeImageUrl: 'https://images.unsplash.com/photo-1516321497487-e288fb19713f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
    aboutTitle: 'About your team',
    aboutText1: 'Use this section to explain your mission, values, and what makes your organization different.',
    aboutText2: 'Everything in this starter layout can be edited from the admin area, including colors, media, and page sections.',
    aboutHeroImageUrl: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
    aboutLeader1ImageUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
    aboutLeader2ImageUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
    aboutLeader3ImageUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
    footerAbout: 'A flexible website that can be adapted to your organization.',
    contactEmail: 'hello@example.com',
    contactPhone: '+47 000 00 000',
    contactAddress: 'Main office',
    contactAddressDetails: 'Street address and city',
    meetingsSunday: 'Primary meetup: 11:00',
    meetingsWednesday: 'Secondary meetup: 19:00',
    meetingsNote: 'Replace these defaults with your own schedule and contact details.',
    logoUrl: null,
    faviconUrl: null,
    themeVars: DEFAULT_THEME_VARS,
};
export const PAGE_IDS = new Set(['home', 'about', 'layout']);
const now = () => new Date().toISOString();
const buildHomePageLayout = (settings) => ({
    id: 'home',
    title: 'Home',
    updatedAt: now(),
    sections: [
        {
            id: 'home-hero',
            type: 'hero',
            enabled: true,
            data: {
                title: settings.heroTitle,
                subtitle: settings.heroSubtitle,
                backgroundImageUrl: settings.heroImageUrl,
                backgroundImageUrls: [settings.heroImageUrl],
                slideDurationSeconds: 5,
                primaryCtaLabel: 'Learn more',
                primaryCtaLink: '/om-oss',
                secondaryCtaLabel: 'Browse media',
                secondaryCtaLink: '/media',
            },
        },
        {
            id: 'home-welcome',
            type: 'welcome',
            enabled: true,
            data: {
                title: settings.welcomeTitle,
                text1: settings.welcomeText1,
                text2: settings.welcomeText2,
                closingText: 'Edit this content to match your brand and audience.',
                imageUrl: settings.welcomeImageUrl,
            },
        },
        {
            id: 'home-events',
            type: 'events',
            enabled: true,
            data: {
                title: 'Upcoming events',
                subtitle: 'Keep visitors informed',
                ctaLabel: 'View all events',
                ctaLink: '/kalender',
            },
        },
        {
            id: 'home-news',
            type: 'news',
            enabled: true,
            data: {
                title: 'Latest updates',
                subtitle: 'Share what is new',
                ctaLabel: 'Read all updates',
                ctaLink: '/nyheter',
            },
        },
        {
            id: 'home-cta',
            type: 'cta',
            enabled: true,
            data: {
                title: 'Ready to get in touch?',
                text: 'Use this call-to-action to drive visitors toward contact, signup, or another priority page.',
                buttonLabel: 'Contact us',
                buttonLink: '/om-oss',
            },
        },
    ],
});
const buildAboutPageLayout = (settings) => ({
    id: 'about',
    title: 'About',
    updatedAt: now(),
    sections: [
        {
            id: 'about-hero',
            type: 'about-hero',
            enabled: true,
            data: {
                title: 'About us',
                subtitle: 'Tell your story clearly and confidently',
                backgroundImageUrl: settings.aboutHeroImageUrl,
            },
        },
        {
            id: 'about-intro',
            type: 'about-intro',
            enabled: true,
            data: {
                title: settings.aboutTitle,
                text1: settings.aboutText1,
                text2: settings.aboutText2,
            },
        },
        {
            id: 'about-values',
            type: 'values',
            enabled: true,
            data: {
                title: 'What we value',
                values: [
                    { title: 'Clarity', text: 'Communicate what you offer and who you serve.', icon: 'sparkles' },
                    { title: 'Trust', text: 'Use authentic copy, strong visuals, and updated information.', icon: 'shield' },
                    { title: 'Momentum', text: 'Guide visitors toward the next step with focused calls to action.', icon: 'target' },
                ],
            },
        },
        {
            id: 'about-leaders',
            type: 'leaders',
            enabled: true,
            data: {
                title: 'Meet the team',
                leaders: [
                    {
                        name: 'Alex',
                        role: 'Founder',
                        imageUrl: settings.aboutLeader1ImageUrl,
                        bio: 'Use this space to introduce leadership and build credibility.',
                    },
                    {
                        name: 'Jordan',
                        role: 'Operations',
                        imageUrl: settings.aboutLeader2ImageUrl,
                        bio: 'Show how your team supports customers, members, or clients.',
                    },
                    {
                        name: 'Taylor',
                        role: 'Community',
                        imageUrl: settings.aboutLeader3ImageUrl,
                        bio: 'Personal details help visitors connect with the people behind the brand.',
                    },
                ],
            },
        },
        {
            id: 'about-contact',
            type: 'contact',
            enabled: true,
            data: {
                title: 'Contact',
                address: settings.contactAddress,
                addressDetails: settings.contactAddressDetails,
                phone: settings.contactPhone,
                email: settings.contactEmail,
                meetingsSunday: settings.meetingsSunday,
                meetingsWednesday: settings.meetingsWednesday,
                meetingsNote: settings.meetingsNote,
            },
        },
    ],
});
const buildLayoutPageLayout = (settings) => ({
    id: 'layout',
    title: 'Layout',
    updatedAt: now(),
    sections: [
        {
            id: 'layout-header',
            type: 'site-header',
            enabled: true,
            data: {
                siteName: settings.siteName,
                siteSubtitle: settings.siteSubtitle,
                logoUrl: settings.logoUrl,
                navItems: [
                    { id: 'nav-home', label: 'Hjem', path: '/', enabled: true },
                    { id: 'nav-news', label: 'Nyheter', path: '/nyheter', enabled: true },
                    { id: 'nav-events', label: 'Kalender', path: '/kalender', enabled: true },
                    { id: 'nav-media', label: 'Media', path: '/media', enabled: true },
                    { id: 'nav-about', label: 'Om oss', path: '/om-oss', enabled: true },
                ],
            },
        },
        {
            id: 'layout-footer',
            type: 'site-footer',
            enabled: true,
            data: {
                brandTitle: settings.siteName,
                aboutText: settings.footerAbout,
                contactEmail: settings.contactEmail,
                contactPhone: settings.contactPhone,
            },
        },
    ],
});
export function buildDefaultPageLayout(id, settings = DEFAULT_SETTINGS) {
    if (id === 'home')
        return buildHomePageLayout(settings);
    if (id === 'about')
        return buildAboutPageLayout(settings);
    return buildLayoutPageLayout(settings);
}
