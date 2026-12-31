// The publishable key is meant to be public. The rules in supabase/schema.sql decide who can read what.
export const URL_ = 'https://ntgmwvgnoquyafblzhuk.supabase.co';
export const KEY = 'sb_publishable_Mz6q_RAgcich9R4NVisyjA_9Zq3Pmuy';

// Turns on login codes and forgot password. Needs an email sender in Supabase (Authentication, Emails, SMTP).
export const CODES = false || import.meta.env.VITE_CODES === '1';
