import {
  McpServer,
  ResourceTemplate,
} from "@modelcontextprotocol/sdk/server/mcp.js"
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js"
import fs from "fs/promises"
import z from "zod"

const server = new McpServer({
  name: "real-estate-agency-mcp",
  version: "1.0.0",
})

// Tool: Create client request
server.tool(
  "create-client-request",
  "Create a new client request for property inquiry (покупка, оренда, продаж, оцінка)",
  {
    clientName: z.string().describe("Client full name / ПІБ клієнта"),
    clientPhone: z.string().describe("Client phone number / Номер телефону"),
    clientEmail: z.string().email().describe("Client email / Електронна пошта"),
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

// Tool: Match properties to client request
server.tool(
  "match-properties",
  "Find suitable properties based on client request criteria",
  {
    requestId: z.string().describe("Client request ID"),
    propertyType: z.enum(["apartment", "house", "commercial", "land"]).describe("Property type filter"),
    maxPrice: z.number().optional().describe("Maximum price filter"),
    city: z.string().optional().describe("City filter"),
  },
  {
    title: "Match Properties",
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: true,
  },
  async (params) => {
    try {
      const matches = await matchProperties(params)
      return {
        content: [{ type: "text", text: `Found ${matches.length} matching properties for request ${params.requestId}` }],
      }
    } catch (error) {
      return {
        content: [{ type: "text", text: `Failed to match properties: ${error}` }],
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
    const requests = await import("./data/requests.json", {
      with: { type: "json" },
    }).then((mod) => mod.default)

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

// Resource: Request details by ID
server.resource(
  "request-details",
  new ResourceTemplate("requests://{requestId}/info", { list: undefined }),
  {
    description: "Get a client request's details by ID",
    title: "Client Request",
    mimeType: "application/json",
  },
  async (uri, { requestId }) => {
    const requests = await import("./data/requests.json", {
      with: { type: "json" },
    }).then((mod) => mod.default)

    const request = requests.find((r) => r.id === requestId)

    if (request == null) {
      return {
        contents: [
          {
            uri: uri.href,
            text: JSON.stringify({ error: "Request not found" }, null, 2),
            mimeType: "application/json",
          },
        ],
      }
    }

    return {
      contents: [
        {
          uri: uri.href,
          text: JSON.stringify(request, null, 2),
          mimeType: "application/json",
        },
      ],
    }
  },
)

// Prompt: Analyze client request and suggest next steps
server.prompt("analyze-client-request", "Analyzes a client request and suggests appropriate properties and next actions", {
    requestSummary: z.string().describe("Summary of the client request")
}, ({ requestSummary }) => {
    return {
        messages: [{
            role: "user",
            content: {
                type: "text",
                text: `Analyze this real estate client request and suggest the best next steps and property types to recommend:\n\n${requestSummary}\n\nProvide: 1) Property recommendations, 2) Suggested follow-up actions, 3) Estimated timeline`
            }
        }]
    }
}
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
  const requests = await import("./data/requests.json", {
    with: { type: "json" },
  }).then((mod) => mod.default)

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

  requests.push(newRequest)

  await fs.writeFile("./src/data/requests.json", JSON.stringify(requests, null, 2))

  return id
}

async function matchProperties(params: {
  requestId: string
  propertyType: string
  maxPrice?: number
  city?: string
}) {
  // In a real system, this would query a property database
  // For now, return mock matched properties
  return [
    {
      id: "PROP-1",
      address: "вул. Мазепи 15",
      city: params.city || "Київ",
      price: params.maxPrice || 500000,
      type: params.propertyType,
      availability: "available",
    },
    {
      id: "PROP-2",
      address: "вул. Хрещатик 25",
      city: params.city || "Київ",
      price: (params.maxPrice || 500000) * 0.8,
      type: params.propertyType,
      availability: "available",
    },
  ]
}

async function updateRequestStatus(params: {
  requestId: string
  status: string
  notes?: string
}) {
  const requests = await import("./data/requests.json", {
    with: { type: "json" },
  }).then((mod) => mod.default)

  const request = requests.find((r) => r.id === params.requestId)
  if (request) {
    request.status = params.status
    request.updatedAt = new Date().toISOString()
    if (params.notes) {
      request.notes = params.notes
    }
  }

  await fs.writeFile("./src/data/requests.json", JSON.stringify(requests, null, 2))
}

async function main() {
  const transport = new StdioServerTransport()
  await server.connect(transport)
}

main()
console.error("Real Estate Agency MCP Server started")
