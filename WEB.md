# Nickolas CorpSpeak — вебверсія

React + TypeScript + Vite + Tailwind CSS, Vercel Node.js Function, Groq Chat Completions. Окремий сервер, ASP.NET Core та мікрофон не використовуються. Redis для спільного обліку квоти та обмеження частоти запитів налаштовано у production; для локального запуску він опційний.

## Локальний запуск

Node.js 22, npm.

    npm install
    npm test
    npm run build
    npm run dev

Vite dev запускає лише інтерфейс. Для роботи API потрібен Vercel dev (з CLI після зв'язування проєкту) або preview deployment. Створіть .env.local за .env.example для локального середовища; ніколи не комітьте ключ.

## Vercel

1. Створіть ключ на https://console.groq.com/keys.
2. Імпортуйте цей GitHub-репозиторій у Vercel, Framework Vite, Root Directory — корінь репозиторію.
3. У Settings → Environment Variables додайте GROQ_API_KEY як секрет для середовища тестового деплою (Preview або Production під час першого імпорту). Не використовуйте VITE_ префікс.
4. За потреби змініть GROQ_MODEL (типово openai/gpt-oss-120b).
5. Для резервних запитів задайте PREVIEW_ACCESS_CODE (випадковий пароль щонайменше 16 символів). Публічна квота не потребує коду. Без налаштованого пароля резерв недоступний. Не публікуйте пароль.
6. Для спільного стану квоти між інстансами додайте UPSTASH_REDIS_REST_URL і UPSTASH_REDIS_REST_TOKEN у Vercel. Без них працює лише приблизний локальний облік.

## Безпека та обмеження

- API-ключ тільки на сервері. Текст не зберігається застосунком у БД, не записується в логи кодом; передається Groq, діють умови провайдера.
- 1500 символів, обмежений JSON, таймаут, контроль методів та походження запиту, no-store.
- Локальний лімітер і спільний Redis-лімітер: 4 операції на IP та 12 глобально за 60 секунд, якщо Redis налаштований. Без Redis обмеження діють лише на інстанс. Захист від ботів потребує окремої оцінки.
- Немає платіжних викликів, але треба залишатися на безкоштовних планах та перевіряти квоти.
- Промпт стислий, адаптований з українського SKILL.md, щоб економити токени. При зміні правил синхронізуйте їх.
- Аналіз води є евристикою моделі, а не гарантовано точним алгоритмом.
- Немає реального тесту Groq без ключа. Unit-тести використовують mock fetch.

## Контроль якості перекладу

Прямий режим переписує повідомлення від імені автора, а не відповідає йому. Для кожного рівня використовуються окремі інструкції та приклади. Текст передається як JSON-дані. Сервер відхиляє очевидні сторонні привітання, відповіді підтримки та рядок «Суть:» у прямому режимі, якщо їх не було у джерелі. Це евристика, а не гарантія семантичної правильності. Реальний тест Groq потрібен після деплою.

## Ідеї на майбутнє (не реалізовано)

Окремий режим «Відповісти на повідомлення»: отриманий лист + намір користувача (погодитися, відмовити, уточнити або власна думка) + тон відповіді. Не змішувати з переформулюванням. Не додавати зобов'язань без підтвердження користувача. Рішення про реалізацію після тестування основного перекладача.

### Числова точність

Переформулювання не повинно втрачати або змінювати явно зазначені відсотки та множники. Додано евристичну перевірку поширених українських форм числових множників і відсотків; вона не є повною перевіркою всіх чисел або семантики. Якщо перевірка не проходить, API повертає помилку, а не неправильний переклад. Не вигадувати конкретні технічні характеристики, яких не було в джерелі. Реальний тест моделі після деплою необхідний.

### Незалежна перевірка сенсу

Типова модель GPT-OSS 120B з reasoning_effort=medium. Після генерації прямого, зворотного або пакетного перекладу виконується окремий запит до моделі для перевірки мовця, адресата, наміру, чисел та фактів. Зазвичай результат показується після точного вердикту PASS; якщо розпізнано залишений фразеологізм, другий виклик використовується для виправлення, після чого виконуються локальні перевірки без третього модельного рев’ю. Це додаткова евристична перевірка, не гарантія правильності. Два запити замість одного збільшують витрати токенів і затримку; аналіз води залишається одним запитом. Обидва запити мають спільний таймаут 22 секунди. GROQ_MODEL у Vercel, якщо явно задано, має пріоритет над новим типовим значенням. Потрібна перевірка на реальній моделі після деплою.

## Публічна квота і резерв

Перші запити відкриті без пароля. Зберігаємо останні реальні заголовки Groq RPD, не підставляємо фіктивні 1000 або час скидання. Публічний запит допускається, якщо після всіх його викликів залишиться щонайменше 100 API-запитів; density використовує один виклик, інші режими — два. Код дає доступ до резерву, але не обходить Groq 429. Після скидання або до першого запиту стан невідомий і наступний виклик оновлює його. Лічильник не відображає TPD; токени або хвилинні ліміти можуть закінчитися раніше. GET /api/translate читає стан без витрати квоти Groq. Без Redis стан і блокування локальні для інстансу, тому холодний запуск або паралельні інстанси можуть використати частину резерву. Redis зменшує цю проблему, але навіть із ним зовнішні виклики до тієї ж організації Groq або початковий невідомий стан можуть змінити фактичний залишок. Сховище використовує лише метадані квоти, не тексти чи паролі. Налаштування Redis не створює платний тариф автоматично; використовуйте безкоштовний план, якщо доступний.

## English localization

UA/EN in the header selects both interface and rewrite language. Ukrainian remains the default; the URL determines the active language. Switching keeps source text, clears previous results and does not change model, quota or reserve rules. English has dedicated prompts, reviewer instructions, greeting and numeric checks. All four modes are supported. This is English-to-English or Ukrainian-to-Ukrainian rewriting, not a bilingual translation service. Existing API clients may omit language (defaults to uk). Browser and live Groq testing are still required.

## History and SEO

History is off by default. Users may save up to 30 successful rewrites locally in their browser. This includes source and result, language and mode, but no access code. Disable history to remove stored entries. History is not encrypted. The canonical Ukrainian page is / and English is /en/ (URL controls language); changing language keeps the current source, and history can restore both languages. Build produces both HTML files. Sitemap and robots.txt use the GitHub repository homepage. Search Console submission and production checks remain manual. See RELEASE.md for the v1.0.0 launch checklist.

## Емоційні повідомлення та риторичні питання

Для прямого режиму додано окрему вузьку програмну перевірку: у повідомленнях із розпізнаною лайкою риторичні питання про здатність адресата виконати дію не повинні ставати лише твердженням; перший рівень не допускає типових персональних нападів. Промпт генератора вимагає подумки розпізнавати друкарські помилки, суржик, вставні матюки та бажану дію. Рев’юер отримує рівень і окремо порівнює наміри джерела та кандидата. Ліміти, модель і кількість запитів не змінені. Це не універсальний семантичний валідатор: можливі хибні відхилення або пропущені помилки. Потрібен реальний тест Groq.

### Quota display accuracy

The API reports successful upstream HTTP calls in the last operation (normally 2 for rewriting, 1 for density), separately from the provider-reported daily quota. Failed/aborted calls may still consume provider quota, so this is not a billing counter. The UI shows the last observed provider timestamp and ignores older or unknown snapshots until the previous snapshot expires. This does not turn per-instance storage into global quota tracking; configure shared Redis for reliable cross-instance state. Do not invent a decrement when Groq reports an unchanged quota.

## Connecting Upstash via Vercel Marketplace

Install **Upstash for Redis** from https://vercel.com/marketplace/upstash/upstash-kv, choose the Free plan, and connect the existing corpspeak-ua project. Vercel Marketplace supplies KV_REST_API_URL and KV_REST_API_TOKEN automatically. The server supports these or the standalone UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN pair; if either standalone variable is set, both are required. Never expose tokens to the browser. Redeploy after connecting storage. Check GET /api/translate: quota.scope must be shared; remaining can still be null until a real Groq call. This endpoint does not consume Groq quota. Use a dedicated database for this app. A shared snapshot and lock do not replace a global anti-abuse limiter or guarantee a reserve when external Groq consumers share the quota.

## Контекст та образна мова

UA/EN промпти й рев’юер розрізняють фразеологізми, сарказм, образні перебільшення та фактичні числа. Прямий режим має вузькі регресійні перевірки емоційних скарг про виконану роботу, збереження виконавця й очевидних перебільшень тривалості. Евристика не універсальна, можливі хибні відхилення; фактичні числа за неоднозначності зберігаються. Реальну генерацію треба перевірити. Модель, кількість викликів, Redis і ліміти не змінені.

### Контекстні підказки та повторне переформулювання

Розпізнані поширені ідіоми додають конкретні контекстні підказки до першого промпта. Якщо кандидат залишає впізнану образну конструкцію або очевидне «сто років» у скарзі на затягування, другий API-виклик використовується для самостійного виправлення з оригіналу замість звичайного PASS/FAIL. Виправлений результат проходить локальні перевірки; окремого третього модельного рев’ю немає. Якщо виправлення не проходить, API повертає помилку. Квота залишається до двох викликів. Це вузька евристика, а не вичерпний словник і не гарантія семантичної точності. Потрібен живий тест.

## Shared rate limiting

With Redis configured, valid POST operations are additionally limited by an atomic Redis script to 4 per IP and 12 globally per 60-second fixed-duration window. This counts operations, not individual Groq calls. IP identifiers are hashed and counters expire after 60 seconds; hashing does not anonymize IP addresses. The existing per-instance limiter remains as an early filter. If shared rate limiting fails, no Groq request is made. GET quota requests are not covered by this global POST limiter. This limits abuse but cannot prevent determined users exhausting the public daily quota; use additional edge/bot protection if necessary. Preview and production sharing one database share the limits.
