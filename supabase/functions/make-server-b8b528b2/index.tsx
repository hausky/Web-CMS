/// <reference path="./runtime-shims.d.ts" />
import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js@2";
import * as kv from "./kv_store.tsx";
const app = new Hono();
const ROUTE_PREFIX = "/make-server-b8b528b2";

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization", "apikey", "x-user-jwt"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    // Keep this short during development so CORS preflight changes propagate quickly.
    maxAge: 60,
  }),
);

// Create Supabase clients
const getSupabaseAdmin = () => {
  return createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  );
};

const getSupabaseClient = () => {
  return createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_ANON_KEY') ?? '',
  );
};

const defaultSettings = {
  siteName: "Stange for Jesus",
  siteSubtitle: "Husmenighet",
  sharePreviewTitle: "Stange for Jesus",
  sharePreviewDescription: "En husmenighet på Stange. Fellesskap, bønn og bibelstudium i hjem.",
  sharePreviewImageUrl: "",
  heroTitle: "Velkommen til Stange for Jesus",
  heroSubtitle: "En liten menighet med stort hjerte. Vi møtes i hjem for fellesskap, bønn og bibelstudium.",
  heroImageUrl: "https://images.unsplash.com/photo-1636077350194-2f86d7a859a6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxob21lJTIwZmVsbG93c2hpcCUyMGxpdmluZyUyMHJvb20lMjBiaWJsZXxlbnwxfHx8fDE3NzA4OTczNTd8MA&ixlib=rb-4.1.0&q=80&w=1080",
  welcomeTitle: "Hjertelig velkommen!",
  welcomeText1: "Vi er en husmenighet på Stange som møtes i hjemmelige omgivelser for å dele livet sammen i Jesus. Her er det enkelt, varmt og personlig.",
  welcomeText2: "Vi tror at kirke handler om relasjoner, ikke bygninger. Om du leter etter et sted hvor du kan være deg selv, vokse i troen, og oppleve ekte fellesskap - så er du velkommen hos oss!",
  welcomeImageUrl: "https://images.unsplash.com/photo-1758599543114-248f7211fddd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmcmllbmRseSUyMHBlb3BsZSUyMGNvZmZlZSUyMG1lZXRpbmd8ZW58MXx8fHwxNzcwODk3MzU4fDA&ixlib=rb-4.1.0&q=80&w=1080",
  aboutTitle: "Hvem vi er",
  aboutText1: "Stange for Jesus er en liten husmenighet som samles for å tilbe, studere Guds ord, og støtte hverandre i troen. Vi er en familie av troende som møtes i hjem i stedet for tradisjonelle kirkebygg.",
  aboutText2: "Her er det enkelt, personlig og varmt. Vi tror at kirke handler om relasjoner og ekte fellesskap - ikke bygninger eller formell struktur. Alle er velkomne uansett hvor du er på din reise med Jesus.",
  aboutHeroImageUrl: "https://images.unsplash.com/photo-1750797173143-538a9e0fa80f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxob3VzZSUyMGNodXJjaCUyMGdhdGhlcmluZyUyMGludGltYXRlfGVufDF8fHx8MTc3MDg5NzM2Mnww&ixlib=rb-4.1.0&q=80&w=1080",
  aboutLeader1ImageUrl: "https://images.unsplash.com/photo-1605518589548-27b44b941b4e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwYXN0b3IlMjBwcmVhY2hpbmclMjBjaHVyY2h8ZW58MXx8fHwxNzcwNTQxMTE0fDA&ixlib=rb-4.1.0&q=80&w=400",
  aboutLeader2ImageUrl: "https://images.unsplash.com/photo-1529070538774-1843cb3265df?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiaWJsZSUyMHN0dWR5JTIwZ3JvdXB8ZW58MXx8fHwxNzcwNTcxMDU3fDA&ixlib=rb-4.1.0&q=80&w=400",
  aboutLeader3ImageUrl: "https://images.unsplash.com/photo-1622598379135-3a6b01f7a20a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaHJpc3RpYW4lMjB3b3JzaGlwJTIwc21hbGwlMjBncm91cHxlbnwxfHx8fDE3NzA4OTczNjF8MA&ixlib=rb-4.1.0&q=80&w=1080",
  footerAbout: "En husmenighet som tror på kjærlighet, fellesskap og enkelhet i Jesus.",
  contactEmail: "kontakt@stangeforjesus.no",
  contactPhone: "+47 XXX XX XXX",
  contactAddress: "Vi møtes i hjem på Stange",
  contactAddressDetails: "Kontakt oss for adresse",
  meetingsSunday: "Søndagssamling: 11:00",
  meetingsWednesday: "Onsdagsbønn: 19:00",
  meetingsNote: "Vi møtes i hjem - kontakt oss for adresse",
  logoUrl: null,
  faviconUrl: null,
  themeVars: {
    "--background": "#ffffff",
    "--foreground": "oklch(0.145 0 0)",
    "--card": "#ffffff",
    "--card-foreground": "oklch(0.145 0 0)",
    "--popover": "#ffffff",
    "--popover-foreground": "oklch(0.145 0 0)",
    "--primary": "#5B8DBE",
    "--primary-foreground": "#ffffff",
    "--secondary": "#F5F5F0",
    "--secondary-foreground": "#030213",
    "--muted": "#ececf0",
    "--muted-foreground": "#717182",
    "--accent": "#e9ebef",
    "--accent-foreground": "#030213",
    "--destructive": "#d4183d",
    "--destructive-foreground": "#ffffff",
    "--border": "rgba(0, 0, 0, 0.1)",
    "--input": "transparent",
    "--input-background": "#f3f3f5",
    "--switch-background": "#cbced4",
    "--ring": "oklch(0.708 0 0)",
    "--chart-1": "oklch(0.646 0.222 41.116)",
    "--chart-2": "oklch(0.6 0.118 184.704)",
    "--chart-3": "oklch(0.398 0.07 227.392)",
    "--chart-4": "oklch(0.828 0.189 84.429)",
    "--chart-5": "oklch(0.769 0.188 70.08)",
    "--sidebar": "oklch(0.985 0 0)",
    "--sidebar-foreground": "oklch(0.145 0 0)",
    "--sidebar-primary": "#5B8DBE",
    "--sidebar-primary-foreground": "oklch(0.985 0 0)",
    "--sidebar-accent": "oklch(0.97 0 0)",
    "--sidebar-accent-foreground": "oklch(0.205 0 0)",
    "--sidebar-border": "oklch(0.922 0 0)",
    "--sidebar-ring": "oklch(0.708 0 0)",
    "--logo-heart": "#FFE4E1",
    "--logo-outline": "#D4A574",
    "--media-embed-bg": "#121212",
  },
};

const pageIds = new Set(["home", "about", "layout"]);

const buildHomePageLayout = (settings: any) => ({
  id: "home",
  title: "Forside",
  updatedAt: new Date().toISOString(),
  sections: [
    {
      id: "home-hero",
      type: "hero",
      enabled: true,
      data: {
        title: settings?.heroTitle ?? defaultSettings.heroTitle,
        subtitle: settings?.heroSubtitle ?? defaultSettings.heroSubtitle,
        backgroundImageUrl: settings?.heroImageUrl ?? defaultSettings.heroImageUrl,
        backgroundImageUrls: [settings?.heroImageUrl ?? defaultSettings.heroImageUrl],
        slideDurationSeconds: 5,
        primaryCtaLabel: "Bli kjent med oss",
        primaryCtaLink: "/om-oss",
        secondaryCtaLabel: "Se taler",
        secondaryCtaLink: "/media",
      },
    },
    {
      id: "home-welcome",
      type: "welcome",
      enabled: true,
      data: {
        title: settings?.welcomeTitle ?? defaultSettings.welcomeTitle,
        text1: settings?.welcomeText1 ?? defaultSettings.welcomeText1,
        text2: settings?.welcomeText2 ?? defaultSettings.welcomeText2,
        closingText: "Vi gleder oss til å møte deg! 🙏",
        imageUrl: settings?.welcomeImageUrl ?? defaultSettings.welcomeImageUrl,
      },
    },
    {
      id: "home-events",
      type: "events",
      enabled: true,
      data: {
        title: "Neste arrangement",
        subtitle: "Bli med oss!",
        ctaLabel: "Se alle arrangementer",
        ctaLink: "/kalender",
      },
    },
    {
      id: "home-news",
      type: "news",
      enabled: true,
      data: {
        title: "Siste nyheter",
        subtitle: "Hold deg oppdatert på hva som skjer",
        ctaLabel: "Se alle nyheter",
        ctaLink: "/nyheter",
      },
    },
    {
      id: "home-cta",
      type: "cta",
      enabled: true,
      data: {
        title: "Har du spørsmål?",
        text: "Ta gjerne kontakt med oss! Vi elsker å møte nye mennesker og dele livet sammen.",
        buttonLabel: "Kontakt oss",
        buttonLink: "/om-oss",
      },
    },
  ],
});

const buildAboutPageLayout = (settings: any) => ({
  id: "about",
  title: "Om oss",
  updatedAt: new Date().toISOString(),
  sections: [
    {
      id: "about-hero",
      type: "about-hero",
      enabled: true,
      data: {
        title: "Om oss",
        subtitle: "En husmenighet bygget på tro, håp og kjærlighet",
        backgroundImageUrl: settings?.aboutHeroImageUrl ?? defaultSettings.aboutHeroImageUrl,
      },
    },
    {
      id: "about-intro",
      type: "about-intro",
      enabled: true,
      data: {
        title: settings?.aboutTitle ?? defaultSettings.aboutTitle,
        text1: settings?.aboutText1 ?? defaultSettings.aboutText1,
        text2: settings?.aboutText2 ?? defaultSettings.aboutText2,
      },
    },
    {
      id: "about-values",
      type: "values",
      enabled: true,
      data: {
        title: "Våre verdier",
        values: [
          {
            title: "Kjærlighet",
            text: "Vi møter alle mennesker med Guds ubetingede kjærlighet, nåde og aksept.",
            icon: "heart",
          },
          {
            title: "Fellesskap",
            text: "Vi tror på ekte fellesskap i små grupper hvor alle kjenner hverandre og støtter hverandre.",
            icon: "users",
          },
          {
            title: "Enkelhet",
            text: "Vi holder det enkelt og fokuserer på det som virkelig betyr noe - Jesus og hverandre.",
            icon: "target",
          },
        ],
      },
    },
    {
      id: "about-leaders",
      type: "leaders",
      enabled: true,
      data: {
        title: "Våre tjenende ledere",
        leaders: [
          {
            name: "Johannes",
            role: "Menighetsansvarlig",
            imageUrl: settings?.aboutLeader1ImageUrl ?? defaultSettings.aboutLeader1ImageUrl,
            bio: "Johannes har et hjerte for å dele evangeliet og gleder seg over å se fellesskapet vokse.",
          },
          {
            name: "Maria",
            role: "Ungdomskoordinator",
            imageUrl: settings?.aboutLeader2ImageUrl ?? defaultSettings.aboutLeader2ImageUrl,
            bio: "Maria elsker å være sammen med ungdommer og hjelpe dem med å finne sin plass i Guds rike.",
          },
          {
            name: "Lars",
            role: "Lovsang",
            imageUrl: settings?.aboutLeader3ImageUrl ?? defaultSettings.aboutLeader3ImageUrl,
            bio: "Lars leder oss i lovsang og hjelper fellesskapet med å tilbe Gud gjennom musikk.",
          },
        ],
      },
    },
    {
      id: "about-contact",
      type: "contact",
      enabled: true,
      data: {
        title: "Kontakt oss",
        showPlace: true,
        showPhone: true,
        showEmail: true,
        address: settings?.contactAddress ?? defaultSettings.contactAddress,
        addressDetails: settings?.contactAddressDetails ?? defaultSettings.contactAddressDetails,
        phone: settings?.contactPhone ?? defaultSettings.contactPhone,
        email: settings?.contactEmail ?? defaultSettings.contactEmail,
        meetingsSunday: settings?.meetingsSunday ?? defaultSettings.meetingsSunday,
        meetingsWednesday: settings?.meetingsWednesday ?? defaultSettings.meetingsWednesday,
        meetingsNote: settings?.meetingsNote ?? defaultSettings.meetingsNote,
      },
    },
  ],
});

const buildLayoutPageLayout = (settings: any) => ({
  id: "layout",
  title: "Header/Footer",
  updatedAt: new Date().toISOString(),
  sections: [
    {
      id: "layout-header",
      type: "site-header",
      enabled: true,
      data: {
        siteName: settings?.siteName ?? defaultSettings.siteName,
        siteSubtitle: settings?.siteSubtitle ?? defaultSettings.siteSubtitle,
        links: [
          { id: "nav-home", label: "Hjem", path: "/", enabled: true },
          { id: "nav-news", label: "Nyheter", path: "/nyheter", enabled: true },
          { id: "nav-events", label: "Kalender", path: "/kalender", enabled: true },
          { id: "nav-media", label: "Taler", path: "/media", enabled: true },
          { id: "nav-about", label: "Om oss", path: "/om-oss", enabled: true },
        ],
      },
    },
    {
      id: "layout-footer",
      type: "site-footer",
      enabled: true,
      data: {
        brandTitle: settings?.siteName ?? defaultSettings.siteName,
        aboutText: settings?.footerAbout ?? defaultSettings.footerAbout,
        contactTitle: "Kontakt",
        showContactEmail: true,
        showContactPhone: true,
        contactEmail: settings?.contactEmail ?? defaultSettings.contactEmail,
        contactPhone: settings?.contactPhone ?? defaultSettings.contactPhone,
        bottomSuffix: "Med kjærlighet til vår Herre.",
      },
    },
  ],
});

const buildDefaultPageLayout = (id: string, settings: any) => {
  if (id === "home") {
    return buildHomePageLayout(settings);
  }
  if (id === "about") {
    return buildAboutPageLayout(settings);
  }
  if (id === "layout") {
    return buildLayoutPageLayout(settings);
  }
  return null;
};

// Middleware to verify user authentication
const requireAuth = async (c: any, next: any) => {
  try {
    // Some Supabase projects issue RS256 access tokens which may fail the Edge gateway's `verify_jwt` check.
    // We therefore accept end-user JWTs via `x-user-jwt` and validate them server-side via Auth.
    const userJwtHeader = c.req.header('x-user-jwt');
    const authHeader = c.req.header('Authorization');

    let token: string | null = null;
    if (userJwtHeader && typeof userJwtHeader === 'string' && userJwtHeader.trim()) {
      token = userJwtHeader.trim();
    } else if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    }

    if (!token) {
      return c.json({ error: 'Unauthorized - No token provided' }, 401);
    }

    const supabase = getSupabaseAdmin();
    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
      console.error('Auth error:', error);
      return c.json({ error: 'Unauthorized - Invalid token' }, 401);
    }

    c.set('userId', user.id);
    c.set('userEmail', user.email);
    c.set('userName', (user.user_metadata?.name as string | undefined) ?? null);
    await next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    return c.json({ error: 'Unauthorized - Auth failed' }, 401);
  }
};

// Middleware to verify admin privileges
const requireAdmin = async (c: any, next: any) => {
  let authenticated = false;
  const authResponse = await requireAuth(c, async () => {
    authenticated = true;
  });

  if (!authenticated) {
    return authResponse;
  }

  try {
    const userId = c.get('userId');
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('admins')
      .select('user_id')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      console.error('Admin check error:', error);
      return c.json({ error: 'Failed to verify admin access' }, 500);
    }

    if (!data?.user_id) {
      return c.json({ error: 'Forbidden - Admin access required' }, 403);
    }

    await next();
  } catch (error) {
    console.error('Admin middleware error:', error);
    return c.json({ error: 'Forbidden - Admin verification failed' }, 403);
  }
};

const withLegacyPrefix = (path: string) => {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return [normalized, `${ROUTE_PREFIX}${normalized}`];
};

const get = (path: string, ...handlers: any[]) => {
  for (const p of withLegacyPrefix(path)) app.get(p, ...handlers);
};
const post = (path: string, ...handlers: any[]) => {
  for (const p of withLegacyPrefix(path)) app.post(p, ...handlers);
};
const put = (path: string, ...handlers: any[]) => {
  for (const p of withLegacyPrefix(path)) app.put(p, ...handlers);
};
const del = (path: string, ...handlers: any[]) => {
  for (const p of withLegacyPrefix(path)) app.delete(p, ...handlers);
};

// Health check endpoint
get("/health", (c: any) => {
  return c.json({ status: "ok" });
});

// ==================== AUTH ====================
const getAdminsCount = async () => {
  const supabase = getSupabaseAdmin();
  const { count, error } = await supabase
    .from('admins')
    .select('user_id', { count: 'exact', head: true });

  if (error) {
    console.error('Failed to count admins:', error);
    throw new Error('Failed to count admins');
  }

  return count ?? 0;
};

// Bootstrap status endpoint (public)
// Used by the setup page to determine whether a first admin can be created.
get("/auth/bootstrap/status", async (c: any) => {
  try {
    const adminsCount = await getAdminsCount();
    return c.json({ adminsCount });
  } catch (_error) {
    return c.json({ error: 'Failed to check bootstrap status' }, 500);
  }
});

// Bootstrap signup (public, only allowed when there are zero admins)
post("/auth/bootstrap/signup", async (c: any) => {
  try {
    const adminsCount = await getAdminsCount();
    if (adminsCount > 0) {
      return c.json({ error: 'Forbidden - System already initialized' }, 403);
    }

    const body = await c.req.json();
    const { email, password, name } = body;

    if (!email || !password) {
      return c.json({ error: 'Email and password are required' }, 400);
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name: name || '' },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true,
    });

    if (error) {
      console.error('Error creating bootstrap user:', error);
      return c.json({ error: `Failed to create user: ${error.message}` }, 400);
    }

    const createdUserId = data.user?.id;
    if (!createdUserId) {
      return c.json({ error: 'Failed to create user: Missing user id' }, 500);
    }

    const { error: adminInsertError } = await supabase
      .from('admins')
      .upsert({
        user_id: createdUserId,
        created_by: null,
      });

    if (adminInsertError) {
      await supabase.auth.admin.deleteUser(createdUserId);
      console.error('Error granting bootstrap admin access:', adminInsertError);
      return c.json({ error: `Failed to grant admin access: ${adminInsertError.message}` }, 500);
    }

    return c.json({ user: data.user, message: 'Admin user created successfully' }, 201);
  } catch (error) {
    console.error('Bootstrap signup error:', error);
    return c.json({ error: 'Failed to sign up' }, 500);
  }
});

// Sign up endpoint
post("/auth/signup", requireAdmin, async (c: any) => {
  try {
    const body = await c.req.json();
    const { email, password, name } = body;

    if (!email || !password) {
      return c.json({ error: 'Email and password are required' }, 400);
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name: name || '' },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true,
    });

    if (error) {
      console.error('Error creating user:', error);
      return c.json({ error: `Failed to create user: ${error.message}` }, 400);
    }

    const createdUserId = data.user?.id;
    if (!createdUserId) {
      return c.json({ error: 'Failed to create user: Missing user id' }, 500);
    }

    const { error: adminInsertError } = await supabase
      .from('admins')
      .upsert({
        user_id: createdUserId,
        created_by: c.get('userId'),
      });

    if (adminInsertError) {
      await supabase.auth.admin.deleteUser(createdUserId);
      console.error('Error granting admin access:', adminInsertError);
      return c.json({ error: `Failed to grant admin access: ${adminInsertError.message}` }, 500);
    }

    return c.json({ user: data.user, message: 'User created successfully' }, 201);
  } catch (error) {
    console.error('Signup error:', error);
    return c.json({ error: 'Failed to sign up' }, 500);
  }
});

// Check auth status
get("/auth/me", requireAuth, async (c: any) => {
  try {
    const userId = c.get('userId');
    const userEmail = c.get('userEmail');
    const userName = c.get('userName');

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('admins')
      .select('user_id')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      console.error('Error fetching admin status:', error);
      return c.json({ error: 'Failed to fetch user info' }, 500);
    }

    return c.json({
      id: userId,
      email: userEmail,
      name: userName,
      isAdmin: Boolean(data?.user_id),
    });
  } catch (error) {
    console.error('Error fetching user info:', error);
    return c.json({ error: 'Failed to fetch user info' }, 500);
  }
});

// List all users (admin)
get("/auth/users", requireAdmin, async (c: any) => {
  try {
    const supabase = getSupabaseAdmin();
    const allUsers: any[] = [];
    let page = 1;
    const perPage = 100;

    while (true) {
      const { data, error } = await supabase.auth.admin.listUsers({ page, perPage });

      if (error) {
        console.error('Error listing users:', error);
        return c.json({ error: `Failed to list users: ${error.message}` }, 500);
      }

      const users = data?.users || [];
      allUsers.push(...users);

      if (users.length < perPage) {
        break;
      }

      page += 1;
      if (page > 100) {
        break;
      }
    }

    const normalizedUsers = allUsers.map((user) => ({
      id: user.id,
      email: user.email || null,
      name: user.user_metadata?.name || null,
      createdAt: user.created_at || null,
      lastSignInAt: user.last_sign_in_at || null,
      emailConfirmedAt: user.email_confirmed_at || null,
    }));

    return c.json({ users: normalizedUsers });
  } catch (error) {
    console.error('List users error:', error);
    return c.json({ error: 'Failed to fetch users' }, 500);
  }
});

// Update user profile (email/name)
put("/auth/users/:id", requireAdmin, async (c: any) => {
  try {
    const targetUserId = c.req.param("id");
    const body = await c.req.json();
    const email = typeof body?.email === 'string' ? body.email.trim() : undefined;
    const name = typeof body?.name === 'string' ? body.name.trim() : undefined;

    if (!email && !name) {
      return c.json({ error: 'At least one field is required (email or name).' }, 400);
    }

    const updatePayload: any = {};

    if (email) {
      updatePayload.email = email;
      updatePayload.email_confirm = true;
    }

    if (name !== undefined) {
      updatePayload.user_metadata = { name };
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.auth.admin.updateUserById(targetUserId, updatePayload);

    if (error) {
      console.error('Error updating user:', error);
      return c.json({ error: `Failed to update user: ${error.message}` }, 400);
    }

    return c.json({
      user: {
        id: data.user?.id,
        email: data.user?.email || null,
        name: data.user?.user_metadata?.name || null,
        createdAt: data.user?.created_at || null,
        lastSignInAt: data.user?.last_sign_in_at || null,
        emailConfirmedAt: data.user?.email_confirmed_at || null,
      },
      message: 'User updated successfully',
    });
  } catch (error) {
    console.error('Update user error:', error);
    return c.json({ error: 'Failed to update user' }, 500);
  }
});

// Reset user password (admin)
put("/auth/users/:id/password", requireAdmin, async (c: any) => {
  try {
    const targetUserId = c.req.param("id");
    const body = await c.req.json();
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!password || password.length < 8) {
      return c.json({ error: 'Password must be at least 8 characters.' }, 400);
    }

    const supabase = getSupabaseAdmin();
    const { error } = await supabase.auth.admin.updateUserById(targetUserId, {
      password,
    });

    if (error) {
      console.error('Error updating user password:', error);
      return c.json({ error: `Failed to update password: ${error.message}` }, 400);
    }

    return c.json({ message: 'Password updated successfully' });
  } catch (error) {
    console.error('Update password error:', error);
    return c.json({ error: 'Failed to update password' }, 500);
  }
});

// Delete user (admin)
del("/auth/users/:id", requireAdmin, async (c: any) => {
  try {
    const targetUserId = c.req.param("id");
    const currentUserId = c.get('userId');

    if (targetUserId === currentUserId) {
      return c.json({ error: 'You cannot delete your own user from this panel.' }, 400);
    }

    const supabase = getSupabaseAdmin();
    const { error } = await supabase.auth.admin.deleteUser(targetUserId);

    if (error) {
      console.error('Error deleting user:', error);
      return c.json({ error: `Failed to delete user: ${error.message}` }, 400);
    }

    return c.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    return c.json({ error: 'Failed to delete user' }, 500);
  }
});

// ==================== ARTICLES ====================
// Get all articles
get("/articles", async (c: any) => {
  try {
    const articles = await kv.getByPrefix("article:");
    return c.json(articles);
  } catch (error) {
    console.error("Error fetching articles:", error);
    return c.json({ error: "Failed to fetch articles" }, 500);
  }
});

// Get single article
get("/articles/:id", async (c: any) => {
  try {
    const id = c.req.param("id");
    const article = await kv.get(`article:${id}`);
    if (!article) {
      return c.json({ error: "Article not found" }, 404);
    }
    return c.json(article);
  } catch (error) {
    console.error("Error fetching article:", error);
    return c.json({ error: "Failed to fetch article" }, 500);
  }
});

// Create article
post("/articles", requireAdmin, async (c: any) => {
  try {
    const body = await c.req.json();
    const id = Date.now().toString();

    const requestedAuthor = typeof body?.author === 'string' ? body.author.trim() : '';
    const defaultAuthor = (c.get('userName') ?? '').trim();
    const author = requestedAuthor || defaultAuthor;
    if (!author) {
      return c.json({ error: 'Author is required' }, 400);
    }

    const article = { ...body, author, id };
    await kv.set(`article:${id}`, article);
    return c.json(article, 201);
  } catch (error) {
    console.error("Error creating article:", error);
    return c.json({ error: "Failed to create article" }, 500);
  }
});

// Update article
put("/articles/:id", requireAdmin, async (c: any) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    const existing = await kv.get(`article:${id}`);
    if (!existing) {
      return c.json({ error: "Article not found" }, 404);
    }
    const updated = { ...existing, ...body, id };
    await kv.set(`article:${id}`, updated);
    return c.json(updated);
  } catch (error) {
    console.error("Error updating article:", error);
    return c.json({ error: "Failed to update article" }, 500);
  }
});

// Delete article
del("/articles/:id", requireAdmin, async (c: any) => {
  try {
    const id = c.req.param("id");
    await kv.del(`article:${id}`);
    return c.json({ success: true });
  } catch (error) {
    console.error("Error deleting article:", error);
    return c.json({ error: "Failed to delete article" }, 500);
  }
});

// ==================== EVENTS ====================
// Get all events
get("/events", async (c: any) => {
  try {
    const events = await kv.getByPrefix("event:");
    return c.json(events);
  } catch (error) {
    console.error("Error fetching events:", error);
    return c.json({ error: "Failed to fetch events" }, 500);
  }
});

// Create event
post("/events", requireAdmin, async (c: any) => {
  try {
    const body = await c.req.json();
    const id = Date.now().toString();
    const event = { ...body, id };
    await kv.set(`event:${id}`, event);
    return c.json(event, 201);
  } catch (error) {
    console.error("Error creating event:", error);
    return c.json({ error: "Failed to create event" }, 500);
  }
});

// Update event
put("/events/:id", requireAdmin, async (c: any) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    const existing = await kv.get(`event:${id}`);
    if (!existing) {
      return c.json({ error: "Event not found" }, 404);
    }
    const updated = { ...existing, ...body, id };
    await kv.set(`event:${id}`, updated);
    return c.json(updated);
  } catch (error) {
    console.error("Error updating event:", error);
    return c.json({ error: "Failed to update event" }, 500);
  }
});

// Delete event
del("/events/:id", requireAdmin, async (c: any) => {
  try {
    const id = c.req.param("id");
    await kv.del(`event:${id}`);
    return c.json({ success: true });
  } catch (error) {
    console.error("Error deleting event:", error);
    return c.json({ error: "Failed to delete event" }, 500);
  }
});

// ==================== MEDIA ====================
// Get all media
get("/media", async (c: any) => {
  try {
    const media = await kv.getByPrefix("media:");
    return c.json(media);
  } catch (error) {
    console.error("Error fetching media:", error);
    return c.json({ error: "Failed to fetch media" }, 500);
  }
});

// Create media
post("/media", requireAdmin, async (c: any) => {
  try {
    const body = await c.req.json();
    const id = Date.now().toString();
    const media = { ...body, id };
    await kv.set(`media:${id}`, media);
    return c.json(media, 201);
  } catch (error) {
    console.error("Error creating media:", error);
    return c.json({ error: "Failed to create media" }, 500);
  }
});

// Update media
put("/media/:id", requireAdmin, async (c: any) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    const existing = await kv.get(`media:${id}`);
    if (!existing) {
      return c.json({ error: "Media not found" }, 404);
    }
    const updated = { ...existing, ...body, id };
    await kv.set(`media:${id}`, updated);
    return c.json(updated);
  } catch (error) {
    console.error("Error updating media:", error);
    return c.json({ error: "Failed to update media" }, 500);
  }
});

// Delete media
del("/media/:id", requireAdmin, async (c: any) => {
  try {
    const id = c.req.param("id");
    await kv.del(`media:${id}`);
    return c.json({ success: true });
  } catch (error) {
    console.error("Error deleting media:", error);
    return c.json({ error: "Failed to delete media" }, 500);
  }
});

// ==================== SITE SETTINGS ====================
// Get site settings
get("/settings", async (c: any) => {
  try {
    const settings = await kv.get("site:settings");
    if (!settings) {
      return c.json(defaultSettings);
    }
    return c.json(settings);
  } catch (error) {
    console.error("Error fetching settings:", error);
    return c.json({ error: "Failed to fetch settings" }, 500);
  }
});

// Update site settings
put("/settings", requireAdmin, async (c: any) => {
  try {
    const body = await c.req.json();
    await kv.set("site:settings", body);
    return c.json(body);
  } catch (error) {
    console.error("Error updating settings:", error);
    return c.json({ error: "Failed to update settings" }, 500);
  }
});

// ==================== PAGE BUILDER ====================
// Get page layout
get("/pages/:id", async (c: any) => {
  try {
    const id = c.req.param("id");
    if (!pageIds.has(id)) {
      return c.json({ error: "Page not found" }, 404);
    }

    const key = `page:${id}`;
    let page = await kv.get(key);
    if (!page) {
      const settings = (await kv.get("site:settings")) ?? defaultSettings;
      page = buildDefaultPageLayout(id, settings);
    }
    return c.json(page);
  } catch (error) {
    console.error("Error fetching page layout:", error);
    return c.json({ error: "Failed to fetch page layout" }, 500);
  }
});

// Update page layout (auth required)
put("/pages/:id", requireAdmin, async (c: any) => {
  try {
    const id = c.req.param("id");
    if (!pageIds.has(id)) {
      return c.json({ error: "Page not found" }, 404);
    }
    const body = await c.req.json();
    const updated = {
      ...body,
      id,
      updatedAt: new Date().toISOString(),
    };
    await kv.set(`page:${id}`, updated);
    return c.json(updated);
  } catch (error) {
    console.error("Error updating page layout:", error);
    return c.json({ error: "Failed to update page layout" }, 500);
  }
});

// ==================== FILE UPLOADS (Storage) ====================
// Initialize storage bucket on startup
const initializeStorage = async () => {
  try {
    const supabase = getSupabaseAdmin();
    const bucketName = 'make-b8b528b2-site-images';
    
    const { data: buckets } = await supabase.storage.listBuckets();
    const bucketExists = buckets?.some((bucket: any) => bucket.name === bucketName);
    
    if (!bucketExists) {
      await supabase.storage.createBucket(bucketName, {
        public: true, // Make bucket public so images can be accessed without auth
        fileSizeLimit: 5242880, // 5MB limit
      });
      console.log(`Created storage bucket: ${bucketName}`);
    } else {
      console.log(`Storage bucket already exists: ${bucketName}`);
    }
  } catch (error) {
    console.error('Error initializing storage:', error);
  }
};

// Call initialization
initializeStorage();

// Upload logo endpoint
post("/upload/logo", requireAdmin, async (c: any) => {
  try {
    const formData = await c.req.formData();
    const file = formData.get('file');
    
    if (!file || !(file instanceof File)) {
      return c.json({ error: 'No file provided' }, 400);
    }

    // Validate file type
    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      return c.json({ error: 'Invalid file type. Only PNG, JPG, SVG, and WebP are allowed.' }, 400);
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      return c.json({ error: 'File too large. Maximum size is 5MB.' }, 400);
    }

    const supabase = getSupabaseAdmin();
    const bucketName = 'make-b8b528b2-site-images';
    const fileName = `logo-${Date.now()}.${file.name.split('.').pop()}`;
    
    // Convert file to ArrayBuffer
    const arrayBuffer = await file.arrayBuffer();
    const fileData = new Uint8Array(arrayBuffer);

    // Upload to Supabase Storage
    const { data, error } = await supabase.storage
      .from(bucketName)
      .upload(fileName, fileData, {
        contentType: file.type,
        upsert: false,
      });

    if (error) {
      console.error('Storage upload error:', error);
      return c.json({ error: `Failed to upload file: ${error.message}` }, 500);
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from(bucketName)
      .getPublicUrl(fileName);

    return c.json({ 
      success: true, 
      url: publicUrl,
      fileName: fileName 
    });
  } catch (error) {
    console.error('Upload error:', error);
    return c.json({ error: 'Failed to upload logo' }, 500);
  }
});

// Upload favicon endpoint
post("/upload/favicon", requireAdmin, async (c: any) => {
  try {
    const formData = await c.req.formData();
    const file = formData.get('file');
    
    if (!file || !(file instanceof File)) {
      return c.json({ error: 'No file provided' }, 400);
    }

    const fileExtension = file.name.split('.').pop()?.toLowerCase() || '';
    const allowedTypes = [
      'image/png',
      'image/jpeg',
      'image/jpg',
      'image/svg+xml',
      'image/webp',
      'image/x-icon',
      'image/vnd.microsoft.icon',
    ];
    const hasAllowedType = allowedTypes.includes(file.type);
    const hasAllowedExtension = ['ico', 'png', 'svg', 'jpg', 'jpeg', 'webp'].includes(fileExtension);

    if (!hasAllowedType && !hasAllowedExtension) {
      return c.json({ error: 'Invalid file type. Use ICO, PNG, SVG, JPG, or WebP.' }, 400);
    }

    // Validate file size (1MB max)
    if (file.size > 1 * 1024 * 1024) {
      return c.json({ error: 'File too large. Maximum size is 1MB.' }, 400);
    }

    const supabase = getSupabaseAdmin();
    const bucketName = 'make-b8b528b2-site-images';
    const fileName = `favicon-${Date.now()}.${fileExtension || 'ico'}`;
    
    const arrayBuffer = await file.arrayBuffer();
    const fileData = new Uint8Array(arrayBuffer);

    const { error } = await supabase.storage
      .from(bucketName)
      .upload(fileName, fileData, {
        contentType: file.type || 'image/x-icon',
        upsert: false,
      });

    if (error) {
      console.error('Favicon upload error:', error);
      return c.json({ error: `Failed to upload favicon: ${error.message}` }, 500);
    }

    const { data: { publicUrl } } = supabase.storage
      .from(bucketName)
      .getPublicUrl(fileName);

    return c.json({
      success: true,
      url: publicUrl,
      fileName,
    });
  } catch (error) {
    console.error('Favicon upload error:', error);
    return c.json({ error: 'Failed to upload favicon' }, 500);
  }
});

// Delete logo endpoint (optional - for cleanup)
del("/upload/logo/:fileName", requireAdmin, async (c: any) => {
  try {
    const fileName = c.req.param("fileName");
    const supabase = getSupabaseAdmin();
    const bucketName = 'make-b8b528b2-site-images';

    const { error } = await supabase.storage
      .from(bucketName)
      .remove([fileName]);

    if (error) {
      console.error('Storage delete error:', error);
      return c.json({ error: `Failed to delete file: ${error.message}` }, 500);
    }

    return c.json({ success: true });
  } catch (error) {
    console.error('Delete error:', error);
    return c.json({ error: 'Failed to delete logo' }, 500);
  }
});

// Upload general image endpoint (for articles and media)
post("/upload/image", requireAdmin, async (c: any) => {
  try {
    const formData = await c.req.formData();
    const file = formData.get('file');
    
    if (!file || !(file instanceof File)) {
      return c.json({ error: 'No file provided' }, 400);
    }

    // Validate file type
    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      return c.json({ error: 'Invalid file type. Only PNG, JPG, SVG, and WebP are allowed.' }, 400);
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      return c.json({ error: 'File too large. Maximum size is 5MB.' }, 400);
    }

    const supabase = getSupabaseAdmin();
    const bucketName = 'make-b8b528b2-site-images';
    const fileName = `image-${Date.now()}.${file.name.split('.').pop()}`;
    
    // Convert file to ArrayBuffer
    const arrayBuffer = await file.arrayBuffer();
    const fileData = new Uint8Array(arrayBuffer);

    // Upload to Supabase Storage
    const { data, error } = await supabase.storage
      .from(bucketName)
      .upload(fileName, fileData, {
        contentType: file.type,
        upsert: false,
      });

    if (error) {
      console.error('Storage upload error:', error);
      return c.json({ error: `Failed to upload file: ${error.message}` }, 500);
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from(bucketName)
      .getPublicUrl(fileName);

    return c.json({ 
      success: true, 
      url: publicUrl,
      fileName: fileName 
    });
  } catch (error) {
    console.error('Upload error:', error);
    return c.json({ error: 'Failed to upload image' }, 500);
  }
});

Deno.serve(app.fetch);
