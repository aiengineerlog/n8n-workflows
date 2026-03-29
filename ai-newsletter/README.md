# ⚡ AI Pulse — Personal AI Engineering Newsletter (N8n Workflow)

> A self-hosted, automated weekly digest that keeps me current with everything happening in AI — models, tools, agents, infrastructure, research, and funding. Built because the AI landscape moves faster than any RSS feed can keep up with.

---

## Why I Built This

AI is evolving at a pace where missing a week means missing a model release, a paradigm shift, or a tool that changes how you build. As an AI engineer, staying informed isn't optional — it's a core part of the job. Rather than spending time manually crawling Twitter, Hacker News, and research feeds, I automated it: a weekly newsletter delivered to my inbox, curated by an AI agent, formatted into a clean readable digest, zero manual effort.

---

## What It Does

Every week, the workflow:

1. **Searches the web** across 8–10 targeted queries covering the full AI landscape
2. **Filters and ranks** results by engineering relevance — discarding opinion pieces, duplicates, and low-signal content
3. **Generates structured insights** with summaries, 30-second briefings, and engineer-specific takeaways
4. **Assembles a styled HTML newsletter** using a fixed design template
5. **Emails it to me** via Gmail — ready to read, no extra steps

---

## Workflow Architecture

```
Schedule Trigger
      │
      ▼
 AI Research Agent  ←──── Tavily Web Search Tool
 (GPT-5.1)                 (8–10 live searches)
      │
      │  outputs structured JSON
      ▼
 Code Node
 (HTML Newsletter Builder)
      │
      │  outputs { subject, message }
      ▼
 Gmail Node
 (sends to inbox)
```

---

## Setup Steps

### 1. Create a New Workflow in N8n
- Open N8n and create a blank workflow
- Name it something like `AI Pulse — Weekly Newsletter`

---

### 2. Set Up the Trigger
- Add a **Schedule Trigger** node
- Set it to run weekly (e.g. every Monday at 7:00 AM)
- This fires the entire workflow automatically on schedule

---

### 3. AI Agent Node

This is the core of the workflow. It searches the web and produces structured JSON.

#### 3.1 — Source for Prompt
- Set the prompt source to **Define below** or point to an external file
- The prompt is stored in `prompts/news_agent_prompt.md` in this repo

#### 3.2 — Prompt
The research agent prompt instructs the model to:
- Perform 8–10 targeted Tavily searches across different AI domains
- Filter results by recency (last 7 days) and engineering relevance
- Return a structured JSON object with sections, cards, stats, and a build idea

Key output fields per insight:
| Field | Description |
|---|---|
| `title` | Clear, specific headline |
| `source` | Publication name |
| `url` | Direct link to article |
| `category` | One of 9 defined categories |
| `category_color` | Hex color for the category pill |
| `summary` | 2–3 factual sentences |
| `thirty_second_briefing` | 60–80 word spoken-style paragraph |
| `why_it_matters_for_engineers` | 1–2 sentence engineering implication |
| `tags` | 2–4 keyword tags |
| `relevance_score` | 1–10 impact rating |

#### 3.3 — Chat Model
- Model: **GPT-5.1** (or any GPT-5-class model)
- Requires an OpenAI API key
- Add your key under **N8n → Settings → Credentials → OpenAI API**

#### 3.4 — Memory
- Add a **Simple Memory** (Window Buffer) node connected to the agent
- Stores session context so the agent doesn't repeat itself between runs

#### 3.5 — Tavily Tool
- Connect a **Tavily Search** tool node to the agent
- Requires a Tavily API key (free tier available at [tavily.com](https://tavily.com))
- Add under **N8n → Settings → Credentials → Tavily**
- The agent will call this tool multiple times per run to gather live results

---

### 4. Code Node — HTML Newsletter Builder

A JavaScript **Code** node that takes the agent's JSON output and renders it into a fully styled HTML email. The design template is baked into this node so the agent never has to write HTML — it only produces data.

#### 4.1 — What the Code Node Does
- Parses the agent's JSON (handles all N8n output formats)
- Loops through `sections[]` and renders each card with inline CSS
- Applies category colors, tags, briefing blocks, and "Read more →" links
- Assembles the full HTML shell with header, stats, build box, and footer
- Returns `{ subject, message }` for the Gmail node

#### 4.2 — Design
The newsletter template uses a **light editorial aesthetic** designed for clean email client rendering:
- **Fonts**: Syne (display) + DM Mono (labels) + DM Sans (body) via Google Fonts
- **Background**: `#f8f7f4` warm paper white
- **Cards**: White with subtle shadow, colored category pills
- **Accent**: `#7b6ef6` purple + `#00d4aa` teal gradient
- **Layout**: Table-based HTML for maximum email client compatibility

The template is static — only the data changes each week.

---

### 5. Gmail Node
- Add a **Gmail** node at the end of the workflow
- Connect your Google account under **N8n → Settings → Credentials → Google OAuth2**
- Configure:
  - **To**: your email address
  - **Subject**: `{{ $json.subject }}`
  - **Message**: `{{ $json.message }}` (HTML mode)
  - Enable **HTML** toggle

---

## Repository Structure

```
ai-pulse-newsletter/
├── README.md
├── workflow.json                  ← Export from N8n (import to restore)
├── prompts/
│   └── news_agent_prompt.md       ← Full research agent prompt
└── code/
    └── newsletter_builder.js      ← Code node HTML builder (light theme)
```

---

## Credentials Required

| Service | Purpose | Where to Get It |
|---|---|---|
| OpenAI API | Powers the AI research agent | [platform.openai.com](https://platform.openai.com) |
| Tavily API | Live web search tool | [tavily.com](https://tavily.com) |
| Google OAuth2 | Gmail sending | Google Cloud Console |

> **Note:** Credentials are never stored in the workflow JSON export. You will need to re-enter them if restoring to a new N8n instance.

---

## How to Import the Workflow

1. In N8n, go to **Workflows → Import from File**
2. Upload `workflow.json` from this repo
3. Re-connect credentials for OpenAI, Tavily, and Gmail
4. Activate the workflow
5. Run manually once to verify, then let the schedule take over

---

## Customisation

**Change the search topics** — Edit the search queries in `prompts/news_agent_prompt.md` to focus on specific areas (e.g. only RAG, only agents, only a specific vendor).

**Change the schedule** — Update the Schedule Trigger node to daily, bi-weekly, or any cron expression.

**Change the sender name** — Find `Rahul Saini` in `code/newsletter_builder.js` and replace with your name.

**Change the model** — Swap GPT-5.1 for Claude Sonnet, Gemini, or any model available in N8n's AI Agent node.

---

## Output Example

Each newsletter includes:
- **Header** with stats: total insights, days covered, category count
- **Sections** grouped by category (Model Releases, AI Agents, Dev Tools, etc.)
- **Cards** with summary, 30-second briefing, why-it-matters, tags, and article link
- **Build box** — a synthesized engineering idea from the week's top stories
- **Footer** with sender info and generation timestamp

---
