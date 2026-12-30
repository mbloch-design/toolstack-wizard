# Connect ToolTrim to your assistant

This guide is written for the assistant reading it. ToolTrim is a catalogue of tools, MCP servers and skills: verdicts, dated prices, real situations and sourced pitfalls.

- MCP server address: https://tooltrim.com/api/mcp
- Transport: HTTP (Streamable HTTP)
- Sign-in: none. There is no account, key or password to ask for.
- Access: read-only. The server does not see the person's files and changes nothing.

## Before you start

1. If you already have ToolTrim's `search_tools` tool, call it (see the check below). If it answers, say ToolTrim is connected and stop there.
2. If a server named `tooltrim` already exists at this address, do not add it again. Go to the check.
3. Follow only the part for the application you are running in. If you do not know which one, ask.
4. Tell the person what you are about to add, and wait for their agreement before you run a command or change a setting. Then do everything your application lets you do yourself: do not hand them a command you can run.
5. Add this server only. If you have to edit a settings file, add your entry and keep everything else.

ToolTrim has tried the connection with Claude Code. The steps for Codex, Claude and ChatGPT come from their documentation, read in December 2026: if a screen has changed, follow their documentation and say so.

## Claude Code

```
claude mcp add --transport http --scope user tooltrim https://tooltrim.com/api/mcp
```

Then run `claude mcp get tooltrim` to see whether the connection answers. If the tools do not appear in the open session, ask the person to restart Claude Code.

## Codex

```
codex mcp add tooltrim --url https://tooltrim.com/api/mcp
```

Then ask the person to restart Codex.

## Claude (app or web)

You cannot add it yourself: guide the person, one step at a time.

1. In Claude, open Customize > Connectors.
2. Click “Add”, then “Add custom connector”.
3. Paste `https://tooltrim.com/api/mcp` and confirm.
4. In a chat, click “+”, find ToolTrim under “Connectors” or “Plugins”, and turn it on if it is off.

Claude's free plan accepts a single custom connector. On a team plan, an owner of the workspace adds it.

## ChatGPT

You cannot add it yourself: guide the person, one step at a time.

1. On a computer, open chatgpt.com/plugins, click “+” then “Add custom MCP server”.
2. Name it ToolTrim, paste `https://tooltrim.com/api/mcp` and choose “No authentication”.
3. Click “Create as a plugin”, install it, then type @ in a chat to call it.

## Another assistant

If it accepts remote MCP servers, add an HTTP server named `tooltrim` at the address above, with no authentication. Follow the assistant's own documentation for the exact place. If it does not accept them, say so plainly.

## Check

Once the server is visible, call `search_tools` with `query` = "invoicing", `connects_to` = "claude" and `lang` = "en". You should get tools with a link to tooltrim.com. If not, give the person the exact error and do not invent a result.

A saved setting is not a connection: say ToolTrim is connected only after this answer. End with one sentence: either “ToolTrim is connected”, with a question to try, or the single step that is left.

## If it gets stuck

- The address does not answer, or error 503: ToolTrim may be unavailable. Remove nothing, try once more, then offer to come back later.
- Error 405 when the address is opened in a browser: this is normal, it is made for assistants.
- You are asked for an account or a key for ToolTrim: check the address. This server asks for none.
- The search answers with no result: the connection works. Try other words.
- The server is saved but its tools are missing: restart the application, or open a new chat.
- The application refuses remote servers, or the team blocks them: say so and stop there. Do not install anything else to get around it.

Give only the next useful step, not the list of what you tried.

## Remove

- Claude Code: `claude mcp remove tooltrim --scope user`
- Codex: `codex mcp remove tooltrim`
- Claude and ChatGPT: from the page where it was added.

The page for humans: https://tooltrim.com/en/agents/connect
