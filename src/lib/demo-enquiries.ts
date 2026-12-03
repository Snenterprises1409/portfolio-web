// Display-only sample enquiries for the admin preview. Never saved to the database.
const ago = (h: number) => new Date(Date.now() - h * 3600_000).toISOString();

export const demoEnquiries = [
  { id: "demo-1", created_at: ago(1), name: "Demo · Priya Desai", phone: "+91-90000-00001", work_type: "Homes & Apartments", location: "Shanti Nagar, Mira Road East", message: "Need full rewiring for a 2BHK before we move in next month. Also want 4 new switchboards.", status: "new" },
  { id: "demo-2", created_at: ago(5), name: "Demo · Imran Shaikh", phone: "+91-90000-00002", work_type: "Repairs & Maintenance", location: "Poonam Sagar, Mira Road", message: "Frequent MCB tripping in the kitchen whenever the microwave runs.", status: "new" },
  { id: "demo-3", created_at: ago(26), name: "Demo · Kanakia Textiles", phone: "+91-90000-00003", work_type: "Industrial & Factory", location: "Bhayandar East industrial estate", message: "Quote for a new distribution panel and machinery wiring for 6 looms.", status: "in_progress" },
  { id: "demo-4", created_at: ago(50), name: "Demo · Sunrise Medical Store", phone: "+91-90000-00004", work_type: "Shops & Offices", location: "Hatkesh, Mira Road East", message: "Shop lighting upgrade to LED panels and 2 new CCTV cameras.", status: "in_progress" },
  { id: "demo-5", created_at: ago(120), name: "Demo · Rahul Mehta", phone: "+91-90000-00005", work_type: "AC Points & CCTV", location: "Beverly Park, Mira Road", message: "Two new AC points in bedrooms with separate MCBs.", status: "completed" },
  { id: "demo-6", created_at: ago(340), name: "Demo · Green Valley Society", phone: "+91-90000-00006", work_type: "Generators & Backup Power", location: "Kanakia, Mira Road East", message: "Annual maintenance for society generator — not needed this year.", status: "archived" },
] as const;
