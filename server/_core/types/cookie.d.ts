declare module "cookie" {
  export interface SerializeOptions {
    maxAge?: number;
    expires?: Date;
    path?: string;
    httpOnly?: boolean;
    secure?: boolean;
    sameSite?: boolean | "lax" | "strict" | "none";
  }

  export function parse(
    str: string,
    options?: Record<string, unknown>
  ): Record<string, string | undefined>;

  export function serialize(name: string, value: string, options?: SerializeOptions): string;
}
