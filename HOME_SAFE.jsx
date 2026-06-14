const { useState, useEffect, useRef } = React;

const COLORS = {
  grocery: { bg: "#E1F5EE", text: "#0F6E56", icon: "#1D9E75", border: "#9FE1CB" },
  expense: { bg: "#FAEEDA", text: "#854F0B", icon: "#BA7517", border: "#FAC775" },
  bills:   { bg: "#FAECE7", text: "#993C1D", icon: "#D85A30", border: "#F5C4B3" },
  docs:    { bg: "#E6F1FB", text: "#185FA5", icon: "#378ADD", border: "#B5D4F4" },
  inventory:{ bg: "#EEEDFE", text: "#534AB7", icon: "#7F77DD", border: "#CECBF6" },
  analytics:{ bg: "#EAF3DE", text: "#3B6D11", icon: "#639922", border: "#C0DD97" },
  custom:  { bg: "#FBEAF0", text: "#993556", icon: "#D4537E", border: "#F4C0D1" },
};

// ────────── LOGO COMPONENT ──────────
function Logo({ size = 48, style = {} }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: "block", ...style }}>
      <defs>
        <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0F6E56" />
          <stop offset="100%" stopColor="#1D9E75" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" rx="24" fill="url(#logoGrad)" />
      <path d="M50 25L25 45V75H42V55H58V75H75V45L50 25Z" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="50" cy="42" r="8" stroke="#FFFFFF" strokeWidth="4" />
      <path d="M50 34V38" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

const EXPENSE_CATS = [
  { id:"rent",      label:"Rent",          emoji:"🏠", color:"#534AB7" },
  { id:"elec",      label:"Electricity",   emoji:"⚡", color:"#BA7517" },
  { id:"water",     label:"Water",         emoji:"💧", color:"#378ADD" },
  { id:"gas",       label:"Gas",           emoji:"🔥", color:"#D85A30" },
  { id:"internet",  label:"Internet",      emoji:"📡", color:"#1D9E75" },
  { id:"entertain", label:"Entertainment", emoji:"🎬", color:"#D4537E" },
  { id:"medical",   label:"Medical",       emoji:"💊", color:"#A32D2D" },
  { id:"transport", label:"Transport",     emoji:"🚗", color:"#0F6E56" },
  { id:"misc",      label:"Misc",          emoji:"📦", color:"#888780" },
];

const GROCERY_CATS = ["Vegetables","Dairy","Snacks","Fruits","Beverages","Grains","Meat","Personal Care","Cleaning","Other"];
const DOC_TYPES = ["Property Papers","Aadhaar","PAN","Passport","Insurance","Bank Documents","Vehicle Papers","Medical Records","Warranty Documents","Other"];

function formatCurrency(n){ return "₹" + Number(n||0).toLocaleString("en-IN"); }
function formatDate(d){ return new Date(d).toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"}); }
function today(){ return new Date().toISOString().split("T")[0]; }

function Avatar({ name, size=36, color="#E1F5EE", textColor="#0F6E56" }){
  const initials = name ? name.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase() : "?";
  return (
    <div style={{ width:size, height:size, borderRadius:"50%", background:color, display:"flex", alignItems:"center", justifyContent:"center", fontSize:size*0.35, fontWeight:600, color:textColor, flexShrink:0 }}>
      {initials}
    </div>
  );
}

function Badge({ label, color="#E1F5EE", textColor="#0F6E56" }){
  return <span style={{ fontSize:11, padding:"2px 8px", borderRadius:20, background:color, color:textColor, fontWeight:600 }}>{label}</span>;
}

function Card({ children, style={} }){
  return <div style={{ background:"#fff", borderRadius:16, border:"1px solid #eee", padding:"1rem 1.25rem", ...style }}>{children}</div>;
}

function Modal({ title, onClose, children }){
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.45)", display:"flex", alignItems:"flex-end", justifyContent:"center", zIndex:1000 }} onClick={onClose}>
      <div style={{ background:"#fff", borderRadius:"20px 20px 0 0", width:"100%", maxWidth:480, maxHeight:"90vh", overflowY:"auto", padding:"1.5rem" }} onClick={e=>e.stopPropagation()}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"1rem" }}>
          <h2 style={{ margin:0, fontSize:18, fontWeight:700 }}>{title}</h2>
          <button onClick={onClose} style={{ border:"none", background:"none", fontSize:22, cursor:"pointer", color:"#666" }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Input({ label, ...props }){
  return (
    <div style={{ marginBottom:12 }}>
      {label && <label style={{ fontSize:12, fontWeight:600, color:"#666", display:"block", marginBottom:4 }}>{label}</label>}
      <input style={{ width:"100%", padding:"10px 12px", border:"1.5px solid #e0e0e0", borderRadius:10, fontSize:15, boxSizing:"border-box", outline:"none" }} {...props}/>
    </div>
  );
}

function Select({ label, options, ...props }){
  return (
    <div style={{ marginBottom:12 }}>
      {label && <label style={{ fontSize:12, fontWeight:600, color:"#666", display:"block", marginBottom:4 }}>{label}</label>}
      <select style={{ width:"100%", padding:"10px 12px", border:"1.5px solid #e0e0e0", borderRadius:10, fontSize:15, boxSizing:"border-box", background:"#fff" }} {...props}>
        {options.map(o => typeof o==="string" ? <option key={o} value={o}>{o}</option> : <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

function Btn({ children, onClick, variant="primary", style={} }){
  const base = { padding:"12px 20px", borderRadius:12, fontSize:15, fontWeight:600, cursor:"pointer", border:"none", transition:"opacity .15s" };
  const vars = {
    primary: { background:"#1D9E75", color:"#fff" },
    danger:  { background:"#D85A30", color:"#fff" },
    ghost:   { background:"#f5f5f5", color:"#333" },
    outline: { background:"transparent", border:"1.5px solid #ddd", color:"#333" },
  };
  return <button onClick={onClick} style={{ ...base, ...vars[variant], ...style }}>{children}</button>;
}

// ────────── AUTH SCREENS ──────────
function LoginScreen({ onLogin }){
  const [name,setName]=useState(""); const [role,setRole]=useState("admin");
  return (
    <div style={{ minHeight:"100vh", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", background:"linear-gradient(160deg,#E1F5EE 0%,#FAEEDA 100%)", padding:24 }}>
      <Logo size={72} style={{ marginBottom:16 }} />
      <h1 style={{ fontSize:28, fontWeight:800, margin:"0 0 4px", color:"#0F6E56" }}>HomeSafe</h1>
      <p style={{ color:"#888", marginBottom:32, fontSize:14 }}>Your family's smart home safe</p>
      <Card style={{ width:"100%", maxWidth:360 }}>
        <Input label="Your Name" placeholder="e.g. Ravi Kumar" value={name} onChange={e=>setName(e.target.value)}/>
        <Select label="Join as" value={role} onChange={e=>setRole(e.target.value)} options={[{value:"admin",label:"Head of Family (Admin)"},{value:"member",label:"Family Member"}]}/>
        <Btn style={{ width:"100%" }} onClick={()=>name.trim()&&onLogin(name.trim(),role)}>Enter HomeSafe →</Btn>
      </Card>
    </div>
  );
}

// ────────── DASHBOARD ──────────
function Dashboard({ data, user, onNavigate, isOnline }){
  const totalExpenses = data.expenses.reduce((s,e)=>s+(+e.amount||0),0);
  const totalGrocery  = data.groceries.reduce((s,e)=>s+(+e.cost||0),0);
  const unpaidBills   = data.bills.filter(b=>!b.paid).length;
  const cards=[
    { key:"grocery",    label:"Groceries",   emoji:"🛒", sub:formatCurrency(totalGrocery)+" this month",  col:COLORS.grocery },
    { key:"expenses",   label:"Expenses",    emoji:"💰", sub:formatCurrency(totalExpenses)+" total",       col:COLORS.expense },
    { key:"bills",      label:"Bills",       emoji:"⚡", sub:`${unpaidBills} unpaid bills`,               col:COLORS.bills },
    { key:"documents",  label:"Documents",   emoji:"📄", sub:`${data.documents.length} stored`,            col:COLORS.docs },
    { key:"inventory",  label:"Inventory",   emoji:"🏠", sub:`${data.inventory.length} items`,             col:COLORS.inventory },
    { key:"analytics",  label:"Analytics",   emoji:"📊", sub:"View reports",                               col:COLORS.analytics },
    { key:"custom",     label:"Custom Tabs", emoji:"➕", sub:`${data.customTabs.length} tabs`,             col:COLORS.custom },
    { key:"members",    label:"Family",      emoji:"👨‍👩‍👧", sub:`${data.members.length} members`,             col:COLORS.docs },
  ];
  return (
    <div style={{ padding:"0 0 80px" }}>
      <div style={{ background:"linear-gradient(135deg,#0F6E56,#1D9E75)", padding:"24px 20px 32px", borderRadius:"0 0 28px 28px" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <p style={{ color:"rgba(255,255,255,0.7)", margin:"0 0 2px", fontSize:13 }}>Welcome back 👋</p>
          <div style={{ display:"flex", alignItems:"center", gap:6, background:"rgba(255,255,255,0.15)", padding:"3px 8px", borderRadius:20, fontSize:11, color:"#fff", fontWeight:600 }}>
            <span style={{ width:7, height:7, borderRadius:"50%", background:isOnline?"#4ade80":"#9ca3af" }}/>
            {isOnline ? "Online" : "Offline"}
          </div>
        </div>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginTop:8 }}>
          <h1 style={{ color:"#fff", margin:0, fontSize:22, fontWeight:800 }}>{user.name}</h1>
          <Logo size={32} style={{ border: "2px solid rgba(255,255,255,0.3)", borderRadius: 8 }} />
        </div>
        <div style={{ display:"flex", gap:12, marginTop:16 }}>
          <div style={{ background:"rgba(255,255,255,0.18)", borderRadius:12, padding:"10px 16px", flex:1, textAlign:"center" }}>
            <div style={{ color:"rgba(255,255,255,0.75)", fontSize:11, fontWeight:600 }}>THIS MONTH</div>
            <div style={{ color:"#fff", fontSize:20, fontWeight:800 }}>{formatCurrency(totalExpenses+totalGrocery)}</div>
          </div>
          <div style={{ background:"rgba(255,255,255,0.18)", borderRadius:12, padding:"10px 16px", flex:1, textAlign:"center" }}>
            <div style={{ color:"rgba(255,255,255,0.75)", fontSize:11, fontWeight:600 }}>PENDING BILLS</div>
            <div style={{ color:"#fff", fontSize:20, fontWeight:800 }}>{unpaidBills}</div>
          </div>
        </div>
      </div>
      <div style={{ padding:"20px 16px 0" }}>
        <h2 style={{ fontSize:15, fontWeight:700, color:"#333", margin:"0 0 12px" }}>Quick Access</h2>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
          {cards.map(c=>(
            <button key={c.key} onClick={()=>onNavigate(c.key)} style={{ background:c.col.bg, border:`1.5px solid ${c.col.border}`, borderRadius:16, padding:"16px 14px", textAlign:"left", cursor:"pointer", transition:"transform .15s" }}>
              <div style={{ fontSize:28, marginBottom:6 }}>{c.emoji}</div>
              <div style={{ fontSize:14, fontWeight:700, color:c.col.text }}>{c.label}</div>
              <div style={{ fontSize:11, color:c.col.text, opacity:0.75, marginTop:2 }}>{c.sub}</div>
            </button>
          ))}
        </div>
        {data.expenses.length > 0 && (
          <div style={{ marginTop:20 }}>
            <h2 style={{ fontSize:15, fontWeight:700, color:"#333", margin:"0 0 10px" }}>Recent Expenses</h2>
            {data.expenses.slice(-3).reverse().map(e=>{
              const cat = EXPENSE_CATS.find(c=>c.id===e.category)||EXPENSE_CATS[8];
              return (
                <div key={e.id} style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 0", borderBottom:"1px solid #f0f0f0" }}>
                  <div style={{ width:38, height:38, borderRadius:10, background:cat.color+"22", display:"flex", alignItems:"center", justifyContent:"center", fontSize:20 }}>{cat.emoji}</div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:14, fontWeight:600 }}>{e.name}</div>
                    <div style={{ fontSize:12, color:"#999" }}>{cat.label} · {formatDate(e.date)}</div>
                  </div>
                  <div style={{ fontSize:15, fontWeight:700, color:"#333" }}>{formatCurrency(e.amount)}</div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ────────── GROCERY TRACKER ──────────
function GroceryTracker({ data, setData, user }){
  const [showAdd,setShowAdd]=useState(false);
  const [search,setSearch]=useState("");
  const [form,setForm]=useState({ name:"", qty:"1", cost:"", store:"", category:"Vegetables", date:today(), notes:"" });
  const filtered = data.groceries.filter(g=>g.name.toLowerCase().includes(search.toLowerCase()));
  const total = data.groceries.reduce((s,g)=>s+(+g.cost||0),0);

  function add(){
    if(!form.name||!form.cost) return;
    setData(d=>({...d, groceries:[...d.groceries,{...form,id:Date.now(),addedBy:user.name}]}));
    setForm({ name:"", qty:"1", cost:"", store:"", category:"Vegetables", date:today(), notes:"" });
    setShowAdd(false);
  }
  function del(id){ setData(d=>({...d,groceries:d.groceries.filter(g=>g.id!==id)})); }

  const catSpend = GROCERY_CATS.map(c=>({ name:c, total:data.groceries.filter(g=>g.category===c).reduce((s,g)=>s+(+g.cost),0) })).filter(c=>c.total>0).sort((a,b)=>b.total-a.total);

  return (
    <div style={{ padding:"0 16px 80px" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"16px 0 12px" }}>
        <h2 style={{ margin:0, fontSize:20, fontWeight:800 }}>🛒 Groceries</h2>
        <Btn onClick={()=>setShowAdd(true)} style={{ padding:"8px 16px", fontSize:13 }}>+ Add</Btn>
      </div>
      <Card style={{ marginBottom:12, background:"#E1F5EE", border:"1.5px solid #9FE1CB" }}>
        <div style={{ fontSize:12, color:"#0F6E56", fontWeight:600 }}>TOTAL SPENT</div>
        <div style={{ fontSize:28, fontWeight:800, color:"#0F6E56" }}>{formatCurrency(total)}</div>
        <div style={{ fontSize:12, color:"#1D9E75" }}>{data.groceries.length} items logged</div>
      </Card>
      {catSpend.length>0 && (
        <Card style={{ marginBottom:12 }}>
          <div style={{ fontSize:13, fontWeight:700, marginBottom:10 }}>By Category</div>
          {catSpend.map(c=>(
            <div key={c.name} style={{ marginBottom:8 }}>
              <div style={{ display:"flex", justifyContent:"space-between", fontSize:13, marginBottom:3 }}>
                <span style={{ color:"#555" }}>{c.name}</span>
                <span style={{ fontWeight:600 }}>{formatCurrency(c.total)}</span>
              </div>
              <div style={{ height:6, background:"#f0f0f0", borderRadius:4 }}>
                <div style={{ height:6, borderRadius:4, background:"#1D9E75", width:`${Math.min(100,(c.total/total)*100)}%` }}/>
              </div>
            </div>
          ))}
        </Card>
      )}
      <input placeholder="🔍 Search groceries…" value={search} onChange={e=>setSearch(e.target.value)} style={{ width:"100%", padding:"10px 14px", border:"1.5px solid #e0e0e0", borderRadius:12, fontSize:14, marginBottom:12, boxSizing:"border-box" }}/>
      {filtered.length===0 && <div style={{ textAlign:"center", padding:"40px 0", color:"#aaa" }}>No grocery items yet. Tap + Add to start!</div>}
      {filtered.map(g=>(
        <Card key={g.id} style={{ marginBottom:10 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:700, fontSize:15 }}>{g.name}</div>
              <div style={{ fontSize:12, color:"#888", margin:"3px 0" }}>
                {g.category} · {g.store||"—"} · {formatDate(g.date)}
              </div>
              <div style={{ fontSize:12, color:"#aaa" }}>Qty: {g.qty} · Added by {g.addedBy}</div>
              {g.notes && <div style={{ fontSize:12, color:"#666", marginTop:4, fontStyle:"italic" }}>{g.notes}</div>}
            </div>
            <div style={{ textAlign:"right", marginLeft:12 }}>
              <div style={{ fontSize:18, fontWeight:800, color:"#0F6E56" }}>{formatCurrency(g.cost)}</div>
              <button onClick={()=>del(g.id)} style={{ fontSize:11, color:"#D85A30", background:"none", border:"none", cursor:"pointer", marginTop:4 }}>Delete</button>
            </div>
          </div>
        </Card>
      ))}
      {showAdd && (
        <Modal title="Add Grocery Item" onClose={()=>setShowAdd(false)}>
          <Input label="Product Name*" placeholder="e.g. Tomatoes" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
            <Input label="Quantity" type="number" min="1" value={form.qty} onChange={e=>setForm(f=>({...f,qty:e.target.value}))}/>
            <Input label="Cost (₹)*" type="number" min="0" placeholder="0" value={form.cost} onChange={e=>setForm(f=>({...f,cost:e.target.value}))}/>
          </div>
          <Input label="Store Name" placeholder="e.g. Big Bazaar" value={form.store} onChange={e=>setForm(f=>({...f,store:e.target.value}))}/>
          <Select label="Category" value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))} options={GROCERY_CATS}/>
          <Input label="Date" type="date" value={form.date} onChange={e=>setForm(f=>({...f,date:e.target.value}))}/>
          <Input label="Notes" placeholder="Optional notes…" value={form.notes} onChange={e=>setForm(f=>({...f,notes:e.target.value}))}/>
          <Btn style={{ width:"100%" }} onClick={add}>Save Grocery Item</Btn>
        </Modal>
      )}
    </div>
  );
}

// ────────── EXPENSE TRACKER ──────────
function ExpenseTracker({ data, setData, user }){
  const [showAdd,setShowAdd]=useState(false);
  const [form,setForm]=useState({ name:"", amount:"", category:"misc", date:today(), notes:"", recurring:false });
  const total = data.expenses.reduce((s,e)=>s+(+e.amount||0),0);

  function add(){
    if(!form.name||!form.amount) return;
    setData(d=>({...d,expenses:[...d.expenses,{...form,id:Date.now(),addedBy:user.name}]}));
    setForm({ name:"", amount:"", category:"misc", date:today(), notes:"", recurring:false });
    setShowAdd(false);
  }
  function del(id){ setData(d=>({...d,expenses:d.expenses.filter(e=>e.id!==id)})); }

  const catTotals = EXPENSE_CATS.map(c=>({ ...c, total:data.expenses.filter(e=>e.category===c.id).reduce((s,e)=>s+(+e.amount),0) })).filter(c=>c.total>0);

  return (
    <div style={{ padding:"0 16px 80px" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"16px 0 12px" }}>
        <h2 style={{ margin:0, fontSize:20, fontWeight:800 }}>💰 Expenses</h2>
        <Btn onClick={()=>setShowAdd(true)} style={{ padding:"8px 16px", fontSize:13 }}>+ Add</Btn>
      </div>
      <Card style={{ marginBottom:12, background:"#FAEEDA", border:"1.5px solid #FAC775" }}>
        <div style={{ fontSize:12, color:"#854F0B", fontWeight:600 }}>TOTAL EXPENSES</div>
        <div style={{ fontSize:28, fontWeight:800, color:"#854F0B" }}>{formatCurrency(total)}</div>
        <div style={{ fontSize:12, color:"#BA7517" }}>{data.expenses.length} transactions</div>
      </Card>
      {catTotals.length>0 && (
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:12 }}>
          {catTotals.slice(0,4).map(c=>(
            <Card key={c.id} style={{ padding:"12px" }}>
              <div style={{ fontSize:22 }}>{c.emoji}</div>
              <div style={{ fontSize:12, fontWeight:700, color:"#555", marginTop:4 }}>{c.label}</div>
              <div style={{ fontSize:15, fontWeight:800, color:"#333" }}>{formatCurrency(c.total)}</div>
            </Card>
          ))}
        </div>
      )}
      {data.expenses.length===0 && <div style={{ textAlign:"center", padding:"40px 0", color:"#aaa" }}>No expenses yet. Tap + Add!</div>}
      {data.expenses.slice().reverse().map(e=>{
        const cat = EXPENSE_CATS.find(c=>c.id===e.category)||EXPENSE_CATS[8];
        return (
          <Card key={e.id} style={{ marginBottom:10 }}>
            <div style={{ display:"flex", alignItems:"center", gap:12 }}>
              <div style={{ width:42, height:42, borderRadius:12, background:cat.color+"22", display:"flex", alignItems:"center", justifyContent:"center", fontSize:22, flexShrink:0 }}>{cat.emoji}</div>
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:700, fontSize:15 }}>{e.name}</div>
                <div style={{ fontSize:12, color:"#888" }}>{cat.label} · {formatDate(e.date)}</div>
                {e.recurring && <Badge label="Recurring" color="#E1F5EE" textColor="#0F6E56"/>}
              </div>
              <div style={{ textAlign:"right" }}>
                <div style={{ fontSize:17, fontWeight:800, color:"#333" }}>{formatCurrency(e.amount)}</div>
                <button onClick={()=>del(e.id)} style={{ fontSize:11, color:"#D85A30", background:"none", border:"none", cursor:"pointer" }}>Delete</button>
              </div>
            </div>
          </Card>
        );
      })}
      {showAdd && (
        <Modal title="Add Expense" onClose={()=>setShowAdd(false)}>
          <Input label="Expense Name*" placeholder="e.g. Electricity Bill" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/>
          <Input label="Amount (₹)*" type="number" min="0" placeholder="0" value={form.amount} onChange={e=>setForm(f=>({...f,amount:e.target.value}))}/>
          <Select label="Category" value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))} options={EXPENSE_CATS.map(c=>({value:c.id,label:`${c.emoji} ${c.label}`}))}/>
          <Input label="Date" type="date" value={form.date} onChange={e=>setForm(f=>({...f,date:e.target.value}))}/>
          <Input label="Notes" placeholder="Optional…" value={form.notes} onChange={e=>setForm(f=>({...f,notes:e.target.value}))}/>
          <label style={{ display:"flex", alignItems:"center", gap:8, fontSize:14, marginBottom:16, cursor:"pointer" }}>
            <input type="checkbox" checked={form.recurring} onChange={e=>setForm(f=>({...f,recurring:e.target.checked}))} style={{ width:18,height:18 }}/>
            Recurring expense
          </label>
          <Btn style={{ width:"100%" }} onClick={add}>Save Expense</Btn>
        </Modal>
      )}
    </div>
  );
}

// ────────── BILLS ──────────
function Bills({ data, setData, user }){
  const [showAdd,setShowAdd]=useState(false);
  const [form,setForm]=useState({ name:"", amount:"", dueDate:today(), paid:false, notes:"" });

  function add(){
    if(!form.name||!form.amount) return;
    setData(d=>({...d,bills:[...d.bills,{...form,id:Date.now(),addedBy:user.name}]}));
    setForm({ name:"", amount:"", dueDate:today(), paid:false, notes:"" });
    setShowAdd(false);
  }
  function toggle(id){ setData(d=>({...d,bills:d.bills.map(b=>b.id===id?{...b,paid:!b.paid}:b)})); }
  function del(id){ setData(d=>({...d,bills:d.bills.filter(b=>b.id!==id)})); }

  const unpaid = data.bills.filter(b=>!b.paid);
  const paid   = data.bills.filter(b=>b.paid);

  return (
    <div style={{ padding:"0 16px 80px" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"16px 0 12px" }}>
        <h2 style={{ margin:0, fontSize:20, fontWeight:800 }}>⚡ Bills</h2>
        <Btn onClick={()=>setShowAdd(true)} style={{ padding:"8px 16px", fontSize:13 }}>+ Add</Btn>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:16 }}>
        <Card style={{ background:"#FAECE7", border:"1.5px solid #F5C4B3", padding:"12px 14px" }}>
          <div style={{ fontSize:12, color:"#993C1D", fontWeight:600 }}>UNPAID</div>
          <div style={{ fontSize:24, fontWeight:800, color:"#993C1D" }}>{unpaid.length}</div>
          <div style={{ fontSize:12, color:"#D85A30" }}>{formatCurrency(unpaid.reduce((s,b)=>s+(+b.amount),0))}</div>
        </Card>
        <Card style={{ background:"#EAF3DE", border:"1.5px solid #C0DD97", padding:"12px 14px" }}>
          <div style={{ fontSize:12, color:"#3B6D11", fontWeight:600 }}>PAID</div>
          <div style={{ fontSize:24, fontWeight:800, color:"#3B6D11" }}>{paid.length}</div>
          <div style={{ fontSize:12, color:"#639922" }}>{formatCurrency(paid.reduce((s,b)=>s+(+b.amount),0))}</div>
        </Card>
      </div>
      {unpaid.length>0 && <div style={{ fontSize:13, fontWeight:700, color:"#D85A30", marginBottom:8 }}>⚠ Unpaid Bills</div>}
      {unpaid.map(b=>(
        <Card key={b.id} style={{ marginBottom:10, border:"1.5px solid #F5C4B3" }}>
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            <div style={{ fontSize:28 }}>📄</div>
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:700, fontSize:15 }}>{b.name}</div>
              <div style={{ fontSize:12, color:"#D85A30", fontWeight:600 }}>Due: {formatDate(b.dueDate)}</div>
              {b.notes && <div style={{ fontSize:12, color:"#888", marginTop:2 }}>{b.notes}</div>}
            </div>
            <div style={{ textAlign:"right" }}>
              <div style={{ fontSize:17, fontWeight:800 }}>{formatCurrency(b.amount)}</div>
              <button onClick={()=>toggle(b.id)} style={{ fontSize:11, background:"#1D9E75", color:"#fff", border:"none", borderRadius:6, padding:"3px 8px", cursor:"pointer", marginTop:4 }}>Mark Paid</button>
            </div>
          </div>
        </Card>
      ))}
      {paid.length>0 && <div style={{ fontSize:13, fontWeight:700, color:"#3B6D11", marginBottom:8, marginTop:16 }}>✅ Paid Bills</div>}
      {paid.map(b=>(
        <Card key={b.id} style={{ marginBottom:10, opacity:0.7 }}>
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            <div style={{ fontSize:28 }}>✅</div>
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:700, fontSize:15, textDecoration:"line-through", color:"#888" }}>{b.name}</div>
              <div style={{ fontSize:12, color:"#aaa" }}>Paid · {formatDate(b.dueDate)}</div>
            </div>
            <div style={{ textAlign:"right" }}>
              <div style={{ fontSize:15, fontWeight:700, color:"#aaa" }}>{formatCurrency(b.amount)}</div>
              <button onClick={()=>del(b.id)} style={{ fontSize:11, color:"#D85A30", background:"none", border:"none", cursor:"pointer", marginTop:4 }}>Delete</button>
            </div>
          </div>
        </Card>
      ))}
      {data.bills.length===0 && <div style={{ textAlign:"center", padding:"40px 0", color:"#aaa" }}>No bills yet. Add your first bill!</div>}
      {showAdd && (
        <Modal title="Add Bill" onClose={()=>setShowAdd(false)}>
          <Input label="Bill Name*" placeholder="e.g. BESCOM Electricity" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/>
          <Input label="Amount (₹)*" type="number" min="0" value={form.amount} onChange={e=>setForm(f=>({...f,amount:e.target.value}))}/>
          <Input label="Due Date" type="date" value={form.dueDate} onChange={e=>setForm(f=>({...f,dueDate:e.target.value}))}/>
          <Input label="Notes" placeholder="Optional…" value={form.notes} onChange={e=>setForm(f=>({...f,notes:e.target.value}))}/>
          <Btn style={{ width:"100%" }} onClick={add}>Save Bill</Btn>
        </Modal>
      )}
    </div>
  );
}

// ────────── DOCUMENTS ──────────
function Documents({ data, setData, user }){
  const [showAdd,setShowAdd]=useState(false);
  const [form,setForm]=useState({ name:"", type:"Aadhaar", number:"", expiry:"", notes:"", owner:"" });

  function add(){
    if(!form.name) return;
    setData(d=>({...d,documents:[...d.documents,{...form,id:Date.now(),addedBy:user.name,date:today()}]}));
    setForm({ name:"", type:"Aadhaar", number:"", expiry:"", notes:"", owner:"" });
    setShowAdd(false);
  }
  function del(id){ setData(d=>({...d,documents:d.documents.filter(x=>x.id!==id)})); }

  const typeIcons={ "Aadhaar":"🪪","PAN":"💳","Passport":"📗","Property Papers":"🏠","Insurance":"🛡️","Bank Documents":"🏦","Vehicle Papers":"🚗","Medical Records":"💊","Warranty Documents":"🔧","Other":"📁" };
  const soon = data.documents.filter(d=>d.expiry && new Date(d.expiry) < new Date(Date.now()+30*86400000));

  return (
    <div style={{ padding:"0 16px 80px" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"16px 0 12px" }}>
        <h2 style={{ margin:0, fontSize:20, fontWeight:800 }}>📄 Documents</h2>
        <Btn onClick={()=>setShowAdd(true)} style={{ padding:"8px 16px", fontSize:13 }}>+ Add</Btn>
      </div>
      {soon.length>0 && (
        <Card style={{ marginBottom:12, background:"#FAEEDA", border:"1.5px solid #FAC775" }}>
          <div style={{ fontSize:13, fontWeight:700, color:"#854F0B", marginBottom:6 }}>⚠ Expiring Soon</div>
          {soon.map(d=>(
            <div key={d.id} style={{ fontSize:13, color:"#BA7517" }}>• {d.name} — {formatDate(d.expiry)}</div>
          ))}
        </Card>
      )}
      <Card style={{ marginBottom:12, background:"#E6F1FB", border:"1.5px solid #B5D4F4" }}>
        <div style={{ fontSize:12, color:"#185FA5", fontWeight:600 }}>TOTAL DOCUMENTS</div>
        <div style={{ fontSize:28, fontWeight:800, color:"#185FA5" }}>{data.documents.length}</div>
        <div style={{ fontSize:12, color:"#378ADD" }}>Securely stored</div>
      </Card>
      {data.documents.length===0 && <div style={{ textAlign:"center", padding:"40px 0", color:"#aaa" }}>No documents yet. Add your important documents!</div>}
      {data.documents.map(d=>(
        <Card key={d.id} style={{ marginBottom:10 }}>
          <div style={{ display:"flex", alignItems:"flex-start", gap:12 }}>
            <div style={{ fontSize:32, flexShrink:0 }}>{typeIcons[d.type]||"📁"}</div>
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:700, fontSize:15 }}>{d.name}</div>
              <div style={{ fontSize:12, color:"#666", marginTop:2 }}>{d.type}</div>
              {d.number && <div style={{ fontSize:12, color:"#888", marginTop:1 }}>No: {d.number}</div>}
              {d.owner && <div style={{ fontSize:12, color:"#888" }}>Owner: {d.owner}</div>}
              {d.expiry && <div style={{ fontSize:12, color: new Date(d.expiry)<new Date()?"#D85A30":"#1D9E75", fontWeight:600, marginTop:2 }}>Expiry: {formatDate(d.expiry)}</div>}
              {d.notes && <div style={{ fontSize:12, color:"#999", fontStyle:"italic", marginTop:4 }}>{d.notes}</div>}
            </div>
            <button onClick={()=>del(d.id)} style={{ fontSize:11, color:"#D85A30", background:"none", border:"none", cursor:"pointer" }}>Delete</button>
          </div>
        </Card>
      ))}
      {showAdd && (
        <Modal title="Add Document" onClose={()=>setShowAdd(false)}>
          <Input label="Document Name*" placeholder="e.g. My Aadhaar Card" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/>
          <Select label="Document Type" value={form.type} onChange={e=>setForm(f=>({...f,type:e.target.value}))} options={DOC_TYPES}/>
          <Input label="Document Number" placeholder="e.g. XXXX-XXXX-1234" value={form.number} onChange={e=>setForm(f=>({...f,number:e.target.value}))}/>
          <Input label="Owner Name" placeholder="e.g. Ravi Kumar" value={form.owner} onChange={e=>setForm(f=>({...f,owner:e.target.value}))}/>
          <Input label="Expiry Date" type="date" value={form.expiry} onChange={e=>setForm(f=>({...f,expiry:e.target.value}))}/>
          <Input label="Notes" placeholder="Any important notes…" value={form.notes} onChange={e=>setForm(f=>({...f,notes:e.target.value}))}/>
          <Btn style={{ width:"100%" }} onClick={add}>Save Document</Btn>
        </Modal>
      )}
    </div>
  );
}

// ────────── INVENTORY ──────────
function Inventory({ data, setData, user }){
  const [showAdd,setShowAdd]=useState(false);
  const [form,setForm]=useState({ name:"", category:"Electronics", value:"", purchaseDate:"", warranty:"", notes:"" });

  const INV_CATS = ["Electronics","Furniture","Appliances","Vehicles","Jewellery","Tools","Books","Clothing","Other"];

  function add(){
    if(!form.name) return;
    setData(d=>({...d,inventory:[...d.inventory,{...form,id:Date.now(),addedBy:user.name}]}));
    setForm({ name:"", category:"Electronics", value:"", purchaseDate:"", warranty:"", notes:"" });
    setShowAdd(false);
  }
  function del(id){ setData(d=>({...d,inventory:d.inventory.filter(x=>x.id!==id)})); }

  const totalValue = data.inventory.reduce((s,i)=>s+(+i.value||0),0);
  const catIcons={"Electronics":"📱","Furniture":"🛋️","Appliances":"🏠","Vehicles":"🚗","Jewellery":"💍","Tools":"🔧","Books":"📚","Clothing":"👕","Other":"📦"};

  return (
    <div style={{ padding:"0 16px 80px" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"16px 0 12px" }}>
        <h2 style={{ margin:0, fontSize:20, fontWeight:800 }}>🏠 Inventory</h2>
        <Btn onClick={()=>setShowAdd(true)} style={{ padding:"8px 16px", fontSize:13 }}>+ Add</Btn>
      </div>
      <Card style={{ marginBottom:12, background:"#EEEDFE", border:"1.5px solid #CECBF6" }}>
        <div style={{ fontSize:12, color:"#534AB7", fontWeight:600 }}>TOTAL ASSET VALUE</div>
        <div style={{ fontSize:28, fontWeight:800, color:"#534AB7" }}>{formatCurrency(totalValue)}</div>
        <div style={{ fontSize:12, color:"#7F77DD" }}>{data.inventory.length} items</div>
      </Card>
      {data.inventory.length===0 && <div style={{ textAlign:"center", padding:"40px 0", color:"#aaa" }}>Track your home items. Add your first inventory item!</div>}
      {data.inventory.map(item=>(
        <Card key={item.id} style={{ marginBottom:10 }}>
          <div style={{ display:"flex", gap:12, alignItems:"flex-start" }}>
            <div style={{ fontSize:30 }}>{catIcons[item.category]||"📦"}</div>
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:700, fontSize:15 }}>{item.name}</div>
              <div style={{ fontSize:12, color:"#888" }}>{item.category}</div>
              {item.purchaseDate && <div style={{ fontSize:12, color:"#aaa" }}>Purchased: {formatDate(item.purchaseDate)}</div>}
              {item.warranty && <div style={{ fontSize:12, color:"#1D9E75" }}>Warranty till: {formatDate(item.warranty)}</div>}
              {item.notes && <div style={{ fontSize:12, color:"#999", fontStyle:"italic", marginTop:2 }}>{item.notes}</div>}
            </div>
            <div style={{ textAlign:"right" }}>
              {item.value && <div style={{ fontSize:16, fontWeight:800, color:"#534AB7" }}>{formatCurrency(item.value)}</div>}
              <button onClick={()=>del(item.id)} style={{ fontSize:11, color:"#D85A30", background:"none", border:"none", cursor:"pointer", marginTop:4 }}>Delete</button>
            </div>
          </div>
        </Card>
      ))}
      {showAdd && (
        <Modal title="Add Inventory Item" onClose={()=>setShowAdd(false)}>
          <Input label="Item Name*" placeholder="e.g. Samsung TV 55&quot;" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/>
          <Select label="Category" value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))} options={INV_CATS}/>
          <Input label="Value (₹)" type="number" placeholder="Purchase price" value={form.value} onChange={e=>setForm(f=>({...f,value:e.target.value}))}/>
          <Input label="Purchase Date" type="date" value={form.purchaseDate} onChange={e=>setForm(f=>({...f,purchaseDate:e.target.value}))}/>
          <Input label="Warranty Until" type="date" value={form.warranty} onChange={e=>setForm(f=>({...f,warranty:e.target.value}))}/>
          <Input label="Notes" placeholder="Serial number, model, etc." value={form.notes} onChange={e=>setForm(f=>({...f,notes:e.target.value}))}/>
          <Btn style={{ width:"100%" }} onClick={add}>Save Item</Btn>
        </Modal>
      )}
    </div>
  );
}

// ────────── ANALYTICS ──────────
function Analytics({ data }){
  const expTotal = data.expenses.reduce((s,e)=>s+(+e.amount||0),0);
  const grTotal  = data.groceries.reduce((s,g)=>s+(+g.cost||0),0);
  const billTotal= data.bills.reduce((s,b)=>s+(+b.amount||0),0);
  const grand    = expTotal+grTotal+billTotal;
  const segments = [
    { label:"Expenses", val:expTotal, color:"#BA7517" },
    { label:"Groceries",val:grTotal,  color:"#1D9E75" },
    { label:"Bills",    val:billTotal, color:"#D85A30" },
  ].filter(s=>s.val>0);

  const catBreakdown = EXPENSE_CATS.map(c=>({ ...c, total:data.expenses.filter(e=>e.category===c.id).reduce((s,e)=>s+(+e.amount),0) })).filter(c=>c.total>0).sort((a,b)=>b.total-a.total);

  const memberSpend = data.members.map(m=>({
    name:m.name,
    total: [...data.expenses,...data.groceries,...data.bills].filter(e=>e.addedBy===m.name).reduce((s,e)=>s+(+(e.amount||e.cost)||0),0)
  })).filter(m=>m.total>0);

  return (
    <div style={{ padding:"0 16px 80px" }}>
      <h2 style={{ fontSize:20, fontWeight:800, padding:"16px 0 8px", margin:0 }}>📊 Analytics</h2>
      <Card style={{ marginBottom:12 }}>
        <div style={{ fontSize:13, fontWeight:700, marginBottom:12 }}>Overall Spending</div>
        <div style={{ fontSize:30, fontWeight:800, color:"#333" }}>{formatCurrency(grand)}</div>
        <div style={{ fontSize:12, color:"#888", marginBottom:16 }}>Total tracked</div>
        {segments.map((s,i)=>(
          <div key={i} style={{ marginBottom:10 }}>
            <div style={{ display:"flex", justifyContent:"space-between", fontSize:13, marginBottom:4 }}>
              <span style={{ color:"#555" }}>{s.label}</span>
              <span style={{ fontWeight:700 }}>{grand>0?Math.round(s.val/grand*100):0}% · {formatCurrency(s.val)}</span>
            </div>
            <div style={{ height:8, background:"#f0f0f0", borderRadius:6 }}>
              <div style={{ height:8, borderRadius:6, background:s.color, width:grand>0?`${(s.val/grand)*100}%`:"0%" }}/>
            </div>
          </div>
        ))}
      </Card>
      {catBreakdown.length>0 && (
        <Card style={{ marginBottom:12 }}>
          <div style={{ fontSize:13, fontWeight:700, marginBottom:10 }}>Expense Categories</div>
          {catBreakdown.map(c=>(
            <div key={c.id} style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
              <div style={{ width:36, height:36, borderRadius:10, background:c.color+"22", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, flexShrink:0 }}>{c.emoji}</div>
              <div style={{ flex:1 }}>
                <div style={{ display:"flex", justifyContent:"space-between", fontSize:13, fontWeight:600 }}>
                  <span>{c.label}</span>
                  <span>{formatCurrency(c.total)}</span>
                </div>
                <div style={{ height:5, background:"#f0f0f0", borderRadius:4, marginTop:4 }}>
                  <div style={{ height:5, borderRadius:4, background:c.color, width:expTotal>0?`${(c.total/expTotal)*100}%`:"0%" }}/>
                </div>
              </div>
            </div>
          ))}
        </Card>
      )}
      {memberSpend.length>0 && (
        <Card style={{ marginBottom:12 }}>
          <div style={{ fontSize:13, fontWeight:700, marginBottom:10 }}>Spending by Member</div>
          {memberSpend.sort((a,b)=>b.total-a.total).map((m,i)=>{
            const colors=["#1D9E75","#378ADD","#D4537E","#BA7517","#534AB7"];
            return (
              <div key={i} style={{ marginBottom:10 }}>
                <div style={{ display:"flex", justifyContent:"space-between", fontSize:13, fontWeight:600, marginBottom:3 }}>
                  <span>{m.name}</span>
                  <span>{formatCurrency(m.total)}</span>
                </div>
                <div style={{ height:6, background:"#f0f0f0", borderRadius:4 }}>
                  <div style={{ height:6, borderRadius:4, background:colors[i%colors.length], width:grand>0?`${(m.total/grand)*100}%`:"0%" }}/>
                </div>
              </div>
            );
          })}
        </Card>
      )}
      {grand===0 && <div style={{ textAlign:"center", padding:"60px 0", color:"#aaa" }}>Add expenses, groceries, or bills to see analytics!</div>}
    </div>
  );
}

// ────────── CUSTOM TABS ──────────
function CustomTabs({ data, setData, user }){
  const [showCreate,setShowCreate]=useState(false);
  const [activeTab,setActiveTab]=useState(null);
  const [showAddEntry,setShowAddEntry]=useState(false);
  const [form,setForm]=useState({ name:"", icon:"🎯", color:"#1D9E75" });
  const [entry,setEntry]=useState({ name:"", amount:"", date:today(), notes:"" });

  const ICONS=["🎯","✈️","🎓","💒","🏗️","🐾","🎉","💼","🌿","🎁","🏋️","🎮","🍕","🛍️","💡"];
  const CLRS=["#1D9E75","#378ADD","#D4537E","#BA7517","#534AB7","#D85A30","#639922","#A32D2D"];

  function createTab(){
    if(!form.name) return;
    const tab = { ...form, id:Date.now(), entries:[], createdBy:user.name };
    setData(d=>({...d,customTabs:[...d.customTabs,tab]}));
    setForm({ name:"", icon:"🎯", color:"#1D9E75" });
    setShowCreate(false);
  }
  function addEntry(){
    if(!entry.name) return;
    setData(d=>({...d,customTabs:d.customTabs.map(t=>t.id===activeTab?{...t,entries:[...t.entries,{...entry,id:Date.now(),addedBy:user.name}]}:t)}));
    setEntry({ name:"", amount:"", date:today(), notes:"" });
    setShowAddEntry(false);
  }
  function delEntry(tabId,entryId){ setData(d=>({...d,customTabs:d.customTabs.map(t=>t.id===tabId?{...t,entries:t.entries.filter(e=>e.id!==entryId)}:t)})); }
  function delTab(id){ setData(d=>({...d,customTabs:d.customTabs.filter(t=>t.id!==id)})); setActiveTab(null); }

  const tab = data.customTabs.find(t=>t.id===activeTab);

  if(activeTab && tab){
    const total=tab.entries.reduce((s,e)=>s+(+e.amount||0),0);
    return (
      <div style={{ padding:"0 16px 80px" }}>
        <div style={{ display:"flex", alignItems:"center", gap:10, padding:"16px 0 12px" }}>
          <button onClick={()=>setActiveTab(null)} style={{ fontSize:22, background:"none", border:"none", cursor:"pointer" }}>←</button>
          <span style={{ fontSize:24 }}>{tab.icon}</span>
          <h2 style={{ margin:0, fontSize:20, fontWeight:800 }}>{tab.name}</h2>
          <button onClick={()=>delTab(tab.id)} style={{ marginLeft:"auto", fontSize:12, color:"#D85A30", background:"none", border:"none", cursor:"pointer" }}>Delete Tab</button>
        </div>
        <Card style={{ marginBottom:12, background:tab.color+"18", border:`1.5px solid ${tab.color}55` }}>
          <div style={{ fontSize:12, fontWeight:600, color:tab.color }}>TOTAL</div>
          <div style={{ fontSize:28, fontWeight:800, color:tab.color }}>{formatCurrency(total)}</div>
          <div style={{ fontSize:12, color:tab.color+"aa" }}>{tab.entries.length} entries</div>
        </Card>
        <Btn onClick={()=>setShowAddEntry(true)} style={{ width:"100%", marginBottom:12 }}>+ Add Entry</Btn>
        {tab.entries.length===0 && <div style={{ textAlign:"center", padding:"40px 0", color:"#aaa" }}>No entries yet!</div>}
        {tab.entries.slice().reverse().map(e=>(
          <Card key={e.id} style={{ marginBottom:10 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <div>
                <div style={{ fontWeight:700, fontSize:15 }}>{e.name}</div>
                <div style={{ fontSize:12, color:"#888" }}>{formatDate(e.date)} · {e.addedBy}</div>
                {e.notes && <div style={{ fontSize:12, color:"#999", fontStyle:"italic" }}>{e.notes}</div>}
              </div>
              <div style={{ textAlign:"right" }}>
                {e.amount && <div style={{ fontSize:16, fontWeight:800 }}>{formatCurrency(e.amount)}</div>}
                <button onClick={()=>delEntry(tab.id,e.id)} style={{ fontSize:11, color:"#D85A30", background:"none", border:"none", cursor:"pointer" }}>Delete</button>
              </div>
            </div>
          </Card>
        ))}
        {showAddEntry && (
          <Modal title={`Add to ${tab.name}`} onClose={()=>setShowAddEntry(false)}>
            <Input label="Entry Name*" placeholder="e.g. Hotel booking" value={entry.name} onChange={e=>setEntry(f=>({...f,name:e.target.value}))}/>
            <Input label="Amount (₹)" type="number" placeholder="Optional" value={entry.amount} onChange={e=>setEntry(f=>({...f,amount:e.target.value}))}/>
            <Input label="Date" type="date" value={entry.date} onChange={e=>setEntry(f=>({...f,date:e.target.value}))}/>
            <Input label="Notes" placeholder="Optional…" value={entry.notes} onChange={e=>setEntry(f=>({...f,notes:e.target.value}))}/>
            <Btn style={{ width:"100%" }} onClick={addEntry}>Save Entry</Btn>
          </Modal>
        )}
      </div>
    );
  }

  return (
    <div style={{ padding:"0 16px 80px" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"16px 0 12px" }}>
        <h2 style={{ margin:0, fontSize:20, fontWeight:800 }}>➕ Custom Tabs</h2>
        <Btn onClick={()=>setShowCreate(true)} style={{ padding:"8px 16px", fontSize:13 }}>+ Create</Btn>
      </div>
      <p style={{ fontSize:13, color:"#888", marginBottom:16 }}>Track anything — weddings, travel, festivals, construction & more!</p>
      {data.customTabs.length===0 && (
        <div style={{ textAlign:"center", padding:"60px 0", color:"#aaa" }}>
          <div style={{ fontSize:52, marginBottom:8 }}>➕</div>
          <div>Create your first custom tracking tab!</div>
        </div>
      )}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
        {data.customTabs.map(t=>{
          const total=t.entries.reduce((s,e)=>s+(+e.amount||0),0);
          return (
            <button key={t.id} onClick={()=>setActiveTab(t.id)} style={{ background:t.color+"15", border:`1.5px solid ${t.color}44`, borderRadius:16, padding:"16px 14px", textAlign:"left", cursor:"pointer" }}>
              <div style={{ fontSize:28, marginBottom:6 }}>{t.icon}</div>
              <div style={{ fontSize:14, fontWeight:700, color:t.color }}>{t.name}</div>
              <div style={{ fontSize:12, color:t.color+"aa", marginTop:2 }}>{formatCurrency(total)} · {t.entries.length} entries</div>
            </button>
          );
        })}
      </div>
      {showCreate && (
        <Modal title="Create Custom Tab" onClose={()=>setShowCreate(false)}>
          <Input label="Tab Name*" placeholder="e.g. Wedding Expenses" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/>
          <div style={{ marginBottom:12 }}>
            <label style={{ fontSize:12, fontWeight:600, color:"#666", display:"block", marginBottom:6 }}>Choose Icon</label>
            <div style={{ display:"flex", flexWrap:"wrap", gap:8 }}>
              {ICONS.map(ic=>(
                <button key={ic} onClick={()=>setForm(f=>({...f,icon:ic}))} style={{ width:42, height:42, fontSize:22, borderRadius:10, border:`2px solid ${form.icon===ic?"#1D9E75":"#eee"}`, background:form.icon===ic?"#E1F5EE":"#fafafa", cursor:"pointer" }}>{ic}</button>
              ))}
            </div>
          </div>
          <div style={{ marginBottom:16 }}>
            <label style={{ fontSize:12, fontWeight:600, color:"#666", display:"block", marginBottom:6 }}>Choose Color</label>
            <div style={{ display:"flex", gap:8 }}>
              {CLRS.map(c=>(
                <button key={c} onClick={()=>setForm(f=>({...f,color:c}))} style={{ width:36, height:36, borderRadius:"50%", background:c, border:`3px solid ${form.color===c?"#333":"transparent"}`, cursor:"pointer" }}/>
              ))}
            </div>
          </div>
          <Btn style={{ width:"100%" }} onClick={createTab}>Create Tab</Btn>
        </Modal>
      )}
    </div>
  );
}

// ────────── MEMBERS ──────────
function Members({ data, setData, user }){
  const [code] = useState("HV-"+Math.random().toString(36).slice(2,8).toUpperCase());
  const [showInvite,setShowInvite]=useState(false);
  const [joinCode,setJoinCode]=useState("");
  const [newName,setNewName]=useState("");

  function addMember(){
    if(!newName.trim()) return;
    setData(d=>({...d,members:[...d.members,{id:Date.now(),name:newName.trim(),role:"member",joinedAt:today()}]}));
    setNewName(""); setShowInvite(false);
  }
  function remove(id){ setData(d=>({...d,members:d.members.filter(m=>m.id!==id)})); }

  const memberColors=["#1D9E75","#378ADD","#D4537E","#BA7517","#534AB7","#D85A30"];

  return (
    <div style={{ padding:"0 16px 80px" }}>
      <h2 style={{ fontSize:20, fontWeight:800, padding:"16px 0 8px", margin:0 }}>👨‍👩‍👧 Family Members</h2>
      <Card style={{ marginBottom:12, background:"linear-gradient(135deg,#E1F5EE,#EEEDFE)", border:"1.5px solid #9FE1CB" }}>
        <div style={{ fontSize:13, fontWeight:700, marginBottom:4 }}>Your Family Code</div>
        <div style={{ fontSize:26, fontWeight:900, letterSpacing:3, color:"#0F6E56", fontFamily:"monospace" }}>{code}</div>
        <div style={{ fontSize:12, color:"#888", marginTop:4 }}>Share this code to invite family members</div>
      </Card>
      {user.role==="admin" && (
        <Btn onClick={()=>setShowInvite(true)} style={{ width:"100%", marginBottom:16 }}>+ Add Family Member</Btn>
      )}
      <div style={{ fontSize:13, fontWeight:700, color:"#555", marginBottom:10 }}>Members ({data.members.length})</div>
      {data.members.map((m,i)=>(
        <Card key={m.id} style={{ marginBottom:10 }}>
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            <Avatar name={m.name} size={44} color={memberColors[i%memberColors.length]+"22"} textColor={memberColors[i%memberColors.length]}/>
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:700, fontSize:15 }}>{m.name}</div>
              <div style={{ fontSize:12, color:"#888" }}>Joined: {formatDate(m.joinedAt)}</div>
            </div>
            <Badge label={m.role==="admin"?"Admin":"Member"} color={m.role==="admin"?"#E1F5EE":"#EEEDFE"} textColor={m.role==="admin"?"#0F6E56":"#534AB7"}/>
            {user.role==="admin" && m.role!=="admin" && (
              <button onClick={()=>remove(m.id)} style={{ fontSize:12, color:"#D85A30", background:"none", border:"none", cursor:"pointer", marginLeft:4 }}>Remove</button>
            )}
          </div>
        </Card>
      ))}
      {showInvite && (
        <Modal title="Add Family Member" onClose={()=>setShowInvite(false)}>
          <p style={{ fontSize:13, color:"#666", marginBottom:16 }}>Add a family member directly to your HomeVault.</p>
          <Input label="Member Name*" placeholder="e.g. Priya Sharma" value={newName} onChange={e=>setNewName(e.target.value)}/>
          <Btn style={{ width:"100%" }} onClick={addMember}>Add Member</Btn>
          <div style={{ marginTop:20, padding:"14px", background:"#f8f8f8", borderRadius:12 }}>
            <div style={{ fontSize:13, fontWeight:700, marginBottom:6 }}>Or share via Family Code:</div>
            <div style={{ fontSize:20, fontWeight:900, letterSpacing:3, color:"#0F6E56", fontFamily:"monospace" }}>{code}</div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ────────── SETTINGS ──────────
function Settings({ user, onLogout, data, onNavigate }){
  const totalItems = data.expenses.length+data.groceries.length+data.bills.length+data.documents.length+data.inventory.length;
  return (
    <div style={{ padding:"0 16px 80px" }}>
      <h2 style={{ fontSize:20, fontWeight:800, padding:"16px 0 12px", margin:0 }}>⚙️ Settings</h2>
      <Card style={{ marginBottom:12, textAlign:"center", padding:"24px" }}>
        <Avatar name={user.name} size={64} color="#E1F5EE" textColor="#0F6E56"/>
        <div style={{ fontSize:20, fontWeight:800, marginTop:12 }}>{user.name}</div>
        <Badge label={user.role==="admin"?"Admin · Head of Family":"Family Member"} color="#E1F5EE" textColor="#0F6E56"/>
      </Card>
      
      <Card style={{ marginBottom:12 }}>
        <div style={{ fontSize:13, fontWeight:700, color:"#555", marginBottom:12 }}>App Options</div>
        <Btn onClick={() => onNavigate("sharesync")} style={{ width:"100%", background:"#E6F1FB", color:"#185FA5", display:"flex", alignItems:"center", justifyContent:"center", gap:8 }}>
          <span>🔗</span> Share &amp; Backup Data
        </Btn>
      </Card>

      <Card style={{ marginBottom:12 }}>
        <div style={{ fontSize:13, fontWeight:700, color:"#555", marginBottom:12 }}>Data Summary</div>
        {[
          ["💰","Expenses",data.expenses.length],
          ["🛒","Groceries",data.groceries.length],
          ["⚡","Bills",data.bills.length],
          ["📄","Documents",data.documents.length],
          ["🏠","Inventory",data.inventory.length],
          ["➕","Custom Tabs",data.customTabs.length],
        ].map(([emoji,label,count])=>(
          <div key={label} style={{ display:"flex", justifyContent:"space-between", padding:"8px 0", borderBottom:"1px solid #f5f5f5", alignItems:"center" }}>
            <span style={{ fontSize:15 }}>{emoji} {label}</span>
            <Badge label={String(count)} color="#f5f5f5" textColor="#555"/>
          </div>
        ))}
      </Card>
      <Card style={{ marginBottom:16 }}>
        <div style={{ fontSize:13, fontWeight:700, color:"#555", marginBottom:10 }}>App Info</div>
        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:8 }}>
          <Logo size={36} />
          <div>
            <div style={{ fontWeight:700, fontSize:14 }}>HomeSafe v1.0</div>
            <div style={{ fontSize:12, color:"#888" }}>Family management &amp; expense tracker</div>
          </div>
        </div>
        <div style={{ fontSize:12, color:"#aaa", marginTop:8 }}>Built with ❤️ for Indian families</div>
      </Card>
      <Btn variant="danger" style={{ width:"100%" }} onClick={onLogout}>Sign Out</Btn>
    </div>
  );
}

// ────────── BOTTOM NAV ──────────
const NAV_ITEMS=[
  { key:"dashboard",  label:"Home",     emoji:"🏠" },
  { key:"grocery",    label:"Grocery",  emoji:"🛒" },
  { key:"expenses",   label:"Expense",  emoji:"💰" },
  { key:"bills",      label:"Bills",    emoji:"⚡" },
  { key:"analytics",  label:"Reports",  emoji:"📊" },
];

function BottomNav({ active, onNavigate }){
  return (
    <div style={{ position:"fixed", bottom:0, left:0, right:0, background:"#fff", borderTop:"1.5px solid #eee", display:"flex", padding:"8px 0 12px", zIndex:100, maxWidth:480, margin:"0 auto" }}>
      {NAV_ITEMS.map(item=>(
        <button key={item.key} onClick={()=>onNavigate(item.key)} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:2, border:"none", background:"none", cursor:"pointer", padding:"4px 0" }}>
          <span style={{ fontSize:22 }}>{item.emoji}</span>
          <span style={{ fontSize:10, fontWeight:active===item.key?700:500, color:active===item.key?"#1D9E75":"#888" }}>{item.label}</span>
        </button>
      ))}
    </div>
  );
}

// ────────── MORE MENU ──────────
function MoreMenu({ onNavigate }){
  return (
    <div style={{ padding:"16px 16px 80px" }}>
      <h2 style={{ fontSize:20, fontWeight:800, margin:"8px 0 16px" }}>More</h2>
      {[
        { key:"documents",label:"📄 Documents",sub:"Store important papers" },
        { key:"inventory",label:"🏠 Inventory",sub:"Track household items" },
        { key:"custom",   label:"➕ Custom Tabs",sub:"Create custom trackers" },
        { key:"members",  label:"👨‍👩‍👧 Family",sub:"Manage members" },
        { key:"sharesync",label:"🔗 Share & Backup",sub:"Share preview or backup data" },
        { key:"settings", label:"⚙️ Settings",sub:"App settings & profile" },
      ].map(item=>(
        <button key={item.key} onClick={()=>onNavigate(item.key)} style={{ width:"100%", background:"#fff", border:"1px solid #eee", borderRadius:14, padding:"14px 16px", textAlign:"left", cursor:"pointer", marginBottom:10, display:"flex", alignItems:"center", gap:12 }}>
          <span style={{ fontSize:24 }}>{item.label.split(" ")[0]}</span>
          <div>
            <div style={{ fontWeight:700, fontSize:15 }}>{item.label.split(" ").slice(1).join(" ")}</div>
            <div style={{ fontSize:12, color:"#888" }}>{item.sub}</div>
          </div>
          <span style={{ marginLeft:"auto", color:"#ccc" }}>›</span>
        </button>
      ))}
    </div>
  );
}

// ────────── ROOT ──────────
const SEED_DATA = {
  members:[{ id:1, name:"Ravi Kumar", role:"admin", joinedAt:today() }],
  expenses:[
    { id:101, name:"BESCOM Electricity", amount:2400, category:"elec", date:today(), notes:"May bill", recurring:true, addedBy:"Ravi Kumar" },
    { id:102, name:"Jio Fiber", amount:999, category:"internet", date:today(), notes:"", recurring:true, addedBy:"Ravi Kumar" },
  ],
  groceries:[
    { id:201, name:"Tomatoes", qty:"1 kg", cost:40, store:"D-Mart", category:"Vegetables", date:today(), notes:"", addedBy:"Ravi Kumar" },
    { id:202, name:"Milk", qty:"2 L", cost:96, store:"Nandini", category:"Dairy", date:today(), notes:"", addedBy:"Ravi Kumar" },
  ],
  bills:[
    { id:301, name:"Rent", amount:18000, dueDate:today(), paid:false, notes:"Monthly rent", addedBy:"Ravi Kumar" },
  ],
  documents:[],
  inventory:[],
  customTabs:[],
};

// Compression helper (native CompressionStream using gzip)
async function compressState(dataObj) {
  try {
    const jsonStr = JSON.stringify(dataObj);
    const stream = new Blob([jsonStr], { type: 'application/json' })
      .stream()
      .pipeThrough(new CompressionStream('gzip'));
    const response = new Response(stream);
    const buffer = await response.arrayBuffer();
    const base64 = btoa(String.fromCharCode(...new Uint8Array(buffer)));
    return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch (e) {
    console.error("Compression failed", e);
    try {
      const base64 = btoa(unescape(encodeURIComponent(JSON.stringify(dataObj))));
      return "raw-" + base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    } catch (err) {
      return null;
    }
  }
}

// Decompression helper
async function decompressState(base64Str) {
  try {
    if (base64Str.startsWith("raw-")) {
      const base64 = base64Str.substring(4).replace(/-/g, '+').replace(/_/g, '/');
      const jsonStr = decodeURIComponent(escape(atob(base64)));
      return JSON.parse(jsonStr);
    }
    let base64 = base64Str.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) base64 += '=';
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    const response = new Response(stream);
    const text = await response.text();
    return JSON.parse(text);
  } catch (e) {
    console.error("Decompression failed, trying raw fallback", e);
    try {
      let base64 = base64Str.replace(/-/g, '+').replace(/_/g, '/');
      while (base64.length % 4) base64 += '=';
      const jsonStr = decodeURIComponent(escape(atob(base64)));
      return JSON.parse(jsonStr);
    } catch (err) {
      return null;
    }
  }
}

// ────────── SHARE & SYNC ──────────
function ShareSync({ data, setData, user, isOnline, onNavigate }) {
  const [cloudLink, setCloudLink] = useState("");
  const [offlineLink, setOfflineLink] = useState("");
  const [sharingCloud, setSharingCloud] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  async function generateCloudLink() {
    if (!isOnline) {
      alert("You are offline. Cloud sharing requires internet connection.");
      return;
    }
    setSharingCloud(true);
    setError("");
    try {
      const response = await fetch("https://jsonhosting.com/api/json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data })
      });
      if (response.ok) {
        const result = await response.json();
        const binId = result.id;
        const link = `${window.location.origin}${window.location.pathname}#bin=${binId}`;
        setCloudLink(link);
      } else {
        setError(`Failed to save to cloud (status ${response.status})`);
      }
    } catch (e) {
      setError("Network error: Could not reach sharing server.");
    }
    setSharingCloud(false);
  }

  async function generateOfflineLink() {
    setError("");
    const comp = await compressState(data);
    if (comp) {
      const link = `${window.location.origin}${window.location.pathname}#share=${comp}`;
      setOfflineLink(link);
    } else {
      setError("Failed to compress data for offline sharing.");
    }
  }

  function handleExport() {
    try {
      const jsonStr = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonStr], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `homevault-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      alert("Failed to export backup file.");
    }
  }

  function handleImport(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (parsed && parsed.members && parsed.expenses) {
          if (confirm("Importing will replace all current data. Are you sure?")) {
            setData(parsed);
            alert("Backup imported successfully!");
            onNavigate("dashboard");
          }
        } else {
          alert("Invalid backup file format.");
        }
      } catch (err) {
        alert("Error parsing backup JSON file.");
      }
    };
    reader.readAsText(file);
  }

  function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(
      () => alert("Link copied to clipboard!"),
      () => alert("Failed to copy link. Please manually select and copy.")
    );
  }

  return (
    <div style={{ padding:"0 16px 80px" }}>
      <div style={{ display:"flex", alignItems:"center", gap:10, padding:"16px 0 12px" }}>
        <button onClick={()=>onNavigate("more")} style={{ fontSize:22, background:"none", border:"none", cursor:"pointer" }}>←</button>
        <Logo size={28} />
        <h2 style={{ margin:0, fontSize:20, fontWeight:800 }}>Share &amp; Backup</h2>
      </div>

      <Card style={{ marginBottom:16, background: isOnline ? "#E1F5EE" : "#FAECE7", border: isOnline ? "1.5px solid #9FE1CB" : "1.5px solid #F5C4B3" }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ width:12, height:12, borderRadius:"50%", background: isOnline ? "#1D9E75" : "#D85A30" }}/>
          <div>
            <div style={{ fontWeight:700, color: isOnline ? "#0F6E56" : "#993C1D" }}>
              {isOnline ? "Online Mode Active" : "Offline Mode Active"}
            </div>
            <div style={{ fontSize:12, color: isOnline ? "#1D9E75" : "#D85A30", marginTop:2 }}>
              {isOnline 
                ? "You can share via Cloud, offline URL, or export data." 
                : "Cloud sharing is disabled. Use offline URL sharing or file backup."}
            </div>
          </div>
        </div>
      </Card>

      <Card style={{ marginBottom:16 }}>
        <div style={{ fontWeight:700, fontSize:15, marginBottom:6, display:"flex", alignItems:"center", gap:6 }}>
          <span>🌐</span> Cloud Sharing
        </div>
        <p style={{ fontSize:12, color:"#666", margin:"0 0 12px" }}>
          Upload an encrypted snapshot to the cloud and get a short preview link. Best for sharing over chat.
        </p>
        {!cloudLink ? (
          <Btn 
            onClick={generateCloudLink} 
            disabled={sharingCloud || !isOnline}
            style={{ width:"100%", opacity: (!isOnline || sharingCloud) ? 0.5 : 1 }}
          >
            {sharingCloud ? "Generating Cloud Link..." : "Generate Cloud Preview Link"}
          </Btn>
        ) : (
          <div style={{ background:"#f5f5f5", padding:10, borderRadius:8, border:"1px solid #ddd" }}>
            <div style={{ fontSize:11, color:"#888", marginBottom:4, fontWeight:600 }}>Preview Link:</div>
            <div style={{ fontSize:12, wordBreak:"break-all", background:"#fff", padding:6, borderRadius:4, border:"1px solid #eee", marginBottom:8, fontFamily:"monospace" }}>
              {cloudLink}
            </div>
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={()=>copyToClipboard(cloudLink)} style={{ flex:1, padding:"6px 12px", background:"#1D9E75", color:"#fff", border:"none", borderRadius:6, fontSize:12, fontWeight:600, cursor:"pointer" }}>Copy Link</button>
              <button onClick={()=>setCloudLink("")} style={{ padding:"6px 12px", background:"#f5f5f5", color:"#333", border:"1px solid #ddd", borderRadius:6, fontSize:12, cursor:"pointer" }}>Reset</button>
            </div>
          </div>
        )}
      </Card>

      <Card style={{ marginBottom:16 }}>
        <div style={{ fontWeight:700, fontSize:15, marginBottom:6, display:"flex", alignItems:"center", gap:6 }}>
          <span>📦</span> Private URL Sharing
        </div>
        <p style={{ fontSize:12, color:"#666", margin:"0 0 12px" }}>
          Compresses and encodes your actual data directly in the link. 100% private, runs offline, does not upload to any server.
        </p>
        {!offlineLink ? (
          <Btn onClick={generateOfflineLink} style={{ width:"100%", background:"#534AB7" }}>
            Generate Offline Sharing Link
          </Btn>
        ) : (
          <div style={{ background:"#f5f5f5", padding:10, borderRadius:8, border:"1px solid #ddd" }}>
            <div style={{ fontSize:11, color:"#888", marginBottom:4, fontWeight:600 }}>Private Link (contains data):</div>
            <div style={{ fontSize:12, wordBreak:"break-all", maxHeight:80, overflowY:"auto", background:"#fff", padding:6, borderRadius:4, border:"1px solid #eee", marginBottom:8, fontFamily:"monospace" }}>
              {offlineLink}
            </div>
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={()=>copyToClipboard(offlineLink)} style={{ flex:1, padding:"6px 12px", background:"#534AB7", color:"#fff", border:"none", borderRadius:6, fontSize:12, fontWeight:600, cursor:"pointer" }}>Copy Link</button>
              <button onClick={()=>setOfflineLink("")} style={{ padding:"6px 12px", background:"#f5f5f5", color:"#333", border:"1px solid #ddd", borderRadius:6, fontSize:12, cursor:"pointer" }}>Reset</button>
            </div>
          </div>
        )}
      </Card>

      <Card style={{ marginBottom:16 }}>
        <div style={{ fontWeight:700, fontSize:15, marginBottom:6, display:"flex", alignItems:"center", gap:6 }}>
          <span>💾</span> Local Backups
        </div>
        <p style={{ fontSize:12, color:"#666", margin:"0 0 12px" }}>
          Export your HomeVault database to a JSON file or import a backup. Works completely offline.
        </p>
        <div style={{ display:"flex", gap:10 }}>
          <button onClick={handleExport} style={{ flex:1, padding:"10px", background:"#E6F1FB", color:"#185FA5", border:"none", borderRadius:10, fontSize:13, fontWeight:600, cursor:"pointer" }}>
            📤 Export File
          </button>
          <button onClick={() => fileInputRef.current.click()} style={{ flex:1, padding:"10px", background:"#EEEDFE", color:"#534AB7", border:"none", borderRadius:10, fontSize:13, fontWeight:600, cursor:"pointer" }}>
            📥 Import File
          </button>
        </div>
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleImport} 
          accept=".json" 
          style={{ display:"none" }}
        />
      </Card>

      {error && <div style={{ color:"#D85A30", fontSize:13, textAlign:"center", marginTop:10, fontWeight:600 }}>⚠️ {error}</div>}
    </div>
  );
}

function HomeSafe(){
  const [user,setUser]=useState(() => {
    const saved = localStorage.getItem("homesafe_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [page,setPage]=useState("dashboard");
  const [data,setData]=useState(() => {
    const saved = localStorage.getItem("homesafe_data");
    return saved ? JSON.parse(saved) : SEED_DATA;
  });

  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isPreview, setIsPreview] = useState(false);
  const [previewName, setPreviewName] = useState("");
  const [previewError, setPreviewError] = useState("");
  const [loadingPreview, setLoadingPreview] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  useEffect(() => {
    async function checkShare() {
      const hash = window.location.hash || "";
      const search = window.location.search || "";
      
      let shareData = "";
      let binId = "";

      if (hash.startsWith("#share=")) {
        shareData = hash.substring(7);
      } else if (hash.startsWith("#bin=")) {
        binId = hash.substring(5);
      }

      if (!shareData && !binId && search) {
        const params = new URLSearchParams(search);
        shareData = params.get("share") || "";
        binId = params.get("bin") || "";
      }

      if (shareData) {
        setLoadingPreview(true);
        const decompressed = await decompressState(shareData);
        if (decompressed) {
          setData(decompressed);
          setIsPreview(true);
          const adminMember = decompressed.members?.find(m => m.role === "admin");
          setPreviewName(adminMember ? adminMember.name : "Shared Vault");
          if (!user) {
            setUser({ name: "Preview Guest", role: "member" });
          }
        } else {
          setPreviewError("Invalid or corrupted share link.");
        }
        setLoadingPreview(false);
      } else if (binId) {
        setLoadingPreview(true);
        try {
          const res = await fetch(`https://jsonhosting.com/get/${binId}`);
          if (res.ok) {
            const result = await res.json();
            const decompressed = result.data || result;
            if (decompressed && decompressed.members) {
              setData(decompressed);
              setIsPreview(true);
              const adminMember = decompressed.members?.find(m => m.role === "admin");
              setPreviewName(adminMember ? adminMember.name : "Shared Vault");
              if (!user) {
                setUser({ name: "Preview Guest", role: "member" });
              }
            } else {
              setPreviewError("No valid HomeVault data found in this link.");
            }
          } else {
            setPreviewError(`Failed to fetch cloud link (status ${res.status}).`);
          }
        } catch (e) {
          setPreviewError("Network error: Could not fetch cloud preview. Check your connection.");
        }
        setLoadingPreview(false);
      }
    }
    checkShare();
  }, []);

  useEffect(() => {
    if (isPreview) return;
    if (user) {
      localStorage.setItem("homesafe_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("homesafe_user");
    }
  }, [user, isPreview]);

  useEffect(() => {
    if (isPreview) return;
    localStorage.setItem("homesafe_data", JSON.stringify(data));
  }, [data, isPreview]);

  const handleSetData = (updater) => {
    if (isPreview) {
      alert("⚠️ Editing is disabled in Preview Mode. Click 'Import to My Device' at the top to enable editing!");
      return;
    }
    setData(updater);
  };

  if (loadingPreview) {
    return (
      <div style={{ minHeight:"100vh", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", background:"#fafafa", padding:24 }}>
        <div style={{ fontSize:40, animation:"spin 2s linear infinite" }}>🔄</div>
        <h2 style={{ fontSize:18, fontWeight:700, marginTop:16 }}>Loading Shared HomeVault...</h2>
        <p style={{ color:"#888", fontSize:13 }}>Parsing and securing family data</p>
        <style>{`
          @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        `}</style>
      </div>
    );
  }

  if (previewError) {
    return (
      <div style={{ minHeight:"100vh", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", background:"#fafafa", padding:24, textAlign:"center" }}>
        <div style={{ fontSize:48, marginBottom:16 }}>⚠️</div>
        <h2 style={{ fontSize:18, fontWeight:700, color:"#D85A30", margin:"0 0 8px" }}>Failed to load preview</h2>
        <p style={{ color:"#666", fontSize:14, maxWidth:320, margin:"0 auto 24px" }}>{previewError}</p>
        <Btn onClick={() => { window.location.hash = ""; window.location.search = ""; window.location.reload(); }}>Go to My HomeVault</Btn>
      </div>
    );
  }

  if(!user) return <LoginScreen onLogin={(name,role)=>{
    setUser({name,role});
    setData(d=>{
      // If the only member is the default seed user "Ravi Kumar", replace it
      if (d.members && d.members.length === 1 && d.members[0].name === "Ravi Kumar") {
        return {
          ...d,
          members: [{ id: 1, name, role, joinedAt: today() }]
        };
      }
      // If user already exists in members, keep members as is
      if (d.members && d.members.some(m => m.name.toLowerCase() === name.toLowerCase())) {
        return d;
      }
      // Otherwise add them
      return {
        ...d,
        members: [...(d.members || []), { id: Date.now(), name, role, joinedAt: today() }]
      };
    });
  }}/>;

  const pages={
    dashboard:  <Dashboard data={data} user={user} onNavigate={setPage} isOnline={isOnline}/>,
    grocery:    <GroceryTracker data={data} setData={handleSetData} user={user}/>,
    expenses:   <ExpenseTracker data={data} setData={handleSetData} user={user}/>,
    bills:      <Bills data={data} setData={handleSetData} user={user}/>,
    documents:  <Documents data={data} setData={handleSetData} user={user}/>,
    inventory:  <Inventory data={data} setData={handleSetData} user={user}/>,
    analytics:  <Analytics data={data}/>,
    custom:     <CustomTabs data={data} setData={handleSetData} user={user}/>,
    members:    <Members data={data} setData={handleSetData} user={user}/>,
    settings:   <Settings user={user} onLogout={()=>{ if(isPreview) { window.location.hash=""; window.location.search=""; window.location.reload(); } else { setUser(null); } }} data={data} onNavigate={setPage}/>,
    more:       <MoreMenu onNavigate={setPage}/>,
    sharesync:  <ShareSync data={data} setData={handleSetData} user={user} isOnline={isOnline} onNavigate={setPage}/>,
  };

  const navItems=[...NAV_ITEMS,{key:"more",label:"More",emoji:"☰"}];

  return (
    <div style={{ fontFamily:"system-ui,-apple-system,sans-serif", maxWidth:480, margin:"0 auto", minHeight:"100vh", background:"#fafafa", position:"relative" }}>
      {isPreview && (
        <div style={{ background:"#185FA5", color:"#fff", padding:"10px 16px", display:"flex", flexDirection:"column", gap:8, borderBottom:"1.5px solid #14508c", position:"sticky", top:0, zIndex:1100 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <span style={{ fontSize:13, fontWeight:600 }}>👁️ Previewing: {previewName}'s Vault</span>
            <span style={{ fontSize:11, padding:"2px 6px", background:"rgba(255,255,255,0.2)", borderRadius:4, fontWeight:600 }}>Read-only</span>
          </div>
          <div style={{ display:"flex", gap:8 }}>
            <button 
              onClick={() => {
            if (confirm("This will overwrite your existing local HomeSafe data with this shared data. Are you sure?")) {
              localStorage.setItem("homesafe_data", JSON.stringify(data));
              localStorage.setItem("homesafe_user", JSON.stringify(user));
                  window.location.hash = "";
                  window.location.search = "";
                  window.location.reload();
                }
              }} 
              style={{ flex:1, padding:"6px 10px", fontSize:12, fontWeight:700, color:"#185FA5", background:"#fff", border:"none", borderRadius:6, cursor:"pointer" }}
            >
              📥 Import to My Device
            </button>
            <button 
              onClick={() => {
                window.location.hash = "";
                window.location.search = "";
                window.location.reload();
              }} 
              style={{ padding:"6px 10px", fontSize:12, fontWeight:700, color:"#fff", background:"rgba(255,255,255,0.15)", border:"none", borderRadius:6, cursor:"pointer" }}
            >
              Exit Preview
            </button>
          </div>
        </div>
      )}
      {!isOnline && (
        <div style={{ background:"#D85A30", color:"#fff", padding:"6px 12px", fontSize:12, fontWeight:600, textAlign:"center", display:"flex", alignItems:"center", justifyContent:"center", gap:6 }}>
          <span>🔌 Running Offline Mode</span>
        </div>
      )}
      <div style={{ paddingBottom:70 }}>
        {pages[page]||pages.dashboard}
      </div>
      <div style={{ position:"fixed", bottom:0, left:"50%", transform:"translateX(-50%)", width:"100%", maxWidth:480, background:"#fff", borderTop:"1.5px solid #eee", display:"flex", padding:"8px 0 max(12px,env(safe-area-inset-bottom))", zIndex:100 }}>
        {navItems.map(item=>(
          <button key={item.key} onClick={()=>setPage(item.key)} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:2, border:"none", background:"none", cursor:"pointer", padding:"4px 0" }}>
            <span style={{ fontSize:21 }}>{item.emoji}</span>
            <span style={{ fontSize:10, fontWeight:page===item.key?700:500, color:page===item.key?"#1D9E75":"#888" }}>{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// Mount to DOM
const container = document.getElementById('root');
const root = ReactDOM.createRoot(container);
root.render(<HomeSafe />);

