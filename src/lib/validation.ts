export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isEmail = (value: string) => value.length <= 254 && EMAIL_RE.test(value);

/** Postgres unique-violation code; used to treat duplicate sign-ups as success. */
export const UNIQUE_VIOLATION = "23505";
