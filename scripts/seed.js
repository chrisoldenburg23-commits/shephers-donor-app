// Seeds a few demo leads through the real speed-to-lead flow so the dashboard
// has data. Run with: npm run seed
import "../src/loadEnv.js";
import { handleNewLead } from "../src/speedToLead.js";

const demo = [
  { name: "Jordan Maxwell", phone: "+15125550101", source: "Zillow", message: "Interested in 412 Oak St, can I tour this weekend?" },
  { name: "Priya Nair", email: "priya@example.com", source: "Facebook lead ad", message: "Looking for 3bd under $450k." },
  { name: "Marcus Lee", phone: "+15125550133", source: "Website form", message: "Just got pre-approved, ready to buy." },
  { name: "Sara Kim", phone: "+15125550144", source: "Missed call (HelloDondi)", message: "" },
];

for (const d of demo) {
  const r = await handleNewLead(d);
  console.log(`Seeded ${d.name}: engaged=${r.engaged} in ${r.speedToLeadSeconds}s (${r.answering.mode})`);
}
console.log("Done. Start the server and open http://localhost:3000");
