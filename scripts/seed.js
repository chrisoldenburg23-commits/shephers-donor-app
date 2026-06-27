// Seeds a demo HelloDondi call through the real handoff flow so the dashboard
// has data: transcript-to-realtor, caller confirmation, and the follow-up
// email sequence. Run with: npm run seed
import "../src/loadEnv.js";
import { handleHelloDondiCall } from "../src/speedToLead.js";
import { handleNewLead } from "../src/speedToLead.js";

// A completed HelloDondi call (what their callback would POST to us).
const call = {
  name: "Jordan Maxwell",
  phone: "+15125550101",
  email: "jordan@example.com",
  source: "HelloDondi call",
  callId: "dondi_demo_001",
  summary: "Buyer interested in touring 412 Oak St this weekend.",
  transcript:
    "Dondi: Thanks for calling! Can I get your name?\n" +
    "Caller: Jordan Maxwell.\n" +
    "Dondi: Best phone and email to reach you?\n" +
    "Caller: 512-555-0101, jordan@example.com.\n" +
    "Dondi: Got it — what can the agent help with?\n" +
    "Caller: I'd like to tour 412 Oak St this weekend.\n" +
    "Dondi: Perfect, I'll pass this to your agent right away.",
};

const r = await handleHelloDondiCall(call);
console.log("Seeded HelloDondi call:", r);

// A second lead via the web form path, for variety.
await handleNewLead({
  name: "Priya Nair",
  email: "priya@example.com",
  source: "Facebook lead ad",
  message: "Looking for 3bd under $450k.",
});

console.log("Done. Start the server and open http://localhost:3000");
