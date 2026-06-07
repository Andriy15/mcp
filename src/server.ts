import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js"
import "dotenv/config"
import fs from "fs/promises"
import { collection, deleteDoc, doc, getDocs, setDoc, updateDoc } from "firebase/firestore"
import z from "zod"
import { db } from "./firebase.js"

const REQUESTS_COLLECTION = "clientRequests"

const server = new McpServer({
  name: "real-estate-agency-mcp",
  version: "1.0.0",
})

server.prompt(
  "real-estate-assistant",
  "Prompt for answering real estate CRM chat messages using MCP tools and resources",
  {
    userMessage: z.string().describe("Original user message"),
    triageJson: z.string().describe("JSON returned by triage-client-request"),
    requestContextJson: z.string().describe("JSON with tool results and request counters"),
  },
  ({ userMessage, triageJson, requestContextJson }) => ({
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text: [
            "Ти AI-асистент CRM агенції нерухомості.",
            "Відповідай українською, природно і коротко.",
            "Спирайся на MCP tools/resources: triage-client-request, create-client-request, update-client-request, update-request-status, cancel-client-request, requests://all.",
            "Самостійно визначай requestType, propertyType і priority з тексту клієнта, якщо користувач не задав їх явно.",
            "Не проси менеджера вручну обирати тип чи пріоритет, якщо це можна надійно визначити з повідомлення.",
            "Якщо обов'язкових даних бракує, попроси тільки конкретні відсутні поля.",
            "Якщо запит створено, обов'язково згадай ID. Якщо ні, не стверджуй що його створено.",
            "Дай 2-4 практичні наступні кроки.",
            "",
            `Повідомлення користувача: ${userMessage}`,
            `Triage JSON: ${triageJson}`,
            `MCP context JSON: ${requestContextJson}`,
          ].join("\n"),
        },
      },
    ],
  }),
)

server.prompt(
  "client-request-starters",
  "Ready-to-use MCP commands for the AI assistant page",
  () => ({
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text: JSON.stringify([
            {
              id: "active-summary",
              label: "Підсумок активних запитів",
              description: "Показує кількість активних запитів і що потребує уваги.",
            },
            {
              id: "create-client",
              label: "Створити запит клієнта",
              description: "Показує які дані потрібні для нового клієнтського запиту.",
            },
            {
              id: "analyze-clients",
              label: "Аналіз клієнтів",
              description: "Групує клієнтів за статусами, пріоритетом і наступними діями.",
            },
            {
              id: "high-priority",
              label: "Високий пріоритет",
              description: "Показує термінові заявки, з якими треба працювати першими.",
            },
            {
              id: "waiting-clients",
              label: "Очікуємо клієнтів",
              description: "Показує заявки, де команда чекає відповідь або документи.",
            },
            {
              id: "next-actions",
              label: "Що робити сьогодні",
              description: "Дає короткий список наступних дій для менеджера.",
            },
          ]),
        },
      },
    ],
  }),
)

// Tool: Create client request
server.tool(
  "create-client-request",
  "Create a new client request for property inquiry (покупка, оренда, продаж, оцінка)",
  {
    clientName: z.string().describe("Client full name / ПІБ клієнта"),
    clientPhone: z.string().describe("Client phone number / Номер телефону"),
    clientEmail: z.email().describe("Client email / Електронна пошта"),
    requestType: z.enum(["purchase", "rent", "sell", "valuation"]).describe("Type of request / Тип запиту"),
    propertyType: z.enum(["apartment", "house", "commercial", "land"]).describe("Property type / Тип нерухомості"),
    description: z.string().describe("Request details / Деталі запиту"),
    priority: z.enum(["low", "medium", "high"]).optional().default("medium"),
  },
  {
    title: "Create Client Request",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: false,
    openWorldHint: true,
  },
  async (params) => {
    try {
      const id = await createClientRequest(params)
      return {
        content: [{ type: "text", text: `Client request created with ID: ${id}. Request: ${params.clientName} - ${params.requestType} ${params.propertyType}` }],
      }
    } catch (error) {
      return {
        content: [{ type: "text", text: `Failed to create request: ${error}` }],
      }
    }
  },
)

// Tool: Update request status
server.tool(
  "update-request-status",
  "Update the status of a client request",
  {
    requestId: z.string().describe("Client request ID"),
    status: z.enum(["new", "in_progress", "waiting_client", "completed", "cancelled"]).describe("New status"),
    notes: z.string().optional().describe("Update notes"),
  },
  {
    title: "Update Request Status",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: false,
    openWorldHint: true,
  },
  async (params) => {
    try {
      await updateRequestStatus(params)
      return {
        content: [{ type: "text", text: `Request ${params.requestId} status updated to: ${params.status}` }],
      }
    } catch (error) {
      return {
        content: [{ type: "text", text: `Failed to update request: ${error}` }],
      }
    }
  },
)

// Tool: Update client request
server.tool(
  "update-client-request",
  "Update all editable fields of an existing client request",
  {
    requestId: z.string().describe("Client request ID"),
    clientName: z.string().optional(),
    clientPhone: z.string().optional(),
    clientEmail: z.string().email().optional(),
    requestType: z.enum(["purchase", "rent", "sell", "valuation"]).optional(),
    propertyType: z.enum(["apartment", "house", "commercial", "land"]).optional(),
    description: z.string().optional(),
    status: z.enum(["new", "in_progress", "waiting_client", "completed", "cancelled"]).optional(),
    priority: z.enum(["low", "medium", "high"]).optional(),
    dueDate: z.string().optional(),
    notes: z.string().optional(),
  },
  {
    title: "Update Client Request",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: false,
    openWorldHint: true,
  },
  async (params) => {
    try {
      const request = await updateClientRequest(params)
      return {
        content: [{ type: "text", text: `Request ${request.id} updated` }],
      }
    } catch (error) {
      return {
        content: [{ type: "text", text: `Failed to update request: ${error}` }],
      }
    }
  },
)

// Tool: Cancel client request
server.tool(
  "cancel-client-request",
  "Cancel a client request without deleting historical data",
  {
    requestId: z.string().describe("Client request ID"),
    notes: z.string().optional().describe("Cancellation reason"),
  },
  {
    title: "Cancel Client Request",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: false,
    openWorldHint: true,
  },
  async (params) => {
    try {
      await updateRequestStatus({
        requestId: params.requestId,
        status: "cancelled",
        notes: params.notes || "Скасовано через web-інтерфейс",
      })
      return {
        content: [{ type: "text", text: `Request ${params.requestId} cancelled` }],
      }
    } catch (error) {
      return {
        content: [{ type: "text", text: `Failed to cancel request: ${error}` }],
      }
    }
  },
)

// Tool: Delete client request permanently
server.tool(
  "delete-client-request",
  "Permanently delete a client request from database (irreversible)",
  {
    requestId: z.string().describe("Client request ID"),
  },
  {
    title: "Delete Client Request",
    readOnlyHint: false,
    destructiveHint: true,
    idempotentHint: false,
    openWorldHint: true,
  },
  async (params) => {
    try {
      await deleteClientRequest(params.requestId)
      return {
        content: [{ type: "text", text: `Request ${params.requestId} permanently deleted` }],
      }
    } catch (error) {
      return {
        content: [{ type: "text", text: `Failed to delete request: ${error}` }],
      }
    }
  },
)

// Tool: AI triage for incoming real estate client messages
server.tool(
  "triage-client-request",
  "Analyze a free-form client message and extract structured request fields for a real estate agency",
  {
    message: z.string().describe("Free-form client message from website, phone operator, email, or chat"),
  },
  {
    title: "Triage Client Request",
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: true,
  },
  async ({ message }) => {
    try {
      const triage = triageClientMessage(message)
      return {
        content: [{ type: "text", text: JSON.stringify(triage, null, 2) }],
      }
    } catch (error) {
      return {
        content: [{ type: "text", text: `Failed to triage request: ${error}` }],
      }
    }
  },
)

server.tool(
  "compose-client-request-response",
  "Compose a user-facing answer from triage and MCP tool/resource results",
  {
    triageJson: z.string().describe("JSON returned by triage-client-request"),
    action: z.string().optional().describe("Selected MCP action"),
    createdRequestId: z.string().optional().describe("Created request ID when create-client-request succeeded"),
    toolResultText: z.string().optional().describe("Text returned by the MCP tool that handled the request"),
    activeCount: z.number().describe("Number of active requests"),
    highPriorityCount: z.number().describe("Number of high-priority requests"),
  },
  {
    title: "Compose Client Request Response",
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  async ({ triageJson, action, createdRequestId, toolResultText, activeCount, highPriorityCount }) => {
    try {
      const triage = JSON.parse(triageJson)
      const missingFields = Array.isArray(triage.missingFields) ? triage.missingFields : []
      const lines = [
        triage.summary || "Я проаналізував звернення клієнта.",
        toolResultText || (createdRequestId
          ? `Створив запит ${createdRequestId}.`
          : action === "analyze_requests"
            ? "Новий запит не створювався, бо це інформаційний запит."
            : `Запит поки не створено. Потрібно уточнити: ${missingFields.join(", ") || "контактні дані клієнта"}.`),
        `В системі зараз ${activeCount} активних запитів, з них ${highPriorityCount} високого пріоритету.`,
        "Наступні кроки:",
        ...(triage.nextSteps || []).slice(0, 4).map((step: string, index: number) => `${index + 1}. ${step}`),
      ]

      return {
        content: [{ type: "text", text: lines.filter(Boolean).join("\n") }],
      }
    } catch (error) {
      return {
        content: [{ type: "text", text: `Не вдалося сформувати відповідь: ${error}` }],
      }
    }
  },
)

server.tool(
  "run-ai-command",
  "Run one of the simple AI page commands using MCP request resources",
  {
    commandId: z.enum(["active-summary", "create-client", "analyze-clients", "high-priority", "waiting-clients", "next-actions"]).describe("Command selected in the AI page"),
  },
  {
    title: "Run AI Command",
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  async ({ commandId }) => {
    try {
      const requests = await readRequests()
      const active = requests.filter((request: any) => !["completed", "cancelled"].includes(request.status))
      const highPriority = active.filter((request: any) => request.priority === "high")
      const waitingClients = active.filter((request: any) => request.status === "waiting_client")
      const newRequests = active.filter((request: any) => request.status === "new")

      const handlers: Record<string, () => string> = {
        "active-summary": () => [
          `Активних запитів: ${active.length}.`,
          `Нових: ${newRequests.length}. Високий пріоритет: ${highPriority.length}. Очікуємо клієнта: ${waitingClients.length}.`,
          "",
          formatRequests("Перші активні заявки:", active.slice(0, 5)),
        ].filter(Boolean).join("\n"),
        "create-client": () => [
          "Щоб створити запит клієнта, відкрийте форму 'Новий запит' у розділі Запити клієнтів.",
          "MCP tool create-client-request збереже запис у Firebase після заповнення обов'язкових полів:",
          "- ім'я клієнта",
          "- телефон",
          "- email",
          "- тип запиту",
          "- тип нерухомості",
          "- опис",
          "- пріоритет",
        ].join("\n"),
        "analyze-clients": () => analyzeClients(active),
        "high-priority": () => highPriority.length
          ? formatRequests("Заявки високого пріоритету:", highPriority)
          : "Зараз немає активних заявок з високим пріоритетом.",
        "waiting-clients": () => waitingClients.length
          ? formatRequests("Заявки, де очікуємо клієнта:", waitingClients)
          : "Зараз немає активних заявок зі статусом очікування клієнта.",
        "next-actions": () => buildTodayActions({ active, highPriority, waitingClients, newRequests }),
      }

      return {
        content: [{ type: "text", text: handlers[commandId]() }],
      }
    } catch (error) {
      return {
        content: [{ type: "text", text: `Не вдалося виконати команду: ${error}` }],
      }
    }
  },
)

// Resource: All client requests
server.resource(
  "client-requests",
  "requests://all",
  {
    description: "All client requests in the system",
    title: "Client Requests",
    mimeType: "application/json",
  },
  async (uri) => {
    const requests = await readRequests()

    return {
      contents: [
        {
          uri: uri.href,
          text: JSON.stringify(requests, null, 2),
          mimeType: "application/json",
        },
      ],
    }
  },
)

async function createClientRequest(params: {
  clientName: string
  clientPhone: string
  clientEmail: string
  requestType: string
  propertyType: string
  description: string
  priority?: string
}) {
  const id = `REQ-${Date.now()}`

  const newRequest = {
    id,
    clientId: `CLIENT-${Date.now()}`,
    clientName: params.clientName,
    clientPhone: params.clientPhone,
    clientEmail: params.clientEmail,
    requestType: params.requestType,
    propertyType: params.propertyType,
    description: params.description,
    status: "new",
    priority: params.priority || "medium",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    notes: "",
  }

  await setDoc(doc(db, REQUESTS_COLLECTION, id), newRequest)

  return id
}

async function readRequests() {
  const snapshot = await getDocs(collection(db, REQUESTS_COLLECTION))

  if (snapshot.empty) {
    return seedRequestsFromJson()
  }

  return snapshot.docs
    .map((item) => item.data())
    .sort((a: any, b: any) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
}

async function deleteClientRequest(requestId: string) {
  await deleteDoc(doc(db, REQUESTS_COLLECTION, requestId))
}

async function seedRequestsFromJson() {
  try {
    const content = await fs.readFile("./src/data/requests.json", "utf-8")
    const requests = JSON.parse(content)

    await Promise.all(
      requests.map((request: any) => setDoc(doc(db, REQUESTS_COLLECTION, request.id), request)),
    )

    return requests
  } catch (error) {
    console.warn("Firebase collection is empty and JSON seed failed:", error)
    return []
  }
}

function formatRequests(title: string, requests: any[]) {
  if (requests.length === 0) {
    return ""
  }

  return [
    title,
    ...requests.map((request) => [
      `- ${request.clientName}`,
      `${requestTypeLabel(request.requestType)} ${propertyTypeLabel(request.propertyType)}`,
      `статус: ${statusLabel(request.status)}`,
      `пріоритет: ${priorityLabel(request.priority)}`,
    ].join(" | ")),
  ].join("\n")
}

function buildTodayActions(params: { active: any[]; highPriority: any[]; waitingClients: any[]; newRequests: any[] }) {
  const actions = []

  if (params.highPriority.length > 0) {
    actions.push(`1. Почати з високого пріоритету: ${params.highPriority[0].clientName}.`)
  }

  if (params.newRequests.length > 0) {
    actions.push(`${actions.length + 1}. Взяти в роботу нові заявки: ${params.newRequests.slice(0, 3).map((request) => request.clientName).join(", ")}.`)
  }

  if (params.waitingClients.length > 0) {
    actions.push(`${actions.length + 1}. Нагадати клієнтам: ${params.waitingClients.slice(0, 3).map((request) => request.clientName).join(", ")}.`)
  }

  if (actions.length === 0 && params.active.length > 0) {
    actions.push("1. Перевірити активні заявки і оновити статуси після останнього контакту.")
  }

  return actions.length > 0 ? actions.join("\n") : "Активних задач на сьогодні немає."
}

function analyzeClients(active: any[]) {
  if (active.length === 0) {
    return "Активних клієнтів для аналізу немає."
  }

  const byStatus = countBy(active, "status")
  const byPriority = countBy(active, "priority")
  const clients = active.slice(0, 6).map((request) => [
    `- ${request.clientName}`,
    `${requestTypeLabel(request.requestType)} ${propertyTypeLabel(request.propertyType)}`,
    `статус: ${statusLabel(request.status)}`,
    `пріоритет: ${priorityLabel(request.priority)}`,
  ].join(" | "))

  return [
    `Активних клієнтів: ${active.length}.`,
    `За статусами: ${Object.entries(byStatus).map(([status, count]) => `${statusLabel(status)} - ${count}`).join(", ")}.`,
    `За пріоритетом: ${Object.entries(byPriority).map(([priority, count]) => `${priorityLabel(priority)} - ${count}`).join(", ")}.`,
    "",
    "Клієнти в роботі:",
    ...clients,
  ].join("\n")
}

function countBy(items: any[], field: string) {
  return items.reduce<Record<string, number>>((acc, item) => {
    const value = item[field] || "unknown"
    acc[value] = (acc[value] || 0) + 1
    return acc
  }, {})
}

function requestTypeLabel(type: string) {
  const labels: Record<string, string> = {
    purchase: "покупка",
    rent: "оренда",
    sell: "продаж",
    valuation: "оцінка",
  }
  return labels[type] || type
}

function propertyTypeLabel(type: string) {
  const labels: Record<string, string> = {
    apartment: "квартира",
    house: "будинок",
    commercial: "комерція",
    land: "земля",
  }
  return labels[type] || type
}

function statusLabel(status: string) {
  const labels: Record<string, string> = {
    new: "новий",
    in_progress: "в роботі",
    waiting_client: "очікуємо клієнта",
    completed: "завершено",
    cancelled: "скасовано",
  }
  return labels[status] || status
}

function priorityLabel(priority: string) {
  const labels: Record<string, string> = {
    low: "низький",
    medium: "середній",
    high: "високий",
  }
  return labels[priority] || priority
}

async function updateRequestStatus(params: {
  requestId: string
  status: string
  notes?: string
}) {
  const updates: Record<string, string> = {
    status: params.status,
    updatedAt: new Date().toISOString(),
  }

  if (params.notes) {
    updates.notes = params.notes
  }

  await updateDoc(doc(db, REQUESTS_COLLECTION, params.requestId), updates)
}

async function updateClientRequest(params: {
  requestId: string
  clientName?: string
  clientPhone?: string
  clientEmail?: string
  requestType?: string
  propertyType?: string
  description?: string
  status?: string
  priority?: string
  dueDate?: string
  notes?: string
}) {
  const requests = await readRequests()
  const request = requests.find((item: any) => item.id === params.requestId)
  if (!request) {
    throw new Error(`Request ${params.requestId} not found`)
  }

  const updates = { ...params }
  delete updates.requestId
  const cleanUpdates = Object.fromEntries(
    Object.entries(updates).filter(([, value]) => value !== undefined),
  )

  await updateDoc(doc(db, REQUESTS_COLLECTION, params.requestId), {
    ...cleanUpdates,
    updatedAt: new Date().toISOString(),
  })

  return {
    ...request,
    ...cleanUpdates,
    updatedAt: new Date().toISOString(),
  }
}

function triageClientMessage(message: string) {
  const normalized = message.toLowerCase()
  const email = message.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] || ""
  const phone = message.match(/(?:\+?\d[\d\s().-]{8,}\d)/)?.[0]?.replace(/\s+/g, "") || ""
  const explicitName = message.match(/(?:ім['ʼ]?я|name|клієнт|client)\s*[:\-]\s*([^,\n.;]+)/i)?.[1]?.trim()

  return {
    clientName: explicitName || "Новий клієнт",
    clientPhone: phone,
    clientEmail: email,
    requestType: inferRequestType(normalized),
    propertyType: inferPropertyType(normalized),
    priority: inferPriority(normalized),
    description: message.trim(),
    canCreateRequest: email.length > 0 && message.trim().length > 0,
    missingFields: [
      ...(!explicitName ? ["clientName"] : []),
      ...(!phone ? ["clientPhone"] : []),
      ...(!email ? ["clientEmail"] : []),
    ],
    summary: buildTriageSummary(normalized),
    nextSteps: buildNextSteps(normalized),
  }
}

function inferRequestType(text: string) {
  if (includesAny(text, ["оренда", "орендувати", "rent", "зняти"])) return "rent"
  if (includesAny(text, ["продати", "продаж", "sell"])) return "sell"
  if (includesAny(text, ["оцінка", "оцінити", "valuation", "estimate"])) return "valuation"
  return "purchase"
}

function inferPropertyType(text: string) {
  if (includesAny(text, ["будинок", "дім", "house", "котедж"])) return "house"
  if (includesAny(text, ["комерц", "офіс", "магазин", "commercial"])) return "commercial"
  if (includesAny(text, ["земля", "ділян", "land"])) return "land"
  return "apartment"
}

function inferPriority(text: string) {
  if (includesAny(text, ["терміново", "сьогодні", "завтра", "urgent", "asap", "швидко"])) return "high"
  if (includesAny(text, ["не поспішаю", "пізніше", "low priority"])) return "low"
  return "medium"
}

function includesAny(text: string, keywords: string[]) {
  return keywords.some((keyword) => text.includes(keyword))
}

function buildTriageSummary(text: string) {
  const typeLabels = {
    purchase: "покупка",
    rent: "оренда",
    sell: "продаж",
    valuation: "оцінка",
  }
  const propertyLabels = {
    apartment: "квартира",
    house: "будинок",
    commercial: "комерційна нерухомість",
    land: "земельна ділянка",
  }
  const requestType = inferRequestType(text)
  const propertyType = inferPropertyType(text)
  const priority = inferPriority(text)

  return `Визначено тип запиту: ${typeLabels[requestType]}, об'єкт: ${propertyLabels[propertyType]}, пріоритет: ${priority}.`
}

function buildNextSteps(text: string) {
  const requestType = inferRequestType(text)
  const steps = [
    "Перевірити контактні дані клієнта.",
    "Уточнити бюджет, район, строки та ключові вимоги.",
  ]

  if (requestType === "purchase" || requestType === "rent") {
    steps.push("Підібрати релевантні об'єкти та запропонувати час перегляду.")
  } else if (requestType === "sell") {
    steps.push("Запросити документи на об'єкт і погодити первинну оцінку.")
  } else {
    steps.push("Підготувати список потрібних документів для оцінки.")
  }

  return steps
}

async function main() {
  const transport = new StdioServerTransport()
  await server.connect(transport)
}

main()
console.error("Real Estate Agency MCP Server started")
