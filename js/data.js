// Sample catalogue data. Each design lists only its own photos in images[].
const ADDONS = [
  { id: "lining", name: "Cotton lining", price: 100 },
  { id: "padding", name: "Padding", price: 150 },
  { id: "piping", name: "Piping", price: 80 },
  { id: "latkan", name: "Latkan (tassels)", price: 120 },
  { id: "zip", name: "Zip instead of hooks", price: 60 },
  { id: "express", name: "Express stitching", price: 200 },
];

const DESIGNS = [
  { id:1,  name:"Royal Blue Designer Blouse", cat:"Designer", neck:"V Neck", sleeve:"Elbow", price:1200, days:7, images:["assets/blue.webp"], tag:"bestseller", rating:4.8, reviews:42, occasion:"Festival" },
  { id:2,  name:"Emerald Latkan Back Blouse", cat:"Party Wear", neck:"Deep Back", sleeve:"Short", price:950, days:6, images:["assets/green.webp"], tag:"trending", rating:4.7, reviews:35, occasion:"Festival" },
  { id:3,  name:"Rani Red Aari Work Blouse", cat:"Aari / Maggam", neck:"V Neck", sleeve:"Elbow", price:1800, days:10, images:["assets/red.webp"], tag:"bestseller", rating:4.9, reviews:58, occasion:"Wedding" },
  { id:4,  name:"Bridal Hand Work Blouse", cat:"Bridal", neck:"Sweetheart", sleeve:"Elbow", price:2500, days:14, images:["assets/red.webp"], tag:"trending", rating:5.0, reviews:21, occasion:"Wedding" },
  { id:5,  name:"Plain Daily Wear Blouse", cat:"Daily Wear", neck:"Round", sleeve:"Short", price:350, days:4, images:["assets/green.webp"], tag:"", rating:4.5, reviews:64, occasion:"Daily" },
  { id:6,  name:"Lined Cotton Blouse", cat:"Daily Wear", neck:"Round", sleeve:"Short", price:450, days:4, images:["assets/blue.webp"], tag:"new", rating:4.6, reviews:18, occasion:"Daily" },
  { id:7,  name:"Princess Cut Blouse", cat:"Designer", neck:"Boat Neck", sleeve:"Sleeveless", price:600, days:5, images:["assets/blue.webp"], tag:"trending", rating:4.7, reviews:39, occasion:"Office" },
  { id:8,  name:"Padded Party Blouse", cat:"Party Wear", neck:"Sweetheart", sleeve:"Sleeveless", price:750, days:6, images:["assets/red.webp"], tag:"", rating:4.6, reviews:27, occasion:"Festival" },
  { id:9,  name:"Boat Neck Elegant Blouse", cat:"Designer", neck:"Boat Neck", sleeve:"Elbow", price:850, days:6, images:["assets/green.webp"], tag:"new", rating:4.8, reviews:12, occasion:"Office" },
  { id:10, name:"High Neck Blouse", cat:"Designer", neck:"High Neck", sleeve:"Full", price:1100, days:7, images:["assets/blue.webp"], tag:"", rating:4.7, reviews:16, occasion:"Office" },
  { id:11, name:"Backless Dori Blouse", cat:"Party Wear", neck:"Deep Back", sleeve:"Sleeveless", price:1050, days:7, images:["assets/green.webp"], tag:"trending", rating:4.6, reviews:31, occasion:"Festival" },
  { id:12, name:"Maggam Work Bridal Blouse", cat:"Bridal", neck:"Round", sleeve:"Elbow", price:3200, days:15, images:["assets/red.webp"], tag:"", rating:4.9, reviews:14, occasion:"Wedding" },
  { id:13, name:"Embroidery Sleeve Blouse", cat:"Aari / Maggam", neck:"Round", sleeve:"Elbow", price:1400, days:9, images:["assets/blue.webp"], tag:"new", rating:4.8, reviews:9, occasion:"Festival" },
  { id:14, name:"Simple Lined Blouse", cat:"Daily Wear", neck:"V Neck", sleeve:"Short", price:450, days:4, images:["assets/red.webp"], tag:"bestseller", rating:4.5, reviews:73, occasion:"Daily" },
  { id:15, name:"Princess Padded Blouse", cat:"Party Wear", neck:"V Neck", sleeve:"Short", price:900, days:6, images:["assets/green.webp"], tag:"", rating:4.7, reviews:24, occasion:"Festival" },
  { id:16, name:"Designer Back Neck Blouse", cat:"Designer", neck:"Deep Back", sleeve:"Elbow", price:1250, days:8, images:["assets/red.webp"], tag:"new", rating:4.8, reviews:11, occasion:"Festival" },
  { id:17, name:"Bridal Zari Blouse", cat:"Bridal", neck:"V Neck", sleeve:"Elbow", price:2800, days:14, images:["assets/blue.webp"], tag:"bestseller", rating:4.9, reviews:19, occasion:"Wedding" },
  { id:18, name:"Daily Wear Boat Neck", cat:"Daily Wear", neck:"Boat Neck", sleeve:"Short", price:500, days:5, images:["assets/green.webp"], tag:"", rating:4.4, reviews:29, occasion:"Daily" },
];

const CATEGORIES = ["All","Bridal","Designer","Party Wear","Daily Wear","Aari / Maggam"];
const SAMPLE_REVIEWS = [
  { name:"Sample — Priya, Prayagraj", stars:5, text:"Fitting was perfect. I gave measurements on the phone and the blouse came ready to wear.", img:"assets/red.webp" },
  { name:"Sample — Sunita, Lucknow", stars:5, text:"Very neat stitching. The latkan design looked exactly like the photo.", img:"assets/green.webp" },
  { name:"Sample — Anjali, Varanasi", stars:4, text:"Delivered before my sister's wedding. Easy to order, no shop visit needed.", img:"assets/blue.webp" },
];
const FAQS = [
  ["How do I give my size?", "After choosing a design, we show a simple picture guide. You measure with a tape and type the numbers. You can also send a well-fitting old blouse."],
  ["Can I give my own fabric?", "Yes. You can send your saree fabric by courier, we pick it up in Prayagraj, or you drop it at the shop. Or choose our fabric."],
  ["How many days will it take?", "Plain blouses take 4–5 days. Bridal hand work takes 14–15 days. Express stitching is available for ₹200 extra."],
  ["What if the fitting is not right?", "Tell us within 7 days. We will alter it free of cost."],
  ["How can I pay?", "UPI, card, net banking, advance payment, or cash on delivery."],
];

// YouTube Shorts for Watch & Shop: add { id:"VIDEO_ID", designId:1, title:"..." }
const SHORTS = [];
const OCCASIONS = ["Wedding", "Festival", "Office", "Daily"];
