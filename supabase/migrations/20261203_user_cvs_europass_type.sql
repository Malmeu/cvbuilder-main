-- Autorise le type 'europass' (CV européen) dans user_cvs.
-- Une ancienne migration limitait la colonne aux valeurs 'classic' et 'canadian'.
alter table public.user_cvs drop constraint if exists user_cvs_type_check;
alter table public.user_cvs
  add constraint user_cvs_type_check check (type in ('classic', 'canadian', 'europass'));
