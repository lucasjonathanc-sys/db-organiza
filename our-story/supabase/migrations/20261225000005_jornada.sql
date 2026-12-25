-- Missões cumpridas em cada parada da lua de mel (um bit por missão).
alter table public.honeymoon_itinerary add column missions smallint not null default 0 check (missions between 0 and 7);
