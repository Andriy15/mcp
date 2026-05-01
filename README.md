# Real Estate Agency Task Management System with AI Assistant

Розробка веб-сервісу організації обробки клієнтських запитів агенції нерухомості з використанням ШІ-асистента на основі Model Context Protocol (MCP).

## 🎯 Проект Огляд

Цей проект інтегрує:
- **Frontend**: React 18 + TypeScript + Material-UI (MUI)
- **State Management**: Redux Toolkit з async thunks
- **Backend**: Node.js MCP Server з інтеграцією Groq AI
- **AI Assistant**: Model Context Protocol з Groq LLM
- **HTTP Bridge**: Express сервер для з'єднання React ↔ MCP

## 🎯 Основні функції

### Task Management
- ✅ Створення, редагування та видалення задач
- 🏷️ Категоризація по статусу та пріоритету
- 🔖 Система тегів
- 📅 Встановлення дедлайнів
- 🔍 Фільтрація та пошук

### Project Management
- 📁 Організація задач у проекти
- 📊 Відслідження прогресу
- 👥 Розподіл членів команди
- 📈 Аналітика та звіти

### AI Assistant
- 🤖 Інтелектуальні рекомендації
- 💬 Чат-інтерфейс з MCP Server
- 🎯 Генерація пропозицій задач
- 📝 Аналіз проектів

### Real Estate Features
- 🏘️ Управління об'єктами нерухомості
- 👤 Управління контактами клієнтів
- 📞 Відслідження комунікацій
- 💼 Управління пропозиціями

## 🛠️ Технологічний стек

### Frontend
```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "react-router-dom": "^6.20.0",
  "@mui/material": "^5.14.0",
  "@mui/icons-material": "^5.14.0",
  "@emotion/react": "^11.11.0",
  "@emotion/styled": "^11.11.0",
  "zustand": "^4.4.0"
}
```

### Backend
```json
{
  "@modelcontextprotocol/sdk": "^1.25.3",
  "groq-sdk": "^0.37.0",
  "zod": "^4.3.6",
  "tsx": "^4.21.0"
}
```

### Build Tools
```json
{
  "vite": "^5.0.0",
  "typescript": "^5.9.3",
  "@vitejs/plugin-react": "^4.2.0"
}
```

## 📦 Структура проекту

```
mcp-practic/
├── src/
│   ├── web/                          # React Frontend
│   │   ├── components/
│   │   │   ├── Layout/              # Основні компоненти layout
│   │   │   │   └── MainLayout.tsx
│   │   │   ├── Tasks/               # Компоненти для задач
│   │   │   │   ├── TaskCard.tsx
│   │   │   │   └── TaskForm.tsx
│   │   │   └── AI/                  # AI компоненти
│   │   │       └── AIAssistant.tsx
│   │   ├── pages/                   # Сторінки застосунку
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Tasks.tsx
│   │   │   ├── Projects.tsx
│   │   │   └── AI.tsx
│   │   ├── stores/                  # Zustand store
│   │   │   └── index.ts
│   │   ├── services/                # API сервіси
│   │   │   └── api.ts
│   │   ├── types/                   # TypeScript типи
│   │   │   └── index.ts
│   │   ├── hooks/                   # Custom React hooks
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   ├── index.css
│   │   └── vite-env.d.ts
│   ├── server.ts                    # MCP Server
│   ├── client.ts                    # MCP Client (CLI)
│   └── data/
│       └── todos.json
├── index.html
├── vite.config.ts
├── tsconfig.json
├── package.json
├── .env.example
└── README.md
```

## 🚀 Встановлення та запуск

### Передумови
- Node.js >= 18
- npm або yarn

### 1. Клонування та встановлення

```bash
# Встановлення залежностей
npm install
```

### 2. Налаштування змінних середовища

```bash
# Копіюємо .env.example у .env
cp .env.example .env

# Редагуємо .env з вашими ключами
VITE_GROQ_API_KEY=your_api_key_here
GROQ_API_KEY=your_api_key_here
```

### 3. Запуск розробного сервера

```bash
# Запуск React developmental сервера
npm run web:dev

# У іншому терміналі - запуск MCP сервера
npm run server:dev

# Або запуск MCP CLI клієнта
npm run client:dev
```

### 4. Build для production

```bash
# Збирання React застосунку
npm run web:build

# Запуск production версії
npm run web:preview
```

## 📱 API Endpoints

### Tasks
```
GET /api/tasks              # Отримати всі задачі
GET /api/tasks/:id          # Отримати задачу по ID
POST /api/tasks             # Створити нову задачу
PUT /api/tasks/:id          # Оновити задачу
DELETE /api/tasks/:id       # Видалити задачу
GET /api/tasks?projectId=   # Отримати задачи проекту
```

### Projects
```
GET /api/projects           # Отримати всі проекти
GET /api/projects/:id       # Отримати проект по ID
POST /api/projects          # Створити новий проект
PUT /api/projects/:id       # Оновити проект
DELETE /api/projects/:id    # Видалити проект
```

### AI Assistant
```
POST /api/ai/ask            # Задати запитання AI
POST /api/ai/suggest-task   # Отримати пропозицію задачі
GET /api/ai/analyze-project/:id  # Аналізувати проект
```

## 🎨 UI Components (MUI)

Проект використовує Material-UI компоненти:

- **Layout**: AppBar, Drawer, Container
- **Forms**: TextField, Select, Dialog, Button
- **Data**: Card, Table, Chip, LinearProgress
- **Navigation**: Menu, Tabs, Breadcrumbs
- **Feedback**: Snackbar, CircularProgress, Alert

## 🤖 MCP Integration

### Функції MCP Server:
- `create-todo` - Створення TODO з деталями
- `read` - Ресурс для читання todos
- `prompt` - Генерація TODO на основі задачі

### Функції AI:
- Генерація рекомендацій для задач
- Аналіз проектів
- Умовні пропозиції на основі контексту

## 📊 State Management (Zustand)

```typescript
// Task Store
useTaskStore()
  .tasks              // Список задач
  .setTasks()         // Встановити задачи
  .addTask()          // Додати задачу
  .updateTask()       // Оновити задачу
  .removeTask()       // Видалити задачу

// Project Store
useProjectStore()
  .projects           // Список проектів
  .currentProject     // Поточний проект

// UI Store
useUIStore()
  .isLoading          // Стан завантаження
  .error              // Повідомлення про помилку
  .successMessage     // Повідомлення про успіх
```

## 🔐 Security

- ✅ TypeScript для типізації
- ✅ Validation з Zod
- ✅ CORS налаштування
- ✅ Environment variables для чутливих даних

## 📚 Документація

- [Material-UI Docs](https://mui.com/)
- [React Router Docs](https://reactrouter.com/)
- [Zustand Docs](https://zustand.js.org/)
- [Model Context Protocol](https://modelcontextprotocol.io/)
- [Groq API Docs](https://console.groq.com/docs)

## 🤝 Contributing

Контрибуції вітаються! Будь ласка:

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📝 Ліцензія

This project is licensed under the ISC License - see the LICENSE file for details.

## 👨‍💻 Author

Andriy Cikulaj

## 🆘 Support

Для питань та підтримки створіть Issue в репозиторії.

---

**Note**: Це демонстраційний проект. Для production використання, переконайтеся в правильності налаштування безпеки та масштабування.
