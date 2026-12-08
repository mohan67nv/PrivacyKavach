# Graphify Setup Guide

This guide documents the complete Graphify installation and setup process for large projects using Antigravity IDE or Cursor.

---

# Prerequisites

Verify the required tools are installed.

```bash
python3 --version
uv --version
git --version
```

Expected:

- Python 3.12+
- uv installed
- Git installed

---

# 1. Install Graphify

Install globally (no virtual environment required).

```bash
uv tool install graphifyy
```

Verify:

```bash
graphify --version
```

---

# 2. Install IDE Integration

## Antigravity

Run inside the project root:

```bash
graphify antigravity install
```

This creates:

```
.agents/
    rules/
    workflows/
```

---

## Cursor

Run:

```bash
graphify cursor install
```

(or use the current command from the Graphify documentation if it changes.)

---

# 3. Build Code Graph (No LLM)

Useful for initial testing.

```bash
graphify . --code-only
```

Example output:

```
4460 nodes
6634 edges
316 communities
```

Generated files:

```
graphify-out/

graph.json
graph.html
GRAPH_REPORT.md
.graphify_analysis.json
```

---

# 4. Enable Semantic Indexing (LLM)

Graphify can also index:

- Markdown
- PDFs
- Images
- Architecture docs

We used Gemini.

Export API Key:

```bash
export GEMINI_API_KEY="YOUR_API_KEY"
```

Permanent:

```bash
nano ~/.bashrc
```

Add:

```bash
export GEMINI_API_KEY="YOUR_API_KEY"
```

Reload:

```bash
source ~/.bashrc
```

---

# 5. Build Semantic Graph

```bash
graphify . --backend gemini --model gemini-3.1-pro-preview
```

Example output:

```
668 code files unchanged
269 semantic files indexed

Cost:
690,332 input tokens
33,168 output tokens

Estimated:
$0.44
```

Incremental indexing is automatic.

---

# 6. Cluster Communities

```bash
graphify cluster-only .
```

This creates:

```
GRAPH_REPORT.md
graph.html
```

---

# 7. Label Communities

```bash
graphify label --backend gemini --model gemini-3.1-pro-preview
```

If you get:

```
openai package is required
```

Install:

```bash
uv tool install "graphifyy[openai]" --force
```

Then rerun:

```bash
graphify label --backend gemini --model gemini-3.1-pro-preview
```

---

# 8. SQL Support (Recommended)

For Supabase projects.

Install SQL parser:

```bash
uv tool install "graphifyy[sql]" --force
```

Without this, Graphify cannot parse SQL migrations.

---

# 9. Terraform Support (Optional)

```bash
uv tool install "graphifyy[terraform]" --force
```

---

# 10. Open Antigravity

Inside chat:

```
/graphify .
```

This loads the knowledge graph.

---

# Recommended Prompt

```
Use Graphify before reading source code.

1. Query the knowledge graph.
2. Find the minimum files required.
3. Read only those files.
4. Reuse previously analyzed files.
5. Never scan the whole repository unless I request an architecture review.
6. If additional files are required, explain why first.
```

---

# Workflow

```
Open Project

↓

graphify . --backend gemini

↓

graphify cluster-only .

↓

graphify label

↓

Open Antigravity

↓

/graphify .

↓

Start coding
```

---

# Benefits

✅ Incremental indexing

✅ Code graph

✅ Documentation graph

✅ Image understanding

✅ Architecture navigation

✅ Reduced repository scanning

✅ Lower token usage

---

# Useful Commands

```bash
graphify --version

graphify . --code-only

graphify . --backend gemini --model gemini-3.1-pro-preview

graphify cluster-only .

graphify label --backend gemini --model gemini-3.1-pro-preview
```

---

# Notes

Graphify is a project knowledge graph.

It does **not** replace the LLM.

Instead it helps the coding assistant locate the correct files before sending context to the model, reducing unnecessary repository scanning.
