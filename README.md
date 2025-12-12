# cf_ai_freedom_agent (Orion)

A dual-persona AI agent built for **Freedom Uptrend** using Cloudflare Workers, Durable Objects, and Llama 3.3.

This application demonstrates a stateful chat interface that switches personalities ("Sales" vs. "Support") based on the user's subscription status, maintaining conversation history via Durable Objects.

## Features (Assignment Components)

1.  **LLM:** Uses **Llama 3.3** (`@cf/meta/llama-3.3-70b-instruct-fp8-fast`) via Workers AI.
2.  **Coordination:** A **Cloudflare Worker** acts as the router, serving the UI and directing API requests to the specific Durable Object instance.
3.  **Memory/State:** **Durable Objects** are used to store the entire conversation history and maintain the user's context across messages.
4.  **User Input:** A custom **HTML/JS Chat Interface** that supports real-time interaction and visual mode toggling.

##  Project Structure

- `src/index.js`: Contains the Worker logic, the Durable Object class ("The Brain"), and the embedded HTML frontend.
- `wrangler.jsonc`: Configuration for bindings (AI, Durable Objects, Migrations).
- `PROMPTS.md`: Documentation of the system prompts and AI personas used.

## How to Run Locally

1.  **Install Dependencies:**
    ```bash
    npm install
    ```

2.  **Start the Development Server:**
    ```bash
    npx wrangler dev
    ```

3.  **Open in Browser:**
    Navigate to `http://localhost:8787` (or the URL provided in the terminal).

4.  **Test the Modes:**
    - **Guest Mode (Default):** The toggle is OFF. The AI acts as "Orion (Sales)", using the NEPQ sales methodology to diagnose trading problems and offer the solution.
    - **Subscriber Mode:** Click the toggle ON. The AI acts as "Orion (Support)", acting as a calm mentor for existing users.
    - **Reset:** Type `/clear` in the chat to wipe the Durable Object memory and start fresh.

## Deployment

To deploy this project to the Cloudflare Edge:

```bash
npx wrangler deploy
```
## Logic & Personas
The agent uses two distinct System Prompts based on the request header X-User-Mode.

 - **Sales Persona:** Uses Jeremy Miner's NEPQ (Neuro-Emotional Persuasion Questioning) to find pain points before offering a solution. It includes a "Kill Switch" to stop selling once the link is provided.

 - **Support Persona:** A "Calm Coach" style that focuses on technical interpretation of data and stress reduction.