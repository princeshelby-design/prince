/* ============================================================
   API CONFIGURATION
   ============================================================ */
window.GA_CONFIG = {
  /* Leave as "" for automatic detection.
     Automatic detection logic:
       - file://                    → http://localhost:3000/api
       - served by Express (3000)   → /api  (same origin)
       - served on port 80/443      → /api  (production)
       - any other port (5500, etc.)→ http://localhost:3000/api

     You can also force a URL explicitly:
       API_URL: "http://localhost:3000/api"
  */
  API_URL: ""
};