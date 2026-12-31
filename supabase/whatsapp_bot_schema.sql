-- D3 WhatsApp Bot & Cadence Control Center Schema
-- Run this once in your Supabase SQL Editor (daredevil-lead-tracker project)

create table if not exists public.d3_bot_settings (
  id text primary key default 'default',
  bot_enabled boolean not null default true,
  auto_pause_on_human_reply boolean not null default true,
  notify_team_whatsapp boolean not null default true,
  team_whatsapp_number text not null default '+65 8824 0612',
  booking_link text not null default 'https://www.daredevildigital.com/contact',
  approved_fact_sheet text not null default 'Daredevil Digital is a performance marketing, CRM automation, and growth engineering agency.
Services: Performance Marketing (Meta & Google Ads with server-side CAPI tracking), CRM & Automation Builds, D3 Amanah (Campaign & Operations Cloud for Qurban, Aqiqah, Badal, food packs & community drives), Website Development, Social Media Management & Coaching.
Booking: Always invite qualified leads to book a 15-min live walkthrough or strategy call using the booking link.
Rule: Never invent pricing or promises not listed here. If unsure, offer to connect them directly with the founder.',
  updated_at timestamptz not null default now()
);

create table if not exists public.d3_bot_cadences (
  id uuid primary key default gen_random_uuid(),
  funnel_type text not null check (funnel_type in ('contact', 'amanah')),
  step_order integer not null default 1,
  label text not null,
  delay_minutes integer not null default 0,
  enabled boolean not null default true,
  meta_template_name text not null default '',
  message_body text not null,
  updated_at timestamptz not null default now()
);

create index if not exists idx_d3_bot_cadences_funnel_order
  on public.d3_bot_cadences (funnel_type, step_order);

create table if not exists public.d3_bot_queue (
  id uuid primary key default gen_random_uuid(),
  lead_name text not null default '',
  business_name text not null default '',
  phone text not null,
  email text not null default '',
  funnel_type text not null check (funnel_type in ('contact', 'amanah', 'team_alert', 'inbound_ai')),
  step_order integer not null default 1,
  step_label text not null default '',
  rendered_message text not null,
  status text not null default 'scheduled' check (status in ('scheduled', 'sent', 'paused_human', 'failed', 'dry_run')),
  scheduled_for timestamptz not null default now(),
  sent_at timestamptz,
  provider_message_id text not null default '',
  error_message text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_d3_bot_queue_status_sched
  on public.d3_bot_queue (status, scheduled_for);

create index if not exists idx_d3_bot_queue_phone
  on public.d3_bot_queue (phone);

create table if not exists public.d3_bot_paused_phones (
  phone text primary key,
  paused_reason text not null default 'Human takeover',
  paused_at timestamptz not null default now()
);

-- Seed default settings
insert into public.d3_bot_settings (id)
values ('default')
on conflict (id) do nothing;

-- Seed starter cadences (only if table is empty)
insert into public.d3_bot_cadences (funnel_type, step_order, label, delay_minutes, enabled, message_body)
select * from (
  values
    (
      'contact', 1, 'Instant Welcome (0 min)', 0, true,
      'Hi {{firstName}}, thanks for reaching out to Daredevil Digital regarding {{businessName}}! We have received your enquiry and our team is reviewing it now. Would you like to lock in a quick 15-min call here? {{bookingLink}}'
    ),
    (
      'contact', 2, '24h Gentle Follow-Up', 1440, true,
      'Hi {{firstName}}, just checking in on your enquiry for {{businessName}}. Happy to walk you through how our Signal Loop and CRM automation can help. Let us know a good time or book directly here: {{bookingLink}}'
    ),
    (
      'contact', 3, '72h Final Check-In', 4320, true,
      'Hi {{firstName}}, quick follow-up from Daredevil Digital. If now is not the right time for {{businessName}}, no worries at all. Reply anytime when you are ready and we will pick right back up!'
    ),
    (
      'amanah', 1, 'Instant Walkthrough Confirmation (0 min)', 0, true,
      'Hi {{firstName}}, thank you for requesting a D3 Amanah live walkthrough for {{businessName}}! Our team has received your details and will reach out shortly to confirm your slot. You can also preview the live platform at https://d3amanah.com'
    ),
    (
      'amanah', 2, '24h Walkthrough Reminder', 1440, true,
      'Hi {{firstName}}, following up on your D3 Amanah walkthrough request for {{businessName}}. Let us know your preferred time for a quick 15-min demo of the storefront, payment ledger, WhatsApp alerts, and QR certificates!'
    ),
    (
      'amanah', 3, '72h Check-In', 4320, true,
      'Hi {{firstName}}, just checking if you would still like to see D3 Amanah in action for {{businessName}}. Reply here with any day/time that works best for your team.'
    )
) as seed(funnel_type, step_order, label, delay_minutes, enabled, message_body)
where not exists (select 1 from public.d3_bot_cadences limit 1);

-- Grant full access to backend service_role and lock down public anon access via RLS
alter table public.d3_bot_settings enable row level security;
alter table public.d3_bot_cadences enable row level security;
alter table public.d3_bot_queue enable row level security;
alter table public.d3_bot_paused_phones enable row level security;

grant all on public.d3_bot_settings to service_role;
grant all on public.d3_bot_cadences to service_role;
grant all on public.d3_bot_queue to service_role;
grant all on public.d3_bot_paused_phones to service_role;

