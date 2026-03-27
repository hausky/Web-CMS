import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { createClient } from "npm:@supabase/supabase-js@2";

const app = new Hono();
const ROUTE_PREFIX = "/admin-users-b8b528b2";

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

const getSupabaseAdmin = () =>
  createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  );

const requireAuth = async (c: any, next: any) => {
  try {
    const userJwtHeader = c.req.header("x-user-jwt");
    const authHeader = c.req.header("Authorization");

    let token: string | null = null;
    if (userJwtHeader && typeof userJwtHeader === "string" && userJwtHeader.trim()) {
      token = userJwtHeader.trim();
    } else if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.split(" ")[1];
    }

    if (!token) {
      return c.json({ error: "Unauthorized - No token provided" }, 401);
    }

    const supabase = getSupabaseAdmin();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser(token);

    if (error || !user) {
      return c.json({ error: "Unauthorized - Invalid token" }, 401);
    }

    c.set("userId", user.id);
    c.set("userEmail", user.email);
    c.set("userName", (user.user_metadata?.name as string | undefined) ?? null);
    await next();
  } catch (_error) {
    return c.json({ error: "Unauthorized - Auth failed" }, 401);
  }
};

const requireAdmin = async (c: any, next: any) => {
  let authenticated = false;
  const authResponse = await requireAuth(c, async () => {
    authenticated = true;
  });

  if (!authenticated) {
    return authResponse;
  }

  try {
    const userId = c.get("userId");
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("admins")
      .select("user_id")
      .eq("user_id", userId)
      .maybeSingle();

    if (error) {
      return c.json({ error: "Failed to verify admin access" }, 500);
    }

    if (!data?.user_id) {
      return c.json({ error: "Forbidden - Admin access required" }, 403);
    }

    await next();
  } catch (_error) {
    return c.json({ error: "Forbidden - Admin verification failed" }, 403);
  }
};

app.get(`${ROUTE_PREFIX}/health`, (c: any) => c.json({ status: "ok" }));

app.post(`${ROUTE_PREFIX}/auth/signup`, requireAdmin, async (c: any) => {
  try {
    const body = await c.req.json();
    const { email, password, name } = body;

    if (!email || !password) {
      return c.json({ error: "Email and password are required" }, 400);
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name: name || "" },
      email_confirm: true,
    });

    if (error) {
      return c.json({ error: `Failed to create user: ${error.message}` }, 400);
    }

    const createdUserId = data.user?.id;
    if (!createdUserId) {
      return c.json({ error: "Failed to create user: Missing user id" }, 500);
    }

    const { error: adminInsertError } = await supabase
      .from("admins")
      .upsert({
        user_id: createdUserId,
        created_by: c.get("userId"),
      });

    if (adminInsertError) {
      await supabase.auth.admin.deleteUser(createdUserId);
      return c.json({ error: `Failed to grant admin access: ${adminInsertError.message}` }, 500);
    }

    return c.json({ user: data.user, message: "User created successfully" }, 201);
  } catch (_error) {
    return c.json({ error: "Failed to sign up" }, 500);
  }
});

app.get(`${ROUTE_PREFIX}/auth/me`, requireAuth, async (c: any) => {
  try {
    const userId = c.get("userId");
    const userEmail = c.get("userEmail");
    const userName = c.get("userName");

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("admins")
      .select("user_id")
      .eq("user_id", userId)
      .maybeSingle();

    if (error) {
      return c.json({ error: "Failed to fetch user info" }, 500);
    }

    return c.json({
      id: userId,
      email: userEmail,
      name: userName,
      isAdmin: Boolean(data?.user_id),
    });
  } catch (_error) {
    return c.json({ error: "Failed to fetch user info" }, 500);
  }
});

app.get(`${ROUTE_PREFIX}/auth/users`, requireAdmin, async (c: any) => {
  try {
    const supabase = getSupabaseAdmin();
    const allUsers: any[] = [];
    let page = 1;
    const perPage = 100;

    while (true) {
      const { data, error } = await supabase.auth.admin.listUsers({ page, perPage });

      if (error) {
        return c.json({ error: `Failed to list users: ${error.message}` }, 500);
      }

      const users = data?.users || [];
      allUsers.push(...users);

      if (users.length < perPage) break;
      page += 1;
      if (page > 100) break;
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
  } catch (_error) {
    return c.json({ error: "Failed to fetch users" }, 500);
  }
});

app.put(`${ROUTE_PREFIX}/auth/users/:id`, requireAdmin, async (c: any) => {
  try {
    const targetUserId = c.req.param("id");
    const body = await c.req.json();
    const email = typeof body?.email === "string" ? body.email.trim() : undefined;
    const name = typeof body?.name === "string" ? body.name.trim() : undefined;

    if (!email && !name) {
      return c.json({ error: "At least one field is required (email or name)." }, 400);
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
      message: "User updated successfully",
    });
  } catch (_error) {
    return c.json({ error: "Failed to update user" }, 500);
  }
});

app.put(`${ROUTE_PREFIX}/auth/users/:id/password`, requireAdmin, async (c: any) => {
  try {
    const targetUserId = c.req.param("id");
    const body = await c.req.json();
    const password = typeof body?.password === "string" ? body.password : "";

    if (!password || password.length < 8) {
      return c.json({ error: "Password must be at least 8 characters." }, 400);
    }

    const supabase = getSupabaseAdmin();
    const { error } = await supabase.auth.admin.updateUserById(targetUserId, { password });

    if (error) {
      return c.json({ error: `Failed to update password: ${error.message}` }, 400);
    }

    return c.json({ message: "Password updated successfully" });
  } catch (_error) {
    return c.json({ error: "Failed to update password" }, 500);
  }
});

app.delete(`${ROUTE_PREFIX}/auth/users/:id`, requireAdmin, async (c: any) => {
  try {
    const targetUserId = c.req.param("id");
    const currentUserId = c.get("userId");

    if (targetUserId === currentUserId) {
      return c.json({ error: "You cannot delete your own user from this panel." }, 400);
    }

    const supabase = getSupabaseAdmin();
    const { error } = await supabase.auth.admin.deleteUser(targetUserId);

    if (error) {
      return c.json({ error: `Failed to delete user: ${error.message}` }, 400);
    }

    return c.json({ success: true, message: "User deleted successfully" });
  } catch (_error) {
    return c.json({ error: "Failed to delete user" }, 500);
  }
});

Deno.serve(app.fetch);
