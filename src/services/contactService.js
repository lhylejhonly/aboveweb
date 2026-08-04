import { supabase } from '../lib/supabaseClient';

// Submits the public contact form. Anonymous inserts are allowed via RLS
// (see supabase/contact-messages.sql) — no auth required.
export async function submitContactMessage({ name, email, subject, message }) {
  if (!supabase) {
    return { data: null, error: new Error('Supabase is not configured') };
  }

  const { data, error } = await supabase
    .from('contact_messages')
    .insert({
      name: name.trim(),
      email: email.trim(),
      subject: subject.trim(),
      message: message.trim(),
    })
    .select()
    .single();

  return { data, error };
}
