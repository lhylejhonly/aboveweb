-- This creates a database function used by an Edge Function
-- (Edge Function will call this to avoid re-implementing logic in JS)

create or replace function public.mark_and_should_send_login_email(_user_id uuid)
returns table (
  should_send boolean,
  sent_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
declare
  already_sent timestamptz;
begin
  -- If user already sent, don't send again.
  select first_login_sent_at into already_sent
  from public.login_notification_state
  where user_id = _user_id;

  if already_sent is not null then
    should_send := false;
    sent_at := already_sent;
    return next;
    return;
  end if;

  -- Mark as sent.
  insert into public.login_notification_state(user_id, first_login_sent_at)
  values (_user_id, now())
  on conflict (user_id)
  do update set first_login_sent_at = login_notification_state.first_login_sent_at
  returning first_login_sent_at into already_sent;

  should_send := true;
  sent_at := already_sent;
  return next;
end;
$$;

