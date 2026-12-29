# Connect ToolTrim and My stack to your assistant

This guide is written for the assistant reading it. It connects the ToolTrim catalogue and the stack the person saved in their account: their tools, the costs they entered, how much they use them.

- MCP server address: https://tooltrim.com/api/mcp/stack
- Transport: HTTP (Streamable HTTP)
- Sign-in: OAuth, in the person's browser, with their free ToolTrim account.
- Access: read-only. You cannot change the stack, the account or the reviews. The day rate is not shared.

If this address answers “not open yet”, the option is not open. Say so, and offer the catalogue without an account: https://tooltrim.com/en/agents/connect.md

## Before you start

1. If you already have the `read_my_stack` tool, call it. If it answers, say My stack is connected and stop there.
2. If a `tooltrim` server already exists, keep it: it works without an account. This one goes next to it, under the name `tooltrim-stack`.
3. Follow only the part for the application you are running in. If you do not know which one, ask.
4. Tell the person what you are about to add, and wait for their agreement before you run a command or change a setting. Then do everything your application lets you do yourself: do not hand them a command you can run.
5. If you have to edit a settings file, add your entry and keep everything else.
6. Never ask for a password, a code or a token, and never write one anywhere. The person signs in themselves, and they are the one who clicks “Allow reading”.

The steps come from each application's documentation, read in December 2026. If a screen has changed, follow that documentation and say so.

## Claude Code

```
claude mcp add --transport http --scope user tooltrim-stack https://tooltrim.com/api/mcp/stack
claude mcp login tooltrim-stack
```

The second command opens the browser. Then run `claude mcp get tooltrim-stack` to see whether the connection answers. If the tools do not appear in the open session, ask the person to restart Claude Code.

## Codex

```
codex mcp add tooltrim-stack --url https://tooltrim.com/api/mcp/stack
codex mcp login tooltrim-stack
```

The second command opens the browser. Then ask the person to restart Codex.

## Claude (app or web)

You cannot add it yourself: guide the person, one step at a time.

1. In Claude, open Customize > Connectors.
2. Click “Add”, then “Add custom connector”.
3. Paste `https://tooltrim.com/api/mcp/stack`, confirm, then click “Connect” and agree on the ToolTrim page.
4. In a chat, click “+”, find ToolTrim under “Connectors” or “Plugins”, and turn it on if it is off.

Claude's free plan accepts a single custom connector: this address also gives the catalogue, so it can replace the other one.

## ChatGPT

You cannot add it yourself: guide the person, one step at a time.

1. On a computer, open chatgpt.com/plugins, click “+” then “Add custom MCP server”.
2. Name it ToolTrim My stack, paste `https://tooltrim.com/api/mcp/stack` and choose “OAuth”.
3. Click “Create as a plugin”, install it, then agree on the ToolTrim page.

## Check

Call `read_my_stack` with `lang` = “en”. You should receive the person's tools, or a message saying their stack is empty. A catalogue search does not prove access to My stack. Otherwise give the exact error, and never make up a result.

End with one sentence: either “My stack is connected”, with a question to try (“Where can I save money?”), or the single step that is left.

## If it gets stuck

- The address does not answer, or error 503: ToolTrim may be unavailable. Remove nothing, try once more, then offer to come back later.
- Error 405 when the address is opened in a browser: this is normal, it is made for assistants.
- Error 401: the person has to sign in, or access was removed. Start one browser sign-in again, then wait for their agreement.
- Error 404: the option is not open yet. Offer the catalogue without an account.
- The search answers with no result: the connection works. Try other words.
- The server is saved but its tools are missing: restart the application, or open a new chat.
- The application refuses remote servers, or the team blocks them: say so and stop there. Do not install anything else to get around it.

Give only the next useful step, not the list of what you tried.

## Remove

- The safest way: in ToolTrim, Account settings > Sign-in and security > Connected assistants. Access stops at once.
- Claude Code: `claude mcp remove tooltrim-stack --scope user`
- Codex: `codex mcp remove tooltrim-stack`
