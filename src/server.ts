import {
  McpServer,
  ResourceTemplate,
} from "@modelcontextprotocol/sdk/server/mcp.js"
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js"
import fs from "fs/promises"
import z from "zod"

const server = new McpServer({
  name: "mcp-server",
  version: "1.0.0",
})

server.tool(
  "create-todo",
  "Create a TODO file with the given tasks",
  {
    task: z.string(),
    details: z.string(),
  },
  {
    title: "Create TODO",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: false,
    openWorldHint: true,
  },
  async (params) => {
    try {
      const id = await createTodo(params)
      return {
        content: [{ type: "text", text: `Todo created with ID: ${id}` }],
      }
    } catch {
      return {
        content: [{ type: "text", text: "Failed to create Todo." }],
      }
    }
  },
)

server.resource(
  "todos",
  "todos://all",
  {
    description: "All todos in the database",
    title: "Todos",
    mimeType: "application/json",
  },
  async (uri) => {
    const todos = await import("./data/todos.json", {
      with: { type: "json" },
    }).then((mod) => mod.default)

    return {
      contents: [
        {
          uri: uri.href,
          text: JSON.stringify(todos, null, 2),
          mimeType: "application/json",
        },
      ],
    }
  },
)

server.resource(
  "todo-details",
  new ResourceTemplate("todos://{todoId}/info", { list: undefined }),
  {
    description: "Get a todo's details by ID",
    title: "Todo",
    mimeType: "application/json",
  },
  async (uri, { todoId }) => {
    const todos = await import("./data/todos.json", {
      with: { type: "json" },
    }).then((mod) => mod.default)

    const todo = todos.find((t) => t.id === parseInt(todoId as string))

    if (todo == null) {
      return {
        contents: [
          {
            uri: uri.href,
            text: JSON.stringify({ error: "Todo not found" }, null, 2),
            mimeType: "application/json",
          },
        ],
      }
    }

    return {
      contents: [
        {
          uri: uri.href,
          text: JSON.stringify(todo, null, 2),
          mimeType: "application/json",
        },
      ],
    }
  },
)

server.prompt("generate-todo", "Generates a todo based on a given task", {
    task: z.string()
}, ({ task }) => {
    return {
        messages: [{
            role: "user",
            content: {
                type: "text",
                text: `Generate a todo for the task "${task}". Include details in string type and set completed to false.`
            }
        }]
    }
}
)

async function createTodo(todo: { task: string, details: string }) {
  const todos = await import("./data/todos.json", {
    with: { type: "json" },
  }).then((mod) => mod.default)

  const id = todos.length + 1

  const newTodo = {
    id,
    task: todo.task,
    details: todo.details,
    completed: false,
  }

  todos.push(newTodo)

  await fs.writeFile("./src/data/todos.json", JSON.stringify(todos, null, 2))

  return id
}

async function main() {
  const transport = new StdioServerTransport()
  await server.connect(transport)
}

main()
console.error("MCP Project Explorer started")
