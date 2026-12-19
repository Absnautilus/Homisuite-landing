-- Review and apply through Supabase migration tooling before enabling collection.
begin;
create table public.research_assessments (
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz not null default now(),
 version text not null check (version = '0.1'),
 locale text not null check (locale in ('it','en')),
 country text check (char_length(country)<=100),
 rooms integer check (rooms between 1 and 10000),
 category text check (char_length(category)<=80),
 answers jsonb not null check (jsonb_typeof(answers)='array' and jsonb_array_length(answers)=24),
 scores jsonb not null check (jsonb_typeof(scores)='object')
);
create table public.research_contacts (
 assessment_id uuid primary key references public.research_assessments(id) on delete cascade,
 email text not null check (char_length(email)<=254),
 hotel_name text check (char_length(hotel_name)<=200),
 report_requested_at timestamptz not null default now(),
 marketing_opt_in boolean not null default false,
 notice_version text not null
);
alter table public.research_assessments enable row level security;
alter table public.research_contacts enable row level security;
revoke all on public.research_assessments,public.research_contacts from public,anon,authenticated;
grant select,insert,update,delete on public.research_assessments,public.research_contacts to service_role;
commit;