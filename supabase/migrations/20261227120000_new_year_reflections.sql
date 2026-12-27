-- The Turning of the Year (Dec 27): a New Year ritual whose written answers
-- live in public.reflections, like the North Star journey, under
-- questionnaire 'new_year'. This only widens the two checks; no new table,
-- no data change. Run on you-staging first, then live. Safe to run again
-- (Dec 27: the perfect-year kinds were added after the first version).
alter table public.reflections drop constraint if exists reflections_questionnaire_check;
alter table public.reflections add constraint reflections_questionnaire_check CHECK (
  (questionnaire IS NULL) OR (questionnaire = ANY (ARRAY['light_shadow'::text, 'freeing_dream'::text, 'north_star'::text, 'new_year'::text]))
);

alter table public.reflections drop constraint if exists reflections_kind_check;
alter table public.reflections add constraint reflections_kind_check CHECK (
  kind = ANY (ARRAY[
    'light'::text, 'shadow'::text, 'void'::text, 'integration'::text, 'longing'::text, 'vision'::text,
    'weight'::text, 'seed'::text, 'outcome'::text, 'definition'::text, 'freeform'::text,
    'ns_north'::text, 'ns_south'::text, 'ns_turn'::text, 'ns_north_star'::text, 'ns_south_star'::text, 'ns_bearing'::text,
    'ny_year'::text, 'ny_proud'::text, 'ny_lesson'::text, 'ny_grateful'::text, 'ny_release'::text,
    'ny_chapter'::text, 'ny_became'::text, 'ny_light'::text, 'ny_shadow'::text,
    'ny_dream_year'::text, 'ny_value_1'::text, 'ny_value_2'::text, 'ny_value_3'::text, 'ny_value_4'::text, 'ny_value_5'::text,
    'ny_joy'::text, 'ny_word'::text,
    'ny_intention_1'::text, 'ny_intention_2'::text, 'ny_intention_3'::text,
    'ny_support'::text, 'ny_letter'::text, 'ny_done'::text
  ])
);
