# SmartFit — MVP

Персональний онлайн-тренер: контроль тренувань, профіль (BMR/TDEE), прогрес по вазі та силі.

## Як запустити

1. **Залежності** (якщо ще не встановлені):
   ```bash
   npm install
   ```
   Якщо PowerShell пише «running scripts is disabled», використовуй **`npm install`** замість `pnpm install` — це працює без зміни політики. Потім запускай через **`npm run dev`** або **`npm run dev:win`**.

2. **База даних** (вже виконано при першому налаштуванні):
   ```bash
   pnpm run db:push    # створити таблиці
   pnpm run db:seed    # додати базові вправи
   ```

3. **Запуск сервера:**
   ```bash
   pnpm run dev
   ```
   Якщо термінал не бачить `pnpm`, використовуй:
   ```bash
   npm run dev:win
   ```
   (скрипт оновить PATH і запустить сервер)

4. Відкрийте **http://localhost:3000**
   - Реєстрація → заповніть профіль (вік, зріст, вага, стать, ціль) → BMR/TDEE та ціль калорій підрахуються автоматично
   - **Тренування** → Новий тренування → оберіть вправи → Почати → додавайте сети (вага + повтори)
   - **Прогрес** → додайте вагу та переглядайте графіки ваги та сили

## Стек

- Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS
- NextAuth (credentials), Prisma, SQLite
- Recharts для графіків

## Скрипти

| Команда        | Опис                |
|----------------|---------------------|
| `pnpm dev`     | Dev-сервер          |
| `pnpm build`   | Збірка              |
| `pnpm start`   | Production-сервер   |
| `pnpm run db:generate` | Згенерувати Prisma Client (також виконується при `pnpm install`) |
| `pnpm run db:push`   | Синхронізація схеми БД |
| `pnpm run db:seed`   | Seed вправ          |
| `pnpm run db:studio` | Prisma Studio       |
