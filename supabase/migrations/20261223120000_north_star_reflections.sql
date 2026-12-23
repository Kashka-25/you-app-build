-- North Star & South Star journey (Dec 23): its answers live in
-- public.reflections, like Light & Shadow and Freeing the Dream, under
-- questionnaire 'north_star'. This only widens the two checks; no new table,
-- no data change. Run on you-staging first, then live.
alter table public.reflections drop constraint if exists reflections_questionnaire_check;
alter table public.reflections add constraint reflections_questionnaire_check CHECK (
  (questionnaire IS NULL) OR (questionnaire = ANY (ARRAY['light_shadow'::text, 'freeing_dream'::text, 'north_star'::text]))
);

alter table public.reflections drop constraint if exists reflections_kind_check;
alter table public.reflections add constraint reflections_kind_check CHECK (
  kind = ANY (ARRAY[
    'light'::text, 'shadow'::text, 'void'::text, 'integration'::text, 'longing'::text, 'vision'::text,
    'weight'::text, 'seed'::text, 'outcome'::text, 'definition'::text, 'freeform'::text,
    'ns_north'::text, 'ns_south'::text, 'ns_turn'::text, 'ns_north_star'::text, 'ns_south_star'::text, 'ns_bearing'::text
  ])
);
