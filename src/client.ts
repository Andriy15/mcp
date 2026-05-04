import "dotenv/config"
import { Client } from "@modelcontextprotocol/sdk/client"
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js"
import { select, input, confirm } from "@inquirer/prompts"
import { Prompt, PromptMessage, Tool } from "@modelcontextprotocol/sdk/types.js"
import { Groq } from "groq-sdk"

const mcp = new Client(
  {
    name: "real-estate-agency-client",
    version: "1.0.0",
  },
  {
    capabilities: { sampling: {} },
  },
)

const transport = new StdioClientTransport({
  command: "node",
  args: ["dist/server.js"],
  stderr: "ignore",
})

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
})

async function main() {
  await mcp.connect(transport)

  const [{ tools }, { resources }, { prompts }, { resourceTemplates }] =
    await Promise.all([
      mcp.listTools(),
      mcp.listResources(),
      mcp.listPrompts(),
      mcp.listResourceTemplates(),
    ])

  console.log("You are connected to an MCP server")

  while (true) {
    const option = await select({
      message: "What would you like to do?",
      choices: [
        "List Tools",
        "List Resources",
        "List Prompts",
      ],
    })
    switch (option) {
      case "List Tools":
        const toolName = await select({
          message: "Which tool would you like to use?",
          choices: tools.map((tool) => ({
            name: tool.annotations?.title || tool.name,
            value: tool.name,
            description: tool.description,
          })),
        })
        const tool = tools.find((t) => t.name === toolName)
        if (tool == null) {
          console.error("Tool not found")
        } else {
          await handleTool(tool)
        }
        break
      case "List Resources":
        const resourceUri = await select({
          message: "Select a resource to view:",
          choices: [
            ...resources.map((resource) => ({
              name: resource.name,
              value: resource.uri,
              description: resource.description,
            })),
            ...resourceTemplates.map((template) => ({
              template: template.name,
              value: template.uriTemplate,
              description: template.description,
            })),
          ],
        })
        const uri =
          resources.find((r) => r.uri === resourceUri)?.uri ??
          resourceTemplates.find((r) => r.uriTemplate === resourceUri)
            ?.uriTemplate
        if (uri == null) {
          console.error("Resource not found")
        } else {
          await handleResource(uri)
        }
        break
      case "List Prompts":
        const promptName = await select({
          message: "Which prompt would you like to use?",
          choices: prompts.map((prompt) => ({
            name: prompt.name,
            value: prompt.name,
            description: prompt.description,
          })),
        })
        const prompt = prompts.find((p) => p.name === promptName)
        if (prompt == null) {
          console.error("Prompt not found")
        } else {
          await handlePrompt(prompt)
        }
        break
    }
  }
}

async function handleTool(tool: Tool) {
  const args: Record<string, string> = {}
  for (const [key, value] of Object.entries(
    tool.inputSchema.properties ?? {},
  )) {
    args[key] = await input({
      message: `Enter value for ${key} (${(value as { type: string }).type}):`,
    })
  }

  const res = await mcp.callTool({
    name: tool.name,
    arguments: args,
  })

  console.log((res.content as [{ text: string }])[0].text)
}

async function handleResource(uri: string) {
  let finalUri = uri
  const paramMatches = uri.match(/{([^}]+)}/g)

  if (paramMatches != null) {
    for (const paramMatch of paramMatches) {
      const paramName = paramMatch.slice(1, -1)
      const paramValue = await input({
        message: `Enter value for ${paramName}:`,
      })
      finalUri = finalUri.replace(paramMatch, paramValue)
    }
  }

  const res = await mcp.readResource({
    uri: finalUri,
  })

  const content = res.contents[0]

  if ("text" in content) {
    console.log(JSON.stringify(JSON.parse(content.text), null, 2))
  } else if ("blob" in content) {
    console.log("Received blob:", content.blob)
  }
}

async function handlePrompt(prompt: Prompt) {
  const args: Record<string, string> = {}
  for (const arg of prompt.arguments ?? []) {
    args[arg.name] = await input({
      message: `Enter value for ${arg.name}:`,
    })
  }

  const res = await mcp.getPrompt({
    name: prompt.name,
    arguments: args,
  })

  for (const message of res.messages) {
    console.log(await handleServerMessagePrompt(message))
  }
}

async function handleServerMessagePrompt(message: PromptMessage) {
  if (message.content.type !== "text") return

  console.log("Message from server:", message.content.text)

  const run = await confirm({
    message: "Would you like to run this tool?",
    default: true,
  })
  if (!run) return

  const completion = await groq.chat.completions.create({
    messages: [
      {
        role: "user",
        content: message.content.text,
      },
    ],
    model: "llama-3.3-70b-versatile", 
    max_tokens: 1024
  })

  return completion.choices[0]?.message?.content || ""
}

main()
