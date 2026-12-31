-- Run once in the Supabase SQL editor on the existing student_reviews table.
-- No other schema scripts are needed for this upgrade.
begin;
alter table public.student_reviews enable row level security;
alter table public.student_reviews add column if not exists submitted_by_visitor boolean not null default false;
alter table public.student_reviews add column if not exists photo_jpeg text
    check (octet_length(photo_jpeg) <= 32768 and photo_jpeg ~ '^/9j/[A-Za-z0-9+/]+=*$');
-- Only the filtered public function may expose profile data. Keep admin policies.
drop policy if exists "Public can view published reviews" on public.student_reviews;
create index if not exists review_listing_idx on public.student_reviews(rating desc, created_at desc, id)
    where publication_status = 'Published' and is_verified;

-- Return only approved public fields. The total and mean cover all pages.
create or replace function public.review_page(p_offset int default 0)
returns jsonb language sql stable security definer set search_path = '' as $$
    with approved as (
        select id, rating, created_at from public.student_reviews
        where publication_status = 'Published' and is_verified
    ), batch as (
        select * from approved order by rating desc, created_at desc, id
        limit 5 offset greatest(p_offset, 0)
    )
    select jsonb_build_object(
        'total', (select count(*) from approved),
        'average', (select avg(rating) from approved),
        'rows', coalesce(jsonb_agg(jsonb_build_object(
            'id', r.id, 'rating', r.rating, 'review_text', r.review_text,
            'location_or_batch', r.location_or_batch, 'review_date', r.review_date,
            'created_at', r.created_at, 'allow_name', r.allow_name,
            'student_name', case when r.allow_name then r.student_name end,
            'photo_jpeg', case when r.allow_name then r.photo_jpeg end
        ) order by r.rating desc, r.created_at desc, r.id), '[]'::jsonb)
    ) from batch b join public.student_reviews r on r.id = b.id;
$$;
revoke all on function public.review_page(int) from public;
grant execute on function public.review_page(int) to anon, authenticated;
create table if not exists public.review_edit_keys (
    review_id uuid primary key references public.student_reviews(id) on delete cascade,
    key_hash bytea unique not null
);
alter table public.review_edit_keys enable row level security;
revoke all on public.review_edit_keys from public, anon, authenticated;

-- Only the browser holding the random secret may retrieve or replace its submission.
create or replace function public.my_review(p_key uuid, p_changes jsonb default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
    key_digest bytea := pg_catalog.sha256(pg_catalog.uuid_send(p_key));
    item public.student_reviews%rowtype;
    badge text := nullif(p_changes->>'location_or_batch', '');
    author text := trim(p_changes->>'student_name');
    body text := trim(p_changes->>'review_text');
    stars int := (p_changes->>'rating')::int;
    photo text := case when (p_changes->>'allow_name')::boolean then p_changes->>'photo_jpeg' end;
begin
    if p_key is null then raise exception 'Missing edit key'; end if;
    select r.* into item from public.student_reviews r
        join public.review_edit_keys k on k.review_id = r.id
        where k.key_hash = key_digest and r.submitted_by_visitor;
    if p_changes is not null then
        if coalesce(length(author),0) not between 2 and 60
           or coalesce(length(body),0) not between 10 and 1200
           or coalesce(stars,0) not between 1 and 5
           or badge not in ('Mentorship Graduate','Private Mentorship','VIP Signals','Community Member')
        then raise exception 'Invalid review'; end if;
        if item.id is null then
            if p_changes->>'id' is not null then raise exception 'Review removed'; end if;
            if (select count(*) from public.student_reviews where submitted_by_visitor
                and created_at > now() - interval '10 minutes') >= 10
            then raise exception 'SPACFX_RATE_LIMIT'; end if;
            insert into public.student_reviews(student_name,allow_name,rating,review_text,location_or_batch,
                submitted_by_visitor,is_verified,publication_status,photo_jpeg)
            values(author,coalesce((p_changes->>'allow_name')::boolean,false),stars,body,badge,true,false,'Draft',photo)
            returning * into item;
            insert into public.review_edit_keys values(item.id,key_digest);
        else
            update public.student_reviews set student_name=author, rating=stars, review_text=body, photo_jpeg=photo,
                allow_name=coalesce((p_changes->>'allow_name')::boolean,false), location_or_batch=badge,
                review_date=current_date, publication_status='Draft', is_verified=false, updated_at=now()
            where id=item.id and id=(p_changes->>'id')::uuid
                and updated_at=(p_changes->>'updated_at')::timestamptz and submitted_by_visitor
            returning * into item;
            if not found then raise exception 'Review changed'; end if;
        end if;
    end if;
    if item.id is null then return null; end if;
    return to_jsonb(item);
end $$;
revoke all on function public.my_review(uuid,jsonb) from public;
grant execute on function public.my_review(uuid,jsonb) to anon,authenticated;
notify pgrst, 'reload schema';
commit;
