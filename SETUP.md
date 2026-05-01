# 🚀 Інструкції Запуску Проекту

Real Estate Agency Task Management System з AI Assistant на основі MCP

## 📋 Передумови

- **Node.js**: v18 або новіше
- **npm**: v9 або новіше
- **GROQ API Key**: Отримайте з [console.groq.com](https://console.groq.com/docs/quickstart)

## ⚙️ Налаштування

### Крок 1: Клонування та встановлення

```bash
# Перейдіть у директорію проекту
cd /Users/andrijcikulaj/Documents/mcp-practic

# Встановіть залежності
npm install
```

### Крок 2: Налаштування змінних окруження

Створіть файл `.env` у кореневій директорії:

```env
GROQ_API_KEY=your_groq_api_key_here
MCP_BRIDGE_PORT=3001
```

**Як отримати GROQ_API_KEY:**
1. Перейдіть на [console.groq.com](https://console.groq.com)
2. Створіть акаунт або увійдіть
3. Перейдіть в "API Keys"
4. Скопіюйте ключ та додайте до `.env`

## 🎮 Запуск Проекту

### Синхронний запуск (рекомендується)

Використовуйте окремі терміналові вікна для кожного компонента:

#### Термінал 1: MCP Server

```bash
npm run server:dev
```

**Очікуваний вихід:**
```
✅ MCP Server listening on stdio
MCP Project Explorer started
```

Сервер буде запущений з інструментами:
- ✅ `create-todo` -創造 TODO завдання
- 📦 Resources: `todos://all`, `todos://{id}/info`
- 🤖 Prompts: `generate-todo` з AI генерацією

#### Термінал 2: React Frontend (основний)

```bash
npm run web:dev
```

**Очікуваний вихід:**
```
VITE v5.4.21  ready in XXX ms

  ➜  Local:   http://localhost:3001/
  ➜  Network: use --host to expose
```

Відкрийте браузер на [http://localhost:3001](http://localhost:3001)

#### Термінал 3 (опціонально): MCP HTTP Bridge

```bash
npm run bridge:dev
```

**Очікуваний вихід:**
```
🚀 MCP HTTP Bridge Server running on http://localhost:3001
📡 MCP Status: Connected
```

Цей сервер надає HTTP API для з'єднання React з MCP:
- `GET /api/health` - Перевірка стану
- `POST /api/tools/:toolName` - Виконання інструменту
- `POST /api/ai/process-request` - Обробка запиту з AI
- I т.д.

#### Термінал 4 (опціонально): CLI Клієнт для тестування

```bash
npm run client:dev
```

Інтерактивний CLI клієнт для тестування MCP функцій напряму

## 🎯 Використання Застосунку

### 1️⃣ Dashboard
- Переглядайте статистику та ключові показники
- Активні завдання та проекти
- Прогрес роботи

### 2️⃣ Tasks Management
- ➕ **Створення**: Натисніть "New Task"
- ✏️ **Редагування**: Клацніть на задачу
- 🗑️ **Видалення**: Кнопка Delete на картці
- 🔍 **Фільтрування**: По статусу, пріоритету, пошуку

### 3️⃣ Projects
- 📁 Організація задач у проекти
- 👥 Розподіл команди
- 📊 Відстеження прогресу

### 4️⃣ AI Assistant (найголовніше!)
- 💬 Чат-інтерфейс з AI
- 🤖 Генерація рекомендацій
- 📝 Обробка природної мови
- 🎯 Создание задач з пропозицій

**Приклади команд для AI Assistant:**
```
"Створи задачу для огляду властивості на вулиці Гоголя"
"Які наступні кроки для роботи з клієнтом Іван?"
"Запропонуй 3 найкращих о'єкти для нового клієнта"
"Створи звіт по активним проектам"
```

## 📊 Структура Redux State

```
state = {
  tasks: { items, loading, error },
  todos: { items, loading, error },
  projects: { items, currentProject, loading, error },
  ui: { isLoading, error, successMessage },
  ai: {
    messages,        // массив AIMessage
    isLoading,       // статус завантаження
    error,           // помилки
    isConnected,     // з'єднання з MCP
    lastToolUsed     // останній використаний інструмент
  }
}
```

## 🔌 API Endpoints (MCP HTTP Bridge)

Якщо запустили bridge:

```bash
# Health Check
curl http://localhost:3001/api/health

# Список інструментів
curl http://localhost:3001/api/tools

# Создание TODO
curl -X POST http://localhost:3001/api/tools/create-todo \
  -H "Content-Type: application/json" \
  -d '{"task":"Огляд квартири","details":"Середа о 14:00"}'

# Обробка запиту з AI
curl -X POST http://localhost:3001/api/ai/process-request \
  -H "Content-Type: application/json" \
  -d '{"request":"Допоможи мені з управлінням проектом","context":{}}'
```

## 🐛 Вирішення Проблем

### ❌ "Cannot find module '@modelcontextprotocol/sdk'"
```bash
npm install @modelcontextprotocol/sdk
```

### ❌ "GROQ_API_KEY is not set"
```bash
# Перевірте .env файл
cat .env

# Переконайтеся, що GROQ_API_KEY встановлений:
echo $GROQ_API_KEY
```

### ❌ MCP Server не запускається
```bash
# Переконайтеся, що потрібні залежності встановлені
npm install

# Переспробуйте
npm run server:dev
```

### ❌ Порт 3001 уже використовується
```bash
# Знайдіть процес на порті
lsof -i :3001

# Завершіть процес
kill -9 <PID>

# Або запустіть на іншому порті
MCP_BRIDGE_PORT=3002 npm run bridge:dev
```

### ❌ Redux DevTools не показує стан
- Встановіть [Redux DevTools Chrome Extension](https://chrome.google.com/webstore)
- Відкрийте Developer Tools (F12)
- Перейдіть на вкладку "Redux"

### ❌ AI Assistant не відповідає
1. Перевірте, чи MCP Server запущений
2. Перевірте наявність GROQ_API_KEY
3. Відкрийте Chrome DevTools → Console для подробиць помилки

## 📈 Розвиток та Тестування

### Typescript перевірка
```bash
npx tsc --noEmit
```

### Build для продакшену
```bash
npm run web:build
```

### Перегляд built версії
```bash
npm run web:preview
```

## 🎨 Особливості Redux Інтеграції

### Async Thunks для MCP
```typescript
// src/web/redux/slices/aiAssistantSlice.ts
export const processClientRequest = createAsyncThunk(
  'aiAssistant/processRequest',
  async ({ request, context }) => {
    return await mcpService.processClientRequest(request, context)
  }
)
```

### Типізовані Hooks
```typescript
import {
  useAIMessages,
  useAILoading,
  useAIConnected,
  useAppDispatch
} from '../../redux'

// Використання в компоненті
const messages = useAIMessages()
const dispatch = useAppDispatch()
```

## 📚 Файли для Вивчення

### Важливо розуміти:
1. **src/server.ts** - MCP Server з інструментами
2. **src/web/redux/slices/aiAssistantSlice.ts** - Redux + MCP інтеграція
3. **src/web/services/mcpService.ts** - HTTP клієнт до MCP
4. **src/web/components/AI/AIAssistant.tsx** - UI компонент
5. **src/web/App.tsx** - Redux Provider обгортання

### Корисне читання:
- [Redux Toolkit Docs](https://redux-toolkit.js.org/)
- [Model Context Protocol](https://modelcontextprotocol.io/)
- [Groq API Documentation](https://console.groq.com/docs)
- [Material-UI Components](https://mui.com/api/)

## ✅ Чек-ліст Готовності до Запуску

- [ ] Node.js v18+ встановлений (`node --version`)
- [ ] npm v9+ встановлений (`npm --version`)
- [ ] GROQ_API_KEY отриман з console.groq.com
- [ ] `.env` файл створений з GROQ_API_KEY
- [ ] `npm install` виконаний успішно
- [ ] MCP Server запущений (`npm run server:dev`)
- [ ] Frontend запущений (`npm run web:dev`)
- [ ] Браузер відкритий на http://localhost:3001
- [ ] Redux DevTools Extension встановлений (опціонально)

## 🚀 Готово до використання!

Якщо все налаштовано правильно, ви повинні мати:
- ✅ Запущений MCP Server на stdio
- ✅ Запущений React Frontend на http://localhost:3001
- ✅ Функціональний AI Assistant
- ✅ Redux Store з Async Thunks для MCP
- ✅ HTTP Bridge для розширеної інтеграції (опціонально)

**Happy Coding! 🎉**
