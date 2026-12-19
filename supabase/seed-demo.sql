-- Catálogo de teste: os mesmos 14 perfumes de src/lib/demo-data.ts.
-- Rode depois do schema.sql (não precisa do seed.sql). Pode ser rodado de novo:
-- o que já existe (mesmo slug) fica como está, sem desfazer edições do painel.
-- Preços e estoque são exemplos. As fotos (/produtos/<slug>.jpg) só existem na
-- pasta local; antes de publicar, envie as fotos definitivas pelo painel.

insert into public.categories (name, slug, sort_order) values
  ('Perfumes Árabes', 'perfumes-arabes', 1),
  ('Ouds e Amadeirados', 'ouds-e-amadeirados', 2),
  ('Frescos e Aromáticos', 'frescos-e-aromaticos', 3)
on conflict (slug) do nothing;

insert into public.brands (name, slug) values
  ('Lattafa', 'lattafa'),
  ('Maison Alhambra', 'maison-alhambra'),
  ('Armaf', 'armaf'),
  ('Afnan', 'afnan'),
  ('Al Haramain', 'al-haramain'),
  ('Rasasi', 'rasasi'),
  ('French Avenue', 'french-avenue')
on conflict (slug) do nothing;

insert into public.products (brand_id, category_id, name, slug, gender, family, volume_ml, concentration, description, notes_top, notes_heart, notes_base, images, price, promo_price, stock, featured, active, sort_order, usd_ref, created_at)
values (
  (select id from public.brands where slug = 'lattafa'),
  (select id from public.categories where slug = 'perfumes-arabes'),
  'Khamrah',
  'lattafa-khamrah-100ml',
  'unissex',
  'Oriental Especiado',
  100,
  'Eau de Parfum',
  'Doce, quente e envolvente. Tâmaras, canela e praliné sobre um fundo de baunilha e madeiras âmbar. Um dos árabes mais desejados do momento.',
  'Canela, noz-moscada, bergamota',
  'Tâmaras, praliné, tuberosa, mahonial',
  'Baunilha, fava tonka, benjoim, mirra, madeira âmbar',
  array['/produtos/lattafa-khamrah-100ml.jpg']::text[],
  329.9,
  299.9,
  8,
  true,
  true,
  1,
  5.4,
  '2026-12-10T12:00:00Z'
) on conflict (slug) do nothing;

insert into public.products (brand_id, category_id, name, slug, gender, family, volume_ml, concentration, description, notes_top, notes_heart, notes_base, images, price, promo_price, stock, featured, active, sort_order, usd_ref, created_at)
values (
  (select id from public.brands where slug = 'lattafa'),
  (select id from public.categories where slug = 'perfumes-arabes'),
  'Khamrah Qahwa',
  'lattafa-khamrah-qahwa-100ml',
  'unissex',
  'Oriental Gourmand',
  100,
  'Eau de Parfum',
  'A versão com café do Khamrah: especiarias, frutas cristalizadas e um fundo cremoso de baunilha e café torrado.',
  'Canela, cardamomo, gengibre',
  'Praliné, frutas cristalizadas, flores brancas',
  'Baunilha, café, fava tonka, benjoim, almíscar',
  array['/produtos/lattafa-khamrah-qahwa-100ml.jpg']::text[],
  339.9,
  null,
  6,
  true,
  true,
  2,
  5.4,
  '2026-12-12T12:00:00Z'
) on conflict (slug) do nothing;

insert into public.products (brand_id, category_id, name, slug, gender, family, volume_ml, concentration, description, notes_top, notes_heart, notes_base, images, price, promo_price, stock, featured, active, sort_order, usd_ref, created_at)
values (
  (select id from public.brands where slug = 'maison-alhambra'),
  (select id from public.categories where slug = 'frescos-e-aromaticos'),
  'Salvo',
  'maison-alhambra-salvo-100ml',
  'masculino',
  'Aromático Fougère',
  100,
  'Eau de Parfum',
  'Fresco, apimentado e magnético. Bergamota e pimentas na saída, lavanda no coração e ambroxan no fundo. Versátil para o dia a dia.',
  'Bergamota da Calábria, pimenta',
  'Pimenta de Sichuan, lavanda, pimenta-rosa, vetiver, gerânio',
  'Ambroxan, cedro, láudano',
  array['/produtos/maison-alhambra-salvo-100ml.jpg']::text[],
  199.9,
  null,
  12,
  true,
  true,
  3,
  5.4,
  '2026-12-08T12:00:00Z'
) on conflict (slug) do nothing;

insert into public.products (brand_id, category_id, name, slug, gender, family, volume_ml, concentration, description, notes_top, notes_heart, notes_base, images, price, promo_price, stock, featured, active, sort_order, usd_ref, created_at)
values (
  (select id from public.brands where slug = 'armaf'),
  (select id from public.categories where slug = 'perfumes-arabes'),
  'Club de Nuit Intense Man',
  'armaf-club-de-nuit-intense-man-105ml',
  'masculino',
  'Chipre Frutado',
  105,
  'Eau de Toilette',
  'Abacaxi defumado, bétula e almíscar. Presença forte e projeção marcante, ótimo para noites e eventos.',
  'Limão, abacaxi, bergamota, groselha-preta, maçã',
  'Bétula, jasmim, rosa',
  'Almíscar, âmbar cinzento, patchouli, baunilha',
  array['/produtos/armaf-club-de-nuit-intense-man-105ml.jpg']::text[],
  349.9,
  null,
  5,
  true,
  true,
  4,
  5.4,
  '2026-12-05T12:00:00Z'
) on conflict (slug) do nothing;

insert into public.products (brand_id, category_id, name, slug, gender, family, volume_ml, concentration, description, notes_top, notes_heart, notes_base, images, price, promo_price, stock, featured, active, sort_order, usd_ref, created_at)
values (
  (select id from public.brands where slug = 'lattafa'),
  (select id from public.categories where slug = 'perfumes-arabes'),
  'Yara',
  'lattafa-yara-100ml',
  'feminino',
  'Gourmand Floral',
  100,
  'Eau de Parfum',
  'Cremoso e delicado, com orquídea, frutas tropicais e um fundo de baunilha que lembra chantilly.',
  'Orquídea, heliotrópio, tangerina',
  'Acorde gourmand, frutas tropicais',
  'Baunilha, almíscar, sândalo',
  array['/produtos/lattafa-yara-100ml.jpg']::text[],
  249.9,
  null,
  10,
  true,
  true,
  5,
  5.4,
  '2026-12-11T12:00:00Z'
) on conflict (slug) do nothing;

insert into public.products (brand_id, category_id, name, slug, gender, family, volume_ml, concentration, description, notes_top, notes_heart, notes_base, images, price, promo_price, stock, featured, active, sort_order, usd_ref, created_at)
values (
  (select id from public.brands where slug = 'lattafa'),
  (select id from public.categories where slug = 'perfumes-arabes'),
  'Asad',
  'lattafa-asad-100ml',
  'masculino',
  'Âmbar Especiado',
  100,
  'Eau de Parfum',
  'Pimenta-preta, tabaco e baunilha. Intenso, quente e de alta fixação.',
  'Pimenta-preta, abacaxi, tabaco',
  'Café, íris, patchouli',
  'Baunilha, âmbar, benjoim, madeira seca',
  array['/produtos/lattafa-asad-100ml.jpg']::text[],
  229.9,
  199.9,
  9,
  true,
  true,
  6,
  5.4,
  '2026-12-03T12:00:00Z'
) on conflict (slug) do nothing;

insert into public.products (brand_id, category_id, name, slug, gender, family, volume_ml, concentration, description, notes_top, notes_heart, notes_base, images, price, promo_price, stock, featured, active, sort_order, usd_ref, created_at)
values (
  (select id from public.brands where slug = 'lattafa'),
  (select id from public.categories where slug = 'ouds-e-amadeirados'),
  'Badee Al Oud Oud for Glory',
  'lattafa-badee-al-oud-oud-for-glory-100ml',
  'unissex',
  'Oud Amadeirado',
  100,
  'Eau de Parfum',
  'Oud marcante com açafrão e patchouli. Para quem quer a perfumaria árabe na sua forma mais tradicional.',
  'Açafrão, noz-moscada, lavanda',
  'Oud, patchouli',
  'Oud, almíscar, patchouli',
  array['/produtos/lattafa-badee-al-oud-oud-for-glory-100ml.jpg']::text[],
  239.9,
  null,
  4,
  true,
  true,
  7,
  5.4,
  '2026-12-01T12:00:00Z'
) on conflict (slug) do nothing;

insert into public.products (brand_id, category_id, name, slug, gender, family, volume_ml, concentration, description, notes_top, notes_heart, notes_base, images, price, promo_price, stock, featured, active, sort_order, usd_ref, created_at)
values (
  (select id from public.brands where slug = 'afnan'),
  (select id from public.categories where slug = 'perfumes-arabes'),
  '9PM',
  'afnan-9pm-100ml',
  'masculino',
  'Oriental Baunilhado',
  100,
  'Eau de Parfum',
  'Maçã, canela e baunilha: um masculino doce, moderno e muito elogiado em festas.',
  'Maçã, canela, lavanda, bergamota',
  'Flor de laranjeira, lírio-do-vale',
  'Baunilha, fava tonka, âmbar, patchouli',
  array['/produtos/afnan-9pm-100ml.jpg']::text[],
  289.9,
  null,
  0,
  true,
  true,
  8,
  5.4,
  '2026-11-28T12:00:00Z'
) on conflict (slug) do nothing;

insert into public.products (brand_id, category_id, name, slug, gender, family, volume_ml, concentration, description, notes_top, notes_heart, notes_base, images, price, promo_price, stock, featured, active, sort_order, usd_ref, created_at)
values (
  (select id from public.brands where slug = 'al-haramain'),
  (select id from public.categories where slug = 'ouds-e-amadeirados'),
  'Amber Oud Gold Edition',
  'al-haramain-amber-oud-gold-edition-60ml',
  'unissex',
  'Âmbar Frutado',
  60,
  'Eau de Parfum',
  'Frutado e luminoso na saída, âmbar e almíscar no fundo. Um dos mais elogiados da casa Al Haramain.',
  'Bergamota, notas verdes',
  'Melão, abacaxi, âmbar',
  'Almíscar, baunilha, madeiras',
  array['/produtos/al-haramain-amber-oud-gold-edition-60ml.jpg']::text[],
  449.9,
  null,
  2,
  false,
  true,
  9,
  5.4,
  '2026-11-25T12:00:00Z'
) on conflict (slug) do nothing;

insert into public.products (brand_id, category_id, name, slug, gender, family, volume_ml, concentration, description, notes_top, notes_heart, notes_base, images, price, promo_price, stock, featured, active, sort_order, usd_ref, created_at)
values (
  (select id from public.brands where slug = 'rasasi'),
  (select id from public.categories where slug = 'frescos-e-aromaticos'),
  'Hawas for Him',
  'rasasi-hawas-for-him-100ml',
  'masculino',
  'Aquático Aromático',
  100,
  'Eau de Parfum',
  'Fresco e aquático com um toque de canela. Versátil para o calor do dia a dia.',
  'Maçã, bergamota, limão, canela',
  'Notas aquáticas, ameixa, flor de laranjeira',
  'Âmbar cinzento, almíscar, madeira flutuante',
  array['/produtos/rasasi-hawas-for-him-100ml.jpg']::text[],
  399.9,
  null,
  4,
  false,
  true,
  10,
  5.4,
  '2026-11-20T12:00:00Z'
) on conflict (slug) do nothing;

insert into public.products (brand_id, category_id, name, slug, gender, family, volume_ml, concentration, description, notes_top, notes_heart, notes_base, images, price, promo_price, stock, featured, active, sort_order, usd_ref, created_at)
values (
  (select id from public.brands where slug = 'lattafa'),
  (select id from public.categories where slug = 'frescos-e-aromaticos'),
  'Fakhar Black',
  'lattafa-fakhar-black-100ml',
  'masculino',
  'Aromático Amadeirado',
  100,
  'Eau de Parfum',
  'Elegante e versátil: maçã e gengibre na saída, lavanda no coração e fundo amadeirado com fava tonka.',
  'Maçã, gengibre, bergamota',
  'Lavanda, sálvia, gerânio, zimbro',
  'Fava tonka, vetiver, âmbar, cedro',
  array['/produtos/lattafa-fakhar-black-100ml.jpg']::text[],
  219.9,
  null,
  7,
  false,
  true,
  11,
  5.4,
  '2026-12-14T12:00:00Z'
) on conflict (slug) do nothing;

insert into public.products (brand_id, category_id, name, slug, gender, family, volume_ml, concentration, description, notes_top, notes_heart, notes_base, images, price, promo_price, stock, featured, active, sort_order, usd_ref, created_at)
values (
  (select id from public.brands where slug = 'lattafa'),
  (select id from public.categories where slug = 'perfumes-arabes'),
  'Ana Abiyedh',
  'lattafa-ana-abiyedh-60ml',
  'unissex',
  'Almiscarado',
  60,
  'Eau de Parfum',
  'Almíscar branco limpo e macio, com sensação de pele perfumada. Discreto e muito confortável.',
  'Pimenta-rosa, aldeídos',
  'Jasmim, rosa, íris',
  'Almíscar branco, âmbar, sândalo',
  array['/produtos/lattafa-ana-abiyedh-60ml.jpg']::text[],
  169.9,
  null,
  11,
  false,
  true,
  12,
  5.4,
  '2026-11-15T12:00:00Z'
) on conflict (slug) do nothing;

insert into public.products (brand_id, category_id, name, slug, gender, family, volume_ml, concentration, description, notes_top, notes_heart, notes_base, images, price, promo_price, stock, featured, active, sort_order, usd_ref, created_at)
values (
  (select id from public.brands where slug = 'lattafa'),
  (select id from public.categories where slug = 'perfumes-arabes'),
  'Éclaire',
  'lattafa-eclaire-100ml',
  'feminino',
  'Gourmand',
  100,
  'Eau de Parfum',
  'Caramelo, leite e mel sobre baunilha: um gourmand feminino, cremoso e viciante.',
  'Caramelo, leite, açúcar',
  'Mel, flores brancas',
  'Baunilha, praliné, almíscar',
  array['/produtos/lattafa-eclaire-100ml.jpg']::text[],
  279.9,
  249.9,
  3,
  false,
  true,
  13,
  5.4,
  '2026-12-15T12:00:00Z'
) on conflict (slug) do nothing;

insert into public.products (brand_id, category_id, name, slug, gender, family, volume_ml, concentration, description, notes_top, notes_heart, notes_base, images, price, promo_price, stock, featured, active, sort_order, usd_ref, created_at)
values (
  (select id from public.brands where slug = 'french-avenue'),
  (select id from public.categories where slug = 'perfumes-arabes'),
  'Liquid Brun',
  'french-avenue-liquid-brun-100ml',
  'masculino',
  'Âmbar Baunilhado',
  100,
  'Eau de Parfum',
  'Canela, cardamomo e baunilha bourbon com fundo amadeirado e âmbar. Sofisticado e quente.',
  'Canela, cardamomo, flor de laranjeira, bergamota',
  'Elemi, praliné',
  'Baunilha bourbon, âmbar, madeira de guaiaco, almíscar',
  array['/produtos/french-avenue-liquid-brun-100ml.jpg']::text[],
  379.9,
  null,
  5,
  false,
  true,
  14,
  5.4,
  '2026-12-16T12:00:00Z'
) on conflict (slug) do nothing;

-- WhatsApp de teste: só troca o número padrão, nunca um já configurado no painel.
insert into public.settings (id) values (1) on conflict (id) do nothing;
update public.settings set whatsapp_number = '5581992892637'
 where id = 1 and whatsapp_number = '5581999999999';
