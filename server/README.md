# تشغيل لوحة التحكم
1. مشروع Supabase (مجاني)، ثم تشغيل `schema.sql`.
2. نشر `functions/publish` باسم publish، بدون فحص JWT التلقائي (الخدمة تفحصه بنفسها).
3. سر باسم `GH_TOKEN`: مفتاح GitHub محدود لهذا المستودع فقط، صلاحية Contents: Read and write.
4. Auth > URL: ‏Site URL = https://abuiyad1.com/account/ ، وتأكيد الإيميل مفعّل، وSMTP خاص، وGoogle.
5. `site.yml`: ‏supabase_url و supabase_key (العام فقط) و google_login.
6. تيليجرام والعدّاد: `telegram-stats.sql` ثم نشر `functions/tg` (بدون فحص JWT) ثم `telegram-cron.sql`، وسر باسم `TG_TOKEN` (مفتاح البوت).
7. المسؤول: بعد ما ينشئ حسابه ويؤكد إيميله:
   update public.profiles set role='owner' where id=(select id from auth.users where email='...' and email_confirmed_at is not null);
8. الترجمة: `lang.sql` ثم نشر `functions/tr` (بدون فحص JWT)، وسر باسم `AI_KEY` (مفتاح Google AI Studio). أسعار الصرف بتتحدث مع كل بناء.
9. المساعد الذكي: `ask.sql` ثم نشر `functions/ask` (بدون فحص JWT)، وبيستعمل نفس `AI_KEY`. الأسئلة اللي ما إلها جواب: `select * from private.ask_miss order by n desc`. التدريب: `content/ask.yml` و`say.yml` و`help.yml`.
10. تنبيهات أصحاب المتاجر: `tgshop.sql` ونشر `functions/tg`.
