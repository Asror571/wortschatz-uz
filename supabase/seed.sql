-- Metadata only. No vocabulary, examples, translations, proposals, or rules are seeded.
insert into public.categories(slug,title_uz,type,sort_order)
select 'lektion-'||n,'Lektion '||n,'lesson',n from generate_series(1,12) n on conflict(slug) do nothing;
insert into public.categories(slug,title_uz,type,sort_order) values
('salomlashish','Salomlashish','topic',101),('oila','Oila','topic',102),('kasblar','Kasblar','topic',103),('mamlakatlar-va-tillar','Mamlakatlar va tillar','topic',104),('ovqat-va-ichimlik','Ovqat va ichimlik','topic',105),('uy-jihoz','Uy-jihoz','topic',106),('ranglar','Ranglar','topic',107),('vaqt-va-hafta-kunlari','Vaqt va hafta kunlari','topic',108),('oylar-va-fasllar','Oylar va fasllar','topic',109),('transport','Transport','topic',110),('hobbi','Hobbi','topic',111),('ofis-va-texnika','Ofis va texnika','topic',112),('fellar','Fe’llar','topic',113),('foydali-iboralar','Foydali iboralar','topic',114)
on conflict(slug) do nothing;
