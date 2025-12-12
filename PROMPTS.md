# AI Development Log

This project was built using an iterative AI-assisted workflow. Below are the key prompts used to guide the architecture, code generation, and persona refinement.

## 1. Ideation & Architecture

**Prompt:**
> "Brainstorm ideas for an AI-powered application on Cloudflare that includes an LLM, workflows, user input, and state management. Focus on a business use case for 'Freedom Uptrend', a trading education platform. Specifically, outline an architecture for a dual-persona agent (Sales vs. Support)."

## 2. Implementation & Stack Setup

**Prompt:**
> "Provide a step-by-step implementation guide for a Cloudflare Worker that routes requests to a Durable Object. The Durable Object needs to maintain chat history in storage and interface with Llama 3.3 via Workers AI. Please include the `wrangler.jsonc` configuration and the necessary class structures."

## 3. Persona Refinement (Sales & Support)

**Prompt:**
> "Refine the System Prompts for the two modes:
> 1. **Support Mode:** Should act as a 'Calm Coach' named Orion. Focus on stress reduction and technical clarity.
> 2. **Sales Mode:** Should follow the Jeremy Miner (NEPQ) methodology. Do not pitch immediately; asking diagnostic questions to find the user's pain points before offering a solution."

## 4. Context Injection

**Prompt:**
> "Update the system prompt to include the specific 'About Us' and 'Product Specs' for Freedom Uptrend. The AI needs to understand:
> - The 'Chronos' model (Temporal Fusion Transformers).
> - The concept of 'Probability Zones' (Core vs. Extremes).
> - The distinction between our forward-looking data vs. lagging indicators like RSI."

## 5. Logic Correction (The Kill Switch)

**Prompt:**
> "Modify the Sales persona logic to include a 'Kill Switch'. If the agent successfully provides the registration link, it must stop the questioning phase and end the conversation with a specific sign-off ('See you on the other side')."

## 6. UI/UX & Error Handling

**Prompt:**
> "Improve the HTML chat interface:
> 1. Add a CSS-only visual toggle switch to change between 'Guest' and 'Subscriber' modes.
> 2. Implement a 'safe send' logic that prevents double-submitting messages while the AI is thinking.
> 3. Add a visual instruction block below the chat to explain the demo controls to new users."