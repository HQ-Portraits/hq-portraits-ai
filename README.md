# HQ Portraits Self-Portrait Creative Director

Your personal self-portrait creative director for [HQ Portraits](https://hqportraits.com), a self-portrait studio in Charlotte, NC. Already use ChatGPT, Claude, Gemini, Grok, Perplexity or Mistral? Add the creative director, and it plans your outfits, backdrop colors, poses and the whole session with you, then gives you the booking link.

You always book and pay on hqportraits.com. Your chat, your photos and your calendar stay in your AI app.

Version 1.0.202612181301, studio facts as of 2026-12-18.

## Pick the easiest way for your app

| Your app | Easiest | Also works |
| --- | --- | --- |
| Any chat, free plans too | [Copy the creative director prompt](https://hqportraits.com/ai) | |
| Claude | Add the Skill (ZIP below) | Connect the MCP server |
| ChatGPT | Copy the prompt | Connect the MCP server (paid plans) |
| Gemini | Add the Skill | Connect the MCP server |
| Grok | Add the Skill | Connect the MCP server |
| Perplexity | Import this plugin from GitHub | Add the Skill, connect the MCP server |
| Mistral Vibe | Add the Skill | Connect the MCP server |

## The Skill

Download: [`dist/hq-portraits-creative-director.zip`](dist/hq-portraits-creative-director.zip). Upload the ZIP (or the `SKILL.md` inside it) in your app's Skills settings.

The Skill is the creative director's method: how it asks, styles and plans, the lookbook PDF, gift cards, dates and your calendar. It carries a dated copy of the studio guide and the Terms; when the MCP server is connected, it uses live prices and open times instead.

## The MCP server

`https://hqportraits.com/mcp` (Streamable HTTP, no key, no sign-in). Tools: studio info, policies, studio guide, knowledge search, packages, open times, booking links, gift cards, reviews and a message to the studio. It never takes payments and cannot cancel bookings.

## The plugin

[`plugins/hq-portraits`](plugins/hq-portraits): the Skill plus the MCP server in one package.

- Claude Code: `/plugin marketplace add HQ-Portraits/hq-portraits-ai`, then `/plugin install hq-portraits@hq-portraits`.
- Perplexity: Plugins → Add custom → Import plugin from GitHub → paste this repository's address.

## Privacy and contact

[Privacy Policy: AI assistants](https://hqportraits.com/privacy#ai-assistants) · [Terms](https://hqportraits.com/terms) · hi@hqportraits.com

The HQ Portraits name and logo are trademarks of HQ Portraits. This repository is built from the studio's site; please report problems by email rather than pull requests.
