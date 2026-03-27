type HonoHandler = (c: any, next?: any) => any;

declare const Deno: {
  env: {
    get: (name: string) => string | undefined;
  };
  serve: (handler: any) => void;
};

declare module "npm:hono" {
  export class Hono {
    use(path: string, ...handlers: HonoHandler[]): this;
    get(path: string, ...handlers: HonoHandler[]): this;
    post(path: string, ...handlers: HonoHandler[]): this;
    put(path: string, ...handlers: HonoHandler[]): this;
    delete(path: string, ...handlers: HonoHandler[]): this;
    route(path: string, app: any): this;
    fetch: any;
  }
}

declare module "npm:hono/cors" {
  export const cors: (...args: any[]) => any;
}

declare module "npm:hono/logger" {
  export const logger: (...args: any[]) => any;
}

declare module "npm:@supabase/supabase-js@2" {
  export const createClient: (...args: any[]) => any;
}

declare module "jsr:@supabase/supabase-js@2.49.8" {
  export const createClient: (...args: any[]) => any;
}
