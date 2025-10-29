// Ops Portal logic — manages RSA list locally and routes to rating page
const LS = {
  rsas: "ops_rsas",
  apiUrl: "ops_api_url",
  apiKey: "ops_api_key"
};

const byId = id => document.getElementById(id);

let rsas = JSON.parse(localStorage.getItem(LS.rsas) || "[]");
const search = byId("search");
const bodyEl = byId("rsaBody");
const emptyEl = byId("empty");

function saveRsas(){ localStorage.setItem(LS.rsas, JSON.stringify(rsas)); render(); }

function render(){
  const q = (search.value || "").toLowerCase();
  bodyEl.innerHTML = "";
  const items = rsas.filter(r => r.name.toLowerCase().includes(q));
  items.forEach((r, idx) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${r.name}</td>
      <td><span class="badge">${r.shift}</span></td>
      <td>
        <button class="primary" data-idx="${idx}" data-action="rate">Rate</button>
        <button class="ghost" data-idx="${idx}" data-action="remove">Remove</button>
      </td>`;
    bodyEl.appendChild(tr);
  });
  emptyEl.style.display = items.length ? "none" : "block";
}
render();

// Add / Remove
byId("addRsaBtn").addEventListener("click", () => {
  const name = byId("newRsaName").value.trim();
  const shift = byId("newRsaShift").value;
  if(!name) return alert("Enter a name");
  rsas.push({name, shift});
  byId("newRsaName").value = "";
  saveRsas();
});

byId("clearAllBtn").addEventListener("click", () => {
  if(confirm("Clear your local RSA list?")){ rsas = []; saveRsas(); }
});

search.addEventListener("input", render);

bodyEl.addEventListener("click", (e) => {
  const btn = e.target.closest("button"); if(!btn) return;
  const idx = +btn.dataset.idx; const action = btn.dataset.action;
  if(action === "remove"){ rsas.splice(idx,1); saveRsas(); }
  if(action === "rate"){
    // Store chosen RSA in session and go to rating page
    sessionStorage.setItem("current_rsa", JSON.stringify(rsas[idx]));
    location.href = "rate.html";
  }
});

// Settings
const apiUrl = byId("apiUrl"), apiKey = byId("apiKey");
apiUrl.value = localStorage.getItem(LS.apiUrl) || "";
apiKey.value = localStorage.getItem(LS.apiKey) || "";
apiUrl.addEventListener("change", ()=> localStorage.setItem(LS.apiUrl, apiUrl.value));
apiKey.addEventListener("change", ()=> localStorage.setItem(LS.apiKey, apiKey.value));
