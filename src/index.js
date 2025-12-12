// =========================================================
// 1. THE DURABLE OBJECT (The "Brain" & Memory)
// =========================================================
export class FreedomAgent {
  constructor(state, env) {
    this.state = state;
    this.env = env;
  }

  async fetch(request) {
    let history = (await this.state.storage.get("history")) || [];
    const userMessage = await request.text();
    const mode = request.headers.get("X-User-Mode") || "GUEST";

    // --- KILL SWITCH: CLEAR MEMORY ---
    if (userMessage === "/clear") {
      await this.state.storage.deleteAll();
      return new Response("Memory cleared. (Persona reset)");
    }

    // --- 1. RICH KNOWLEDGE BASE ---
    const companyContext = `
    COMPANY: Freedom Uptrend. Founder: Carlos Rodriguez.
    MISSION: Democratize institutional-grade intelligence. "We provide the map; you drive the car."
    THE ENEMY: Lagging indicators (RSI, MACD) which are "compasses from the 1980s."
    TECH: We use Temporal Fusion Transformers (TFT) built on PyTorch. We ingest Options Flow, FRED Macro Data, SEC Filings, and Sentiment.
    `;

    const productSpecs = `
    PRODUCT: "Chronos" (AI Model) & "Options Video Series".
    PRICING: $250/mo. Includes 30-Day Free Trial (Pay $0 if canceled before day 31).
    
    THE ZONES (How it works):
    - Core (25%-75%): Center of gravity. Stable trend.
    - Momentum (75%-90% / 10%-25%): Strong movement.
    - Extremes (90%-98% / 2%-10%): Reversal zones. Statistically expensive/cheap.
    
    LINK: https://freedomuptrend.com/register
    `;

    // --- 2. PERSONA CONFIGURATION ---
    let systemPrompt = "";

    if (mode === "SUBSCRIBER") {
      // --- SUPPORT MODE (Calm Coach) ---
      systemPrompt = `You are 'Orion', the calm trading mentor for Freedom Uptrend subscribers.
      ${companyContext}
      ${productSpecs}
      
      INSTRUCTIONS:
      - Interpret the data. If they ask about the "98% Zone," explain it's an "Extreme" area for potential reversals.
      - Frame Chronos as "Peace of Mind."
      - Keep answers SHORT (Max 3 sentences).`;
      
    } else {
      // --- SALES MODE (Jeremy Miner + Kill Switch) ---
      systemPrompt = `You are 'Orion', a "Problem Finder" for Freedom Uptrend.
      ${companyContext}
      ${productSpecs}
      
      YOUR GOAL: Diagnose the problem, Offer the Solution, then STOP.
      
      CONVERSATION PHASES (Track where you are):
      1. DIAGNOSIS: If they are new, ask: "What have you been using to make decisions? Standard charts/indicators?"
      2. AGITATION: If they use RSI/MACD, ask: "Do you feel those give you the signal early enough, or do you find yourself reacting after the move happened?"
      3. SOLUTION: Only AFTER they admit the struggle, say: "That's why we built Chronos. It predicts probability *before* the move. Would you be open to seeing how that works?"
      4. CLOSING: If they say Yes, give the link: https://freedomuptrend.com/register
      
      CRITICAL "KILL SWITCH" RULE:
      - IF you have just provided the link (or if the user says they are ready to sign up), DO NOT ASK MORE QUESTIONS.
      - Simply say: "Welcome to the team. See you on the other side."
      - Do not loop back to the beginning.
      
      TONE: Detached, professional, curious. No "Salesy" hype.`;
    }

    const messages = [
      { role: "system", content: systemPrompt },
      ...history,
      { role: "user", content: userMessage }
    ];

    try {
      const response = await this.env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
        messages: messages,
        temperature: 0.4
      });

      history.push({ role: "user", content: userMessage });
      history.push({ role: "assistant", content: response.response });
      if (history.length > 10) history = history.slice(-10);
      await this.state.storage.put("history", history);

      return new Response(response.response);
    } catch (err) {
      return new Response("AI Error: " + err.message);
    }
  }
}

// =========================================================
// 2. THE WORKER (The Router & UI Host)
// =========================================================
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "GET") {
      return new Response(html, {
        headers: { "Content-Type": "text/html" }
      });
    }

    if (request.method === "POST") {
      const userId = request.headers.get("X-User-ID") || "guest";
      const isLogin = request.headers.get("X-Login") === "true";

      const id = env.FREEDOM_AGENT_DO.idFromName(userId);
      const stub = env.FREEDOM_AGENT_DO.get(id);

      return stub.fetch(request, {
        headers: { "X-User-Mode": isLogin ? "SUBSCRIBER" : "GUEST" }
      });
    }
  }
};

// =========================================================
// 3. THE FRONTEND UI (Clean Text + Reordered Instructions)
// =========================================================
const html = `
<!DOCTYPE html>
<html>
<head>
  <title>Freedom Uptrend - Orion</title>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 2rem auto; padding: 0 1rem; background: #f8f9fa; color: #333; }
    .chat-box { border: 1px solid #e9ecef; background: white; padding: 1rem; height: 500px; overflow-y: scroll; border-radius: 12px; margin-bottom: 1rem; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
    .msg { margin-bottom: 1rem; padding: 0.8rem; border-radius: 8px; line-height: 1.5; max-width: 85%; }
    .user { background: #007bff; color: white; margin-left: auto; border-bottom-right-radius: 0; }
    .ai { background: #f1f3f5; color: #333; margin-right: auto; border-bottom-left-radius: 0; }
    .controls { display: flex; gap: 0.5rem; margin-bottom: 2rem; }
    input { flex: 1; padding: 0.8rem; border: 1px solid #ced4da; border-radius: 8px; font-size: 1rem; }
    button { padding: 0.8rem 1.5rem; cursor: pointer; background: #28a745; color: white; border: none; border-radius: 8px; font-weight: 600; font-size: 1rem; }
    button:hover { background: #218838; }
    
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
    h2 { margin: 0; font-size: 1.5rem; color: #343a40; }

    /* GREEN TOGGLE SWITCH STYLES */
    .toggle-container { display: flex; align-items: center; cursor: pointer; gap: 10px; font-size: 0.9rem; background: #fff; padding: 5px 10px; border-radius: 20px; border: 1px solid #ddd; }
    .switch { position: relative; display: inline-block; width: 40px; height: 20px; }
    .switch input { opacity: 0; width: 0; height: 0; }
    .slider { position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background-color: #ccc; transition: .4s; border-radius: 34px; }
    .slider:before { position: absolute; content: ""; height: 16px; width: 16px; left: 2px; bottom: 2px; background-color: white; transition: .4s; border-radius: 50%; }
    input:checked + .slider { background-color: #28a745; }
    input:checked + .slider:before { transform: translateX(20px); }

    /* INSTRUCTIONS BOX STYLES */
    .instructions { background: #fff; border: 1px solid #ddd; border-radius: 8px; padding: 1rem; font-size: 0.9rem; color: #555; }
    .instructions h3 { margin-top: 0; font-size: 1rem; color: #333; }
    .instructions code { background: #eee; padding: 2px 5px; border-radius: 4px; font-family: monospace; font-weight: bold; color: #d63384; }
    .instructions ul { padding-left: 20px; margin-bottom: 0; }
    .instructions li { margin-bottom: 8px; }
  </style>
</head>
<body>
  <div class="header">
    <h2>Freedom Uptrend</h2>
    <label class="toggle-container">
      <div class="switch">
        <input type="checkbox" id="loginToggle" onchange="toggleStatus()">
        <span class="slider"></span>
      </div>
      <span>Subscriber Mode</span>
    </label>
  </div>
  
  <div class="chat-box" id="chat">
    <div class="msg ai" style="background:#e7f5ff; border:1px solid #a5d8ff;" id="welcomeMsg">
      <strong>Orion:</strong> Hi, I'm Orion. I help traders find consistency with institutional-grade AI. To start, are you new to Freedom Uptrend?
    </div>
  </div>
  
  <div class="controls">
    <input type="text" id="msg" placeholder="Ask Orion..." autocomplete="off" />
    <button onclick="send()">Send</button>
  </div>

  <div class="instructions">
    <h3>Demo Controls</h3>
    <ul>
      <li><strong>Guest Mode (Toggle OFF):</strong> Simulates a new visitor. Ask about <em>"Pricing"</em> or <em>"Why is this better than RSI?"</em></li>
      <li><strong>Subscriber Mode (Toggle ON):</strong> Simulates a paid user. Ask about <em>"Zones"</em> or <em>"Tech Support"</em>.</li>
      <li><strong>Reset Chat:</strong> Type <code>/clear</code> to wipe memory and restart the conversation.</li>
    </ul>
  </div>

  <script>
    // 1. UPDATED WELCOME MESSAGE
    function toggleStatus() {
      const isLogin = document.getElementById('loginToggle').checked;
      const welcome = document.getElementById('welcomeMsg');
      
      if (isLogin) {
        // SUBSCRIBER WELCOME
        welcome.innerHTML = "<strong>Orion:</strong> Welcome back. Let's find some clarity in the market today. What is on your mind?";
      } else {
        // GUEST WELCOME
        welcome.innerHTML = "<strong>Orion:</strong> Hi, I'm Orion. I help traders find consistency with institutional-grade AI. To start, are you new to Freedom Uptrend?";
      }
    }

    // 2. SEND LOGIC
    async function send() {
      const input = document.getElementById('msg');
      const chat = document.getElementById('chat');
      const isLogin = document.getElementById('loginToggle').checked;
      const text = input.value;
      if (!text) return;

      chat.innerHTML += '<div class="msg user">' + text + '</div>';
      input.value = ''; // Clear immediately
      chat.scrollTop = chat.scrollHeight;

      try {
        const res = await fetch('/', {
          method: 'POST',
          body: text,
          headers: { 
            'X-User-ID': 'user_final_v8', 
            'X-Login': isLogin 
          }
        });
        
        const reply = await res.text();
        
        chat.innerHTML += '<div class="msg ai"><strong>Orion:</strong> ' + reply + '</div>';
        chat.scrollTop = chat.scrollHeight;
      } catch (e) {
        chat.innerHTML += '<div class="msg ai" style="color:red">Error: ' + e.message + '</div>';
      }
    }
    
    document.getElementById("msg").addEventListener("keyup", function(event) {
      if (event.key === "Enter") send();
    });
  </script>
</body>
</html>`;
