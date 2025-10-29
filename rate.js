// Build rating page
const WEIGHTS = {
  customerInteraction: 0.2,
  upsellCompliance: 0.25,
  productKnowledge: 0.15,
  transparencyEthics: 0.2,
  efficiency: 0.1,
  teamCollab: 0.1,
};
const CHECKLIST_ITEMS = [
  "Greeted customer warmly within 10 seconds",
  "Verified driver’s license & payment method clearly",
  "Disclosed insurance options neutrally (no pressure)",
  "Explained fuel/EV charging policy accurately",
  "Offered appropriate upgrade only if beneficial",
  "Reviewed total cost and taxes before payment",
  "Asked for additional questions, closed courteously"
];

const RSA = JSON.parse(sessionStorage.getItem("current_rsa") || "null");
if(!RSA){ alert("No RSA selected. Returning to home."); location.href="index.html"; }

document.getElementById("who").innerHTML = `<h3 style="margin:0">${RSA.name}</h3><span class="badge">${RSA.shift}</span>`;

const sliderDefs = [
  ["customerInteraction", "Customer Interaction"],
  ["upsellCompliance", "Upselling Compliance (policy-aligned)"],
  ["productKnowledge", "Product Knowledge"],
  ["transparencyEthics", "Transparency & Ethics"],
  ["efficiency", "Efficiency"],
  ["teamCollab", "Team Collaboration"],
];
const sliders = document.getElementById("sliders");
sliderDefs.forEach(([key,label])=>{
  const row = document.createElement("div");
  row.className = "slider-row";
  row.innerHTML = `<label style="min-width:220px">${label}</label>
  <input type="range" min="1" max="10" value="7" step="1" id="${key}">
  <output id="${key}_out">7</output>`;
  sliders.appendChild(row);
  const input = row.querySelector("input"), out = row.querySelector("output");
  input.addEventListener("input", ()=> out.value = input.value);
});

// checklist
const checklist = document.getElementById("checklist");
CHECKLIST_ITEMS.forEach((txt,i)=>{
  const id = "c_"+i;
  const wrap = document.createElement("label");
  wrap.style.display = "flex"; wrap.style.alignItems="center"; wrap.style.gap="8px";
  wrap.innerHTML = `<input type="checkbox" id="${id}" checked> <span>${txt}</span>`;
  checklist.appendChild(wrap);
});

document.getElementById("cancelBtn").addEventListener("click", ()=> history.back());
document.getElementById("submitBtn").addEventListener("click", submitRating);

function weightedScore(scores){
  let sum=0; for(const [k,w] of Object.entries(WEIGHTS)) sum += (scores[k]/10)*w;
  return +(sum*100).toFixed(1);
}

function getApi(){
  return {
    url: localStorage.getItem("ops_api_url") || "",
    key: localStorage.getItem("ops_api_key") || ""
  };
}

async function submitRating(){
  // collect
  const scores = Object.fromEntries(sliderDefs.map(([k]) => [k, +document.getElementById(k).value]));
  const checklist = CHECKLIST_ITEMS.map((_,i)=> document.getElementById("c_"+i).checked);
  const notes = document.getElementById("notes").value.trim();
  const overall = weightedScore(scores);
  const payload = {
    apiKey: getApi().key || undefined,
    type: "submit_rating",
    data: {
      name: RSA.name,
      shift: RSA.shift,
      timestamp: new Date().toISOString(),
      scores, checklist, notes, overall
    }
  };

  const toast = document.getElementById("toast");

  if(!getApi().url){
    console.log("Demo submission (no API configured):", payload);
    toast.textContent = "Saved (demo only — no backend)";
    toast.classList.add("show");
    setTimeout(()=> { toast.classList.remove("show"); location.href="index.html"; }, 900);
    return;
  }

  try{
    const res = await fetch(getApi().url, {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify(payload)
    });
    if(!res.ok) throw new Error("HTTP "+res.status);
    toast.textContent = "Submitted";
    toast.classList.add("show");
    setTimeout(()=> { toast.classList.remove("show"); location.href="index.html"; }, 900);
  }catch(e){
    alert("Submit failed: "+e.message);
  }
}
