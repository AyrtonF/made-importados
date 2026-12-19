-- Dados iniciais opcionais: categorias, marcas e 3 produtos de exemplo.
-- Rode depois do schema.sql. Apague os produtos de exemplo quando cadastrar os reais.
insert into public.categories (name, slug, sort_order) values
  ('Perfumes Árabes', 'perfumes-arabes', 1),
  ('Importados', 'importados', 2),
  ('Body Splash', 'body-splash', 3)
on conflict (slug) do nothing;

insert into public.brands (name, slug) values
  ('Lattafa', 'lattafa'), ('Al Haramain', 'al-haramain'), ('Armaf', 'armaf'), ('Afnan', 'afnan'), ('Rasasi', 'rasasi')
on conflict (slug) do nothing;

insert into public.products (name, slug, brand_id, category_id, gender, family, volume_ml, concentration, description, notes_top, notes_heart, notes_base, price, stock, featured, sort_order, usd_ref)
select v.name, v.slug, b.id, c.id, v.gender, v.family, v.volume_ml, 'Eau de Parfum', v.description, v.top, v.heart, v.base, v.price, v.stock, true, v.sort_order, 5.40
from (values
  ('Khamrah (exemplo)', 'exemplo-lattafa-khamrah-100ml', 'lattafa', 'unissex', 'Oriental Especiado', 100,
   'Doce, quente e envolvente. Tâmaras, canela e baunilha sobre fundo amadeirado.', 'Canela, noz-moscada, bergamota', 'Tâmaras, praliné, tuberosa', 'Baunilha, fava tonka, benjoim', 299.90, 8, 1),
  ('Yara (exemplo)', 'exemplo-lattafa-yara-100ml', 'lattafa', 'feminino', 'Gourmand Floral', 100,
   'Cremoso e delicado, com orquídea, frutas tropicais e baunilha.', 'Orquídea, heliotrópio, tangerina', 'Acorde gourmand, frutas tropicais', 'Baunilha, almíscar, sândalo', 249.90, 12, 2),
  ('Amber Oud Gold Edition (exemplo)', 'exemplo-al-haramain-amber-oud-gold-60ml', 'al-haramain', 'unissex', 'Âmbar Frutado', 60,
   'Frutado e luminoso na saída, âmbar e almíscar no fundo.', 'Bergamota, notas verdes', 'Melão, abacaxi, âmbar', 'Almíscar, baunilha, madeiras', 459.00, 2, 3)
) as v(name, slug, brand, gender, family, volume_ml, description, top, heart, base, price, stock, sort_order)
join public.brands b on b.slug = v.brand
join public.categories c on c.slug = 'perfumes-arabes'
on conflict (slug) do nothing;
