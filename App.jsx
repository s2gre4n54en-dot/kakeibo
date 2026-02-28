import { useState, useMemo, useCallback, useRef } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

// ─── 定数 ─────────────────────────────────────────────────────────────────────
const ACCOUNT_TYPES = ["資産","負債","純資産","収益","費用"];
const BS_ORDER      = ["資産","負債","純資産","収益","費用"];
const TYPE_COLORS   = {
  資産:  { bg:"bg-cyan-100",      text:"text-cyan-900",      badge:"#1E40AF" },
  負債:  { bg:"bg-orange-100",      text:"text-orange-900",      badge:"#BE123C" },
  純資産:{ bg:"bg-stone-100",    text:"text-stone-800",    badge:"#6D28D9" },
  収益:  { bg:"bg-green-100",   text:"text-green-900",   badge:"#047857" },
  費用:  { bg:"bg-amber-100",     text:"text-amber-800",     badge:"#B45309" },
};

// ─── 初期データ ────────────────────────────────────────────────────────────────
const INITIAL_ACCOUNTS = [
  // 資産
  { id:"cash",              name:"現金",                type:"資産",   openingBalance:0 },
  { id:"t_nishishin",       name:"た西信",              type:"資産",   openingBalance:0 },
  { id:"t_yucho",           name:"たゆうちょ",          type:"資産",   openingBalance:0 },
  { id:"e_nishishin",       name:"え西信",              type:"資産",   openingBalance:0 },
  { id:"e_mizuho",          name:"えみずほ",            type:"資産",   openingBalance:0 },
  { id:"e_yucho",           name:"えゆうちょ",          type:"資産",   openingBalance:0 },
  { id:"e_aeon",            name:"えイオン",            type:"資産",   openingBalance:0 },
  { id:"t_gougin",          name:"た合銀",              type:"資産",   openingBalance:0 },
  { id:"takara_stock",      name:"タカラトミー株",      type:"資産",   openingBalance:0 },
  { id:"ideco",             name:"iDeCo",               type:"資産",   openingBalance:0 },
  { id:"t_tsumitate_nisa",  name:"た積立NISA",          type:"資産",   openingBalance:0 },
  { id:"e_tsumitate_nisa",  name:"え積立NISA",          type:"資産",   openingBalance:0 },
  { id:"e_meian_tsumitate", name:"え明安積立",          type:"資産",   openingBalance:0 },
  { id:"t_orix_tsumitate",  name:"たオリックス積立",    type:"資産",   openingBalance:0 },
  { id:"e_orix_tsumitate",  name:"えオリックス積立",    type:"資産",   openingBalance:0 },
  { id:"receivable",        name:"未収入金",            type:"資産",   openingBalance:0 },
  
  // 負債
  { id:"t_au_credit",       name:"たauクレカ",          type:"負債",   openingBalance:0 },
  { id:"t_rakuten_credit",  name:"た楽天クレカ",        type:"負債",   openingBalance:0 },
  { id:"e_au_credit",       name:"えauクレカ",          type:"負債",   openingBalance:0 },
  { id:"e_rakuten_credit",  name:"え楽天クレカ",        type:"負債",   openingBalance:0 },
  { id:"e_aeon_credit",     name:"えイオンクレカ",      type:"負債",   openingBalance:0 },
  { id:"e_amazon_credit",   name:"えAmazonクレカ",      type:"負債",   openingBalance:0 },
  { id:"e_apollo_credit",   name:"えApolloクレカ",      type:"負債",   openingBalance:0 },
  { id:"t_scholarship",     name:"た奨学金",            type:"負債",   openingBalance:0 },
  { id:"e_scholarship",     name:"え奨学金",            type:"負債",   openingBalance:0 },
  { id:"payable",           name:"未払金",              type:"負債",   openingBalance:0 },
  
  // 純資産
  { id:"capital",           name:"元入金",              type:"純資産", openingBalance:0 },
  
  // 収益
  { id:"salary",            name:"給与収入",            type:"収益",   openingBalance:0 },
  { id:"side_income",       name:"副収入",              type:"収益",   openingBalance:0 },
  { id:"other_income",      name:"その他収益",          type:"収益",   openingBalance:0 },
  
  // 費用
  { id:"food",              name:"食費",                type:"費用",   openingBalance:0 },
  { id:"transport",         name:"交通費",              type:"費用",   openingBalance:0 },
  { id:"utility",           name:"光熱費",              type:"費用",   openingBalance:0 },
  { id:"rent",              name:"家賃",                type:"費用",   openingBalance:0 },
  { id:"entertainment",     name:"娯楽費",              type:"費用",   openingBalance:0 },
  { id:"medical",           name:"医療費",              type:"費用",   openingBalance:0 },
  { id:"misc",              name:"雑費",                type:"費用",   openingBalance:0 },
];
const INITIAL_JOURNALS = [
  { id:"j1",date:"2025-01-15",memo:"スーパーマーケット",rows:[{id:"r1",debit:"food",       credit:"cash",         amount:5800,   rowMemo:""}],attachments:[] },
  { id:"j2",date:"2025-01-25",memo:"1月分給与",         rows:[{id:"r2",debit:"t_nishishin",credit:"salary",      amount:280000, rowMemo:""}],attachments:[] },
  { id:"j3",date:"2025-02-03",memo:"2月分家賃",         rows:[{id:"r3",debit:"rent",       credit:"t_nishishin", amount:80000,  rowMemo:""}],attachments:[] },
  { id:"j4",date:"2025-02-25",memo:"2月分給与",         rows:[{id:"r4",debit:"t_nishishin",credit:"salary",      amount:280000, rowMemo:""}],attachments:[] },
  { id:"j5",date:"2025-03-10",memo:"3月食費まとめ",     rows:[{id:"r5",debit:"food",       credit:"t_nishishin", amount:32000,  rowMemo:""}],attachments:[] },
  { id:"j6",date:"2025-03-25",memo:"3月分給与",         rows:[{id:"r6",debit:"t_nishishin",credit:"salary",      amount:280000, rowMemo:""}],attachments:[] },
];

// ─── ユーティリティ関数 ───────────────────────────────────────────────────────
const fmt     = (n)  => Number(n).toLocaleString("ja-JP");
const genId   = ()   => "id_" + Math.random().toString(36).slice(2,10);
const todayStr= ()   => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};
const formatLocalDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};
const emptyRow= ()   => ({ id:genId(), debit:"", credit:"", amount:"", rowMemo:"" });
const emptyForm= ()  => ({ date:todayStr(), memo:"", partnerId:"", itemId:"", rows:[emptyRow()], attachments:[] });

// 旧フォーマット（単行）→ 新フォーマット（rows[]）移行
function migrateJournal(j) {
  if (Array.isArray(j.rows)) return { partnerId:"", itemId:"", ...j, attachments: j.attachments ?? [] };
  return {
    id:j.id, date:j.date, memo:j.memo??"", partnerId:j.partnerId??"", itemId:j.itemId??"",
    rows:[{ id:genId(), debit:j.debit??"", credit:j.credit??"", amount:j.amount??0, rowMemo:"" }],
    attachments:[],
  };
}

// ─── CSV ユーティリティ ───────────────────────────────────────────────────────
const csvEsc = (v) => { const s=String(v??""); return /[",\r\n]/.test(s)?`"${s.replace(/"/g,'""')}"`  :s; };
const toCsv  = (rows) => rows.map(r=>r.map(csvEsc).join(",")).join("\r\n");
function parseCsv(text) {
  const rows=[]; let row=[],field="",inQ=false;
  const t=text.replace(/\r\n/g,"\n").replace(/\r/g,"\n");
  for(let i=0;i<t.length;i++){
    const c=t[i];
    if(inQ){if(c==='"'&&t[i+1]==='"'){field+='"';i++;}else if(c==='"')inQ=false;else field+=c;}
    else{if(c==='"')inQ=true;else if(c===','){row.push(field);field="";}
      else if(c==='\n'){row.push(field);rows.push(row);row=[];field="";}else field+=c;}
  }
  if(field||row.length){row.push(field);rows.push(row);}
  return rows.filter(r=>r.some(v=>v.trim()!==""));
}
function downloadCsv(filename, content) {
  try {
    const blob = new Blob(["\uFEFF" + content], {type: "text/csv;charset=utf-8;"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 100);
  } catch (err) {
    console.error("Download error:", err);
    alert("ダウンロードに失敗しました: " + err.message);
  }
}
function journalsToCsv(journals) {
  const hdr=["txn_id","date","txn_memo","debit","credit","amount","row_memo"];
  const rows=journals.flatMap(j=>(j.rows??[]).map(r=>[j.id,j.date,j.memo,r.debit,r.credit,r.amount,r.rowMemo??""]));
  return toCsv([hdr,...rows]);
}
function accountsToCsv(accounts) {
  return toCsv([["id","name","type","openingBalance"],...accounts.map(a=>[a.id,a.name,a.type,a.openingBalance??0])]);
}
function csvToJournals(text) {
  const rows=parseCsv(text); if(rows.length<2) throw new Error("データ行が見つかりません");
  const[hdr,...data]=rows; const idx=k=>hdr.indexOf(k);
  ["date","debit","credit","amount"].forEach(k=>{if(idx(k)<0)throw new Error(`列「${k}」がありません`);});
  const txns={};
  data.forEach((r,i)=>{
    const date=r[idx("date")]?.trim(); const amt=Number(r[idx("amount")]);
    if(!date||!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`${i+2}行目:日付が不正です`);
    if(isNaN(amt)||amt<=0) throw new Error(`${i+2}行目:金額が不正です`);
    const tid=r[idx("txn_id")]?.trim()||genId();
    if(!txns[tid]) txns[tid]={id:tid,date,memo:r[idx("txn_memo")]??"",rows:[],attachments:[]};
    txns[tid].rows.push({id:genId(),debit:r[idx("debit")]?.trim()||"",credit:r[idx("credit")]?.trim()||"",amount:amt,rowMemo:idx("row_memo")>=0?(r[idx("row_memo")]??""):"" });
  });
  return Object.values(txns);
}
function csvToAccounts(text) {
  const rows=parseCsv(text); if(rows.length<2) throw new Error("データ行が見つかりません");
  const[hdr,...data]=rows; const idx=k=>hdr.indexOf(k);
  ["name","type"].forEach(k=>{if(idx(k)<0)throw new Error(`列「${k}」がありません`);});
  const valid=new Set(["資産","負債","純資産","収益","費用"]);
  return data.map((r,i)=>{
    const name=r[idx("name")]?.trim(); const type=r[idx("type")]?.trim();
    if(!name) throw new Error(`${i+2}行目:科目名が空です`);
    if(!valid.has(type)) throw new Error(`${i+2}行目:属性「${type}」が無効です`);
    return{id:r[idx("id")]?.trim()||genId(),name,type,openingBalance:idx("openingBalance")>=0?(Number(r[idx("openingBalance")])||0):0};
  });
}

// ─── 残高・集計計算 ───────────────────────────────────────────────────────────
function calcBalances(accounts, journals) {
  const map={};
  accounts.forEach(a=>{ map[a.id]=a.openingBalance??0; });
  journals.forEach(j=>{
    (j.rows??[]).forEach(row=>{
      const da=accounts.find(a=>a.id===row.debit);
      const ca=accounts.find(a=>a.id===row.credit);
      if(!da||!ca) return;
      const amt=Number(row.amount);
      map[row.debit]  = (map[row.debit]  ??0) + (["資産","費用"].includes(da.type) ? amt : -amt);
      map[row.credit] = (map[row.credit] ??0) + (["負債","純資産","収益"].includes(ca.type) ? amt : -amt);
    });
  });
  return map;
}
function calcMonthlyData(accounts, journals) {
  const mm={};
  journals.forEach(j=>{
    const mo=j.date.slice(0,7);
    if(!mm[mo]) mm[mo]={収入:0,支出:0};
    (j.rows??[]).forEach(row=>{
      const da=accounts.find(a=>a.id===row.debit);
      const ca=accounts.find(a=>a.id===row.credit);
      if(!da||!ca) return;
      if(ca.type==="収益") mm[mo].収入+=Number(row.amount);
      if(da.type==="費用") mm[mo].支出+=Number(row.amount);
    });
  });
  return Object.entries(mm)
    .sort(([a],[b])=>a.localeCompare(b))
    .map(([mo,v])=>({month:mo.replace("-","/"), 収入:v.収入, 支出:v.支出, 純利益:v.収入-v.支出}));
}

// 年次収支データ計算
function calcYearlyData(accounts, journals) {
  const yy={};
  journals.forEach(j=>{
    const year=j.date.slice(0,4);
    if(!yy[year]) yy[year]={収入:0,支出:0};
    (j.rows??[]).forEach(row=>{
      const da=accounts.find(a=>a.id===row.debit);
      const ca=accounts.find(a=>a.id===row.credit);
      if(!da||!ca) return;
      if(ca.type==="収益") yy[year].収入+=Number(row.amount);
      if(da.type==="費用") yy[year].支出+=Number(row.amount);
    });
  });
  return Object.entries(yy)
    .sort(([a],[b])=>a.localeCompare(b))
    .map(([year,v])=>({year:year+"年", 収入:v.収入, 支出:v.支出, 純利益:v.収入-v.支出}));
}

// 勘定科目別月次収支データ計算
function calcAccountMonthlyData(accounts, journals) {
  const data={};
  journals.forEach(j=>{
    const mo=j.date.slice(0,7);
    if(!data[mo]) data[mo]={};
    (j.rows??[]).forEach(row=>{
      const da=accounts.find(a=>a.id===row.debit);
      const ca=accounts.find(a=>a.id===row.credit);
      if(!da||!ca) return;
      const amt=Number(row.amount);
      // 収益科目
      if(ca.type==="収益"){
        if(!data[mo][ca.id]) data[mo][ca.id]={name:ca.name,type:"収益",amount:0};
        data[mo][ca.id].amount+=amt;
      }
      // 費用科目
      if(da.type==="費用"){
        if(!data[mo][da.id]) data[mo][da.id]={name:da.name,type:"費用",amount:0};
        data[mo][da.id].amount+=amt;
      }
    });
  });
  return Object.entries(data)
    .sort(([a],[b])=>a.localeCompare(b))
    .map(([mo,accs])=>({month:mo.replace("-","/"), accounts:Object.values(accs)}));
}

// ─── 永続化フック（localStorage版） ──────────────────────────────────────────
function usePersistedState(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : initial;
    } catch {
      return initial;
    }
  });
  const set = useCallback((updater) => {
    setValue(prev => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      try { localStorage.setItem(key, JSON.stringify(next)); } catch {}
      return next;
    });
  }, [key]);
  return [value, set, true]; // localStorage は同期なので常にロード済み
}

// ─── 共通UIパーツ ─────────────────────────────────────────────────────────────
function StatCard({label,value,sub,color="text-amber-700"}){
  return(
    <div className="rounded-2xl border-2 border-gray-200 bg-white p-5 shadow-lg">
      <p className="text-xs font-semibold uppercase tracking-widest text-gray-600">{label}</p>
      <p className={`mt-1 text-2xl font-bold tabular-nums ${color}`}>¥{fmt(value)}</p>
      {sub && <p className="mt-1 text-xs text-gray-600">{sub}</p>}
    </div>
  );
}

function AccBadge({accountId, accounts}){
  const a = accounts.find(x=>x.id===accountId);
  const c = a ? TYPE_COLORS[a.type] : {badge:"#fff"};
  return(
    <span className="inline-block rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap"
      style={{border:"2px solid "+c.badge, background:"white", color:c.badge}}>
      {a?.name ?? accountId}
    </span>
  );
}

function AccountSelect({value, onChange, accounts, color="blue", placeholder="科目を選択"}){
  const border = color==="blue"
    ? "border-2 border-blue-400/60 focus:border-blue-400 focus:ring-blue-400/20"
    : "border-2 border-emerald-400/60 focus:border-emerald-400 focus:ring-emerald-400/20";
  const arrow = color==="blue" ? "text-blue-500" : "text-emerald-500";
  return(
    <div className="relative">
      <select value={value} onChange={e=>onChange(e.target.value)}
        className={`w-full appearance-none rounded-xl bg-white px-3 py-2 pr-7 text-sm text-gray-900 font-medium focus:outline-none focus:ring-2 ${border}`}>
        <option value="">{placeholder}</option>
        {BS_ORDER.flatMap(type=>{
          const grp=accounts.filter(a=>a.type===type);
          if(!grp.length) return [];
          return [
            <optgroup key={type} label={`── ${type} ──`} style={{background:"#f3f4f6",color:"#374151",fontWeight:"bold"}}>
              {grp.map(a=><option key={a.id} value={a.id} style={{background:"#fff",color:"#111827"}}>{a.name}</option>)}
            </optgroup>
          ];
        })}
      </select>
      <span className={`pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-xs ${arrow}`}>▾</span>
    </div>
  );
}

// ─── 取引先セレクタ（インライン新規登録付き） ──────────────────────────────────
function PartnerSelect({ value, onChange, partners, setPartners }){
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState("");
  const [newKana, setNewKana] = useState("");
  const inputRef = useRef(null);

  function handleAdd(){
    const name = newName.trim();
    if(!name) return;
    const id = genId();
    setPartners(prev=>[...prev, { id, name, kana:newKana.trim() }]);
    onChange(id);
    setNewName(""); setNewKana(""); setShowAdd(false);
  }

  // カテゴリ別に表示
  const sorted = [...partners].sort((a,b)=>
    (a.kana||a.name).localeCompare(b.kana||b.name, "ja")
  );

  return(
    <div className="space-y-2">
      <div className="flex gap-2">
        {/* 選択セレクト */}
        <div className="relative flex-1">
          <select value={value} onChange={e=>onChange(e.target.value)}
            className="w-full appearance-none rounded-xl border-2 border-green-400 bg-white px-3 py-2 pr-7 text-sm text-gray-900 font-medium focus:outline-none focus:ring-2 focus:ring-green-400">
            <option value="">（取引先なし）</option>
            {sorted.map(p=>(
              <option key={p.id} value={p.id} style={{background:"#fff",color:"#111827"}}>
                {p.name}{p.kana ? ` (${p.kana})` : ""}
              </option>
            ))}
          </select>
          <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-green-600 text-xs">▾</span>
        </div>
        {/* 新規登録トグル */}
        <button onClick={()=>{ setShowAdd(s=>!s); setTimeout(()=>inputRef.current?.focus(),50); }}
          className={`flex items-center gap-1 rounded-xl border-2 px-3 py-2 text-xs font-bold transition shadow-sm ${showAdd?"border-green-500 bg-green-50 text-green-800":"border-gray-300 bg-white text-gray-700 hover:border-green-500 hover:bg-green-50"}`}>
          ＋ 新規登録
        </button>
      </div>
      {/* インライン新規登録フォーム */}
      {showAdd && (
        <div className="flex gap-2 items-center rounded-xl border-2 border-green-400 bg-white px-3 py-2.5 shadow-md">
          <input ref={inputRef} type="text" placeholder="取引先名 *" value={newName} onChange={e=>setNewName(e.target.value)}
            onKeyDown={e=>e.key==="Enter"&&handleAdd()}
            className="flex-1 rounded-lg border-2 border-green-400 bg-white px-2.5 py-1.5 text-sm text-gray-900 placeholder-gray-600 focus:border-green-500 focus:outline-none shadow-sm"/>
          <input type="text" placeholder="よみがな（任意）" value={newKana} onChange={e=>setNewKana(e.target.value)}
            onKeyDown={e=>e.key==="Enter"&&handleAdd()}
            className="w-36 rounded-lg border-2 border-green-400 bg-white px-2.5 py-1.5 text-sm text-gray-900 placeholder-gray-600 focus:border-green-500 focus:outline-none shadow-sm"/>
          <button onClick={handleAdd} disabled={!newName.trim()}
            className="rounded-lg bg-green-600 px-4 py-1.5 text-xs font-bold text-gray-900 hover:bg-green-700 disabled:opacity-40 active:scale-95">追加</button>
          <button onClick={()=>{ setShowAdd(false); setNewName(""); setNewKana(""); }}
            className="rounded-lg border-2 border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 shadow-sm">キャンセル</button>
        </div>
      )}
    </div>
  );
}

// ─── 品目セレクタ（インライン新規登録付き） ──────────────────────────────────
function ItemSelect({ value, onChange, items, setItems }){
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState("");
  const [newCode, setNewCode] = useState("");
  const inputRef = useRef(null);

  function handleAdd(){
    const name = newName.trim();
    if(!name) return;
    const id = genId();
    setItems(prev=>[...prev, { id, name, code:newCode.trim() }]);
    onChange(id);
    setNewName(""); setNewCode(""); setShowAdd(false);
  }

  const sorted = [...items].sort((a,b)=>
    (a.code||a.name).localeCompare(b.code||b.name, "ja")
  );

  return(
    <div className="space-y-2">
      <div className="flex gap-2">
        {/* 選択セレクト */}
        <div className="relative flex-1">
          <select value={value} onChange={e=>onChange(e.target.value)}
            className="w-full appearance-none rounded-xl border-2 border-green-400/50 bg-white px-3 py-2 pr-7 text-sm text-gray-900 font-medium focus:outline-none focus:ring-2 focus:ring-green-400">
            <option value="">（品目なし）</option>
            {sorted.map(i=>(
              <option key={i.id} value={i.id} style={{background:"#fff",color:"#111827"}}>
                {i.name}{i.code ? ` [${i.code}]` : ""}
              </option>
            ))}
          </select>
          <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-green-600 text-xs">▾</span>
        </div>
        {/* 新規登録トグル */}
        <button onClick={()=>{ setShowAdd(s=>!s); setTimeout(()=>inputRef.current?.focus(),50); }}
          className={`flex items-center gap-1 rounded-xl border-2 px-3 py-2 text-xs font-bold transition shadow-sm ${showAdd?"border-green-400 bg-green-50 text-green-800":"border-gray-300 bg-white text-gray-700 hover:border-green-400 hover:bg-green-50"}`}>
          ＋ 新規登録
        </button>
      </div>
      {/* インライン新規登録フォーム */}
      {showAdd && (
        <div className="flex gap-2 items-center rounded-xl border-2 border-green-300 bg-white px-3 py-2.5 shadow-md">
          <input ref={inputRef} type="text" placeholder="品目名 *" value={newName} onChange={e=>setNewName(e.target.value)}
            onKeyDown={e=>e.key==="Enter"&&handleAdd()}
            className="flex-1 rounded-lg border-2 border-green-300 bg-white px-2.5 py-1.5 text-sm text-gray-900 placeholder-gray-600 focus:border-green-400 focus:outline-none shadow-sm"/>
          <input type="text" placeholder="品目コード（任意）" value={newCode} onChange={e=>setNewCode(e.target.value)}
            onKeyDown={e=>e.key==="Enter"&&handleAdd()}
            className="w-36 rounded-lg border-2 border-green-300 bg-white px-2.5 py-1.5 text-sm text-gray-900 placeholder-gray-600 focus:border-green-400 focus:outline-none shadow-sm"/>
          <button onClick={handleAdd} disabled={!newName.trim()}
            className="rounded-lg bg-green-600 px-4 py-1.5 text-xs font-bold text-gray-900 hover:bg-green-700 disabled:opacity-40 active:scale-95">追加</button>
          <button onClick={()=>{ setShowAdd(false); setNewName(""); setNewCode(""); }}
            className="rounded-lg border-2 border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 shadow-sm">キャンセル</button>
        </div>
      )}
    </div>
  );
}

function AttachThumb({attach, attachStore, onRemove, onView}){
  const data   = attach.data ?? attachStore?.[attach.id] ?? null;
  const isImg  = attach.fileType?.startsWith("image/");
  const isPdf  = attach.fileType === "application/pdf";
  
  function handleClick(){
    if(!data) return;
    if(onView) {
      // モーダル表示機能がある場合
      onView({...attach, data, isImg, isPdf});
    } else {
      // フォールバック：従来の動作
      if(isImg){ const w=window.open(); w.document.write(`<img src="${data}" style="max-width:100%">`); }
      else{ const a=document.createElement("a"); a.href=data; a.download=attach.name; a.click(); }
    }
  }
  
  return(
    <div className="relative">
      <button onClick={handleClick} title={attach.name}
        className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-lg border-2 border-gray-300 bg-white transition hover:border-green-500 active:scale-95 shadow-sm touch-manipulation">
        {isImg&&data ? <img src={data} alt={attach.name} className="h-full w-full object-cover"/> : <span className="text-2xl">{isImg?"🖼":isPdf?"📄":"📎"}</span>}
      </button>
      {onRemove && (
        <button onClick={()=>onRemove(attach.id)}
          className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-rose-500 text-white text-sm font-bold shadow-lg hover:bg-rose-600 active:scale-90 touch-manipulation">×</button>
      )}
      <p className="mt-1 w-16 truncate text-center text-xs text-gray-600">{attach.name}</p>
    </div>
  );
}

function ChartTooltip({active,payload,label}){
  if(!active||!payload?.length) return null;
  return(
    <div className="rounded-xl border-2 border-gray-400 bg-white p-3 text-xs shadow-xl">
      <p className="mb-2 font-bold text-gray-900">{label}</p>
      {payload.map(p=><p key={p.name} style={{color:p.color}} className="tabular-nums">{p.name}：¥{fmt(p.value)}</p>)}
    </div>
  );
}

// ─── 仕訳入力タブ ─────────────────────────────────────────────────────────────
function JournalTab({ accounts, journals, setJournals, attachStore, setAttachStore, partners, setPartners, items, setItems }){
  const [form,       setForm]       = useState(emptyForm());
  const [editingId,  setEditingId]  = useState(null);
  const [error,      setError]      = useState("");
  const [kwSearch,   setKwSearch]   = useState("");
  const [dateFrom,   setDateFrom]   = useState("");
  const [dateTo,     setDateTo]     = useState("");
  const [viewAttach, setViewAttach] = useState(null); // モーダル表示用
  const fileRef = useRef(null);
  const cameraRef = useRef(null);

  const setF  = (k,v) => setForm(f=>({...f,[k]:v}));
  const addRow = () => setForm(f=>({...f,rows:[...f.rows,emptyRow()]}));
  const removeRow = (rid) => setForm(f=>({...f,rows:f.rows.filter(r=>r.id!==rid)}));
  const setRow = (rid,k,v) => setForm(f=>({...f,rows:f.rows.map(r=>r.id===rid?{...r,[k]:v}:r)}));

  function handleFileAdd(e){
    if(!e.target.files || e.target.files.length === 0) {
      return;
    }
    Array.from(e.target.files).forEach(file=>{
      if(file.size>5*1024*1024){ 
        alert(`${file.name} は5MBを超えています`); 
        return; 
      }
      const rd=new FileReader();
      rd.onload=ev=>{ 
        setForm(f=>({
          ...f,
          attachments:[...f.attachments,{
            id:genId(),
            name:file.name,
            fileType:file.type,
            data:ev.target.result
          }]
        })); 
      };
      rd.onerror=()=>{ 
        alert(`${file.name} の読み込みに失敗しました`); 
      };
      rd.readAsDataURL(file);
    });
    e.target.value="";
  }
  function removeAttach(aid){ setForm(f=>({...f,attachments:f.attachments.filter(a=>a.id!==aid)})); }

  function validate(){
    if(!form.date){ setError("日付は必須です"); return false; }
    for(let i=0;i<form.rows.length;i++){
      const r=form.rows[i];
      if(!r.debit||!r.credit){ setError(`${i+1}行目: 借方・貸方を選択してください`); return false; }
      if(r.debit===r.credit){ setError(`${i+1}行目: 借方と貸方は異なる科目にしてください`); return false; }
      if(!r.amount||Number(r.amount)<=0){ setError(`${i+1}行目: 金額を正しく入力してください`); return false; }
    }
    return true;
  }

  function persistAttach(attachments){
    const refs=attachments.map(({data,...ref})=>ref);
    const nd={}; attachments.forEach(a=>{ if(a.data) nd[a.id]=a.data; });
    if(Object.keys(nd).length) setAttachStore(prev=>({...prev,...nd}));
    return refs;
  }

  function handleSubmit(){
    if(!validate()) return;
    const refs=persistAttach(form.attachments);
    setJournals(prev=>[{...form,id:genId(),rows:form.rows.map(r=>({...r,amount:Number(r.amount)})),attachments:refs},...prev]);
    setForm(emptyForm()); setError("");
  }
  function handleUpdate(){
    if(!validate()) return;
    const refs=persistAttach(form.attachments);
    setJournals(prev=>prev.map(j=>j.id===editingId?{...form,id:editingId,rows:form.rows.map(r=>({...r,amount:Number(r.amount)})),attachments:refs}:j));
    setEditingId(null); setForm(emptyForm()); setError("");
  }
  function handleEdit(j){
    setEditingId(j.id);
    setForm({...j,rows:j.rows.map(r=>({...r,amount:String(r.amount)})),attachments:(j.attachments??[]).map(ref=>({...ref,data:attachStore[ref.id]??null}))});
    setError(""); window.scrollTo({top:0,behavior:"smooth"});
  }
  function handleDelete(id){
    const j=journals.find(x=>x.id===id);
    if(j?.attachments?.length) setAttachStore(prev=>{const n={...prev};j.attachments.forEach(a=>delete n[a.id]);return n;});
    if(editingId===id){ setEditingId(null); setForm(emptyForm()); }
    setJournals(prev=>prev.filter(x=>x.id!==id));
  }
  function handleCancel(){ setEditingId(null); setForm(emptyForm()); setError(""); }

  const filtered = useMemo(()=>{
    return journals.filter(j=>{
      if(dateFrom && j.date<dateFrom) return false;
      if(dateTo   && j.date>dateTo)   return false;
      if(kwSearch){
        const kw=kwSearch.toLowerCase();
        const body=[j.date,j.memo,...(j.rows??[]).flatMap(r=>{
          const da=accounts.find(a=>a.id===r.debit);
          const ca=accounts.find(a=>a.id===r.credit);
          return[da?.name??"",ca?.name??"",r.rowMemo??"",String(r.amount)];
        }),partners.find(p=>p.id===j.partnerId)?.name??"",items.find(i=>i.id===j.itemId)?.name??""].join(" ").toLowerCase();
        if(!body.includes(kw)) return false;
      }
      return true;
    });
  },[journals,accounts,kwSearch,dateFrom,dateTo]);

  const isFiltering = kwSearch||dateFrom||dateTo;
  const iCls = "w-full rounded-xl border-2 border-amber-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-600 focus:border-amber-400 focus:outline-none shadow-sm";

  return(
    <div className="space-y-6">
      {/* フォーム */}
      <div className={`rounded-2xl border-2 p-6 shadow-lg transition-colors ${editingId?"border-amber-400 bg-amber-50":"border-amber-300 bg-white"}`}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-green-800">{editingId?"✏️ 仕訳の修正":"新規仕訳の登録"}</h2>
          {editingId && <button onClick={handleCancel} className="rounded-lg border-2 border-gray-300 px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-100 shadow-sm">✕ キャンセル</button>}
        </div>
        <div className="mb-4 grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-gray-700">日付</label>
            <input type="date" value={form.date} onChange={e=>setF("date",e.target.value)} className={iCls}/>
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-gray-700">摘要（伝票全体）</label>
            <input type="text" placeholder="例：3月の食費・光熱費" value={form.memo} onChange={e=>setF("memo",e.target.value)} className={iCls}/>
          </div>
        </div>

        {/* 取引先 */}
        <div className="mb-4 space-y-1.5">
          <label className="text-sm font-semibold text-gray-700">🏢 取引先（任意）</label>
          <PartnerSelect value={form.partnerId} onChange={v=>setF("partnerId",v)} partners={partners} setPartners={setPartners}/>
        </div>

        {/* 品目 */}
        <div className="mb-4 space-y-1.5">
          <label className="text-sm font-semibold text-gray-700">📦 品目（任意）</label>
          <ItemSelect value={form.itemId} onChange={v=>setF("itemId",v)} items={items} setItems={setItems}/>
        </div>

        {/* 仕訳行 */}
        <div className="mb-3 space-y-2">
          <div className="grid grid-cols-[1fr_auto_1fr_130px_1fr_28px] gap-2 px-1 text-xs font-bold text-gray-600">
            <span><span className="rounded bg-blue-500/20 px-1.5 py-0.5 font-mono text-cyan-800 border border-blue-500/30">借方 Dr.</span></span>
            <span/>
            <span><span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono text-green-600 border border-emerald-500/30">貸方 Cr.</span></span>
            <span className="text-right">金額（円）</span>
            <span>行メモ</span>
            <span/>
          </div>
          {form.rows.map((row)=>(
            <div key={row.id} className="grid grid-cols-[1fr_auto_1fr_130px_1fr_28px] items-center gap-2">
              <AccountSelect value={row.debit}  onChange={v=>setRow(row.id,"debit",v)}  accounts={accounts} color="blue"/>
              <span className="text-gray-600 text-sm">→</span>
              <AccountSelect value={row.credit} onChange={v=>setRow(row.id,"credit",v)} accounts={accounts} color="green"/>
              <input type="number" min="1" placeholder="0" value={row.amount}
                onChange={e=>setRow(row.id,"amount",e.target.value)}
                className="rounded-xl border-2 border-green-300 bg-white px-3 py-2 text-right text-sm text-gray-900 focus:border-green-400 focus:outline-none shadow-sm"/>
              <input type="text" placeholder="行メモ（任意）" value={row.rowMemo}
                onChange={e=>setRow(row.id,"rowMemo",e.target.value)} className={iCls}/>
              <button onClick={()=>removeRow(row.id)} disabled={form.rows.length===1}
                className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-gray-300 bg-white text-gray-700 font-bold text-lg hover:border-rose-500 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-20 shadow-sm touch-manipulation active:scale-90">×</button>
            </div>
          ))}
          <button onClick={addRow}
            className="mt-2 flex items-center justify-center gap-2 w-full rounded-lg border-2 border-dashed border-green-400 bg-green-50 px-4 py-3 text-sm font-bold text-green-700 hover:border-green-500 hover:bg-green-100 shadow-sm touch-manipulation min-h-[44px]">
            ＋ 行を追加
          </button>
        </div>

        {/* 添付エリア */}
        <div className="mb-4 rounded-xl border-2 border-dashed border-green-300 bg-green-50/30 p-4">
          <div className="mb-3 flex items-center gap-3 flex-wrap">
            <span className="text-sm font-semibold text-gray-700">📎 添付ファイル</span>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="rounded-lg border-2 border-green-500 bg-green-100 px-4 py-2 text-sm font-bold text-green-700 hover:bg-green-200 active:scale-95 touch-manipulation min-h-[40px]">
              📁 ファイル選択
            </button>
            <button
              type="button"
              onClick={() => cameraRef.current?.click()}
              className="rounded-lg border-2 border-blue-500 bg-blue-100 px-4 py-2 text-sm font-bold text-blue-700 hover:bg-blue-200 active:scale-95 touch-manipulation min-h-[40px]">
              📷 写真撮影
            </button>
            <input 
              ref={fileRef} 
              type="file" 
              multiple 
              accept="image/*,application/pdf,.csv,.txt,.xlsx,.doc,.docx" 
              style={{display: 'none'}}
              onChange={handleFileAdd}
            />
            <input 
              ref={cameraRef} 
              type="file" 
              accept="image/*" 
              capture="environment"
              style={{display: 'none'}}
              onChange={handleFileAdd}
            />
            <span className="text-xs text-gray-600">画像・PDF等（最大5MB）</span>
          </div>
          {form.attachments.length>0 && (
            <div className="flex flex-wrap gap-3">
              {form.attachments.map(a=><AttachThumb key={a.id} attach={a} attachStore={attachStore} onRemove={removeAttach} onView={setViewAttach}/>)}
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          {editingId
            ? <button onClick={handleUpdate} className="rounded-xl bg-gradient-to-r from-green-600 to-amber-600 px-8 py-3 text-base font-bold text-white hover:from-green-700 hover:to-amber-700 shadow-lg active:scale-95 touch-manipulation min-h-[48px]">✓ 更新する</button>
            : <button onClick={handleSubmit} className="rounded-xl bg-gradient-to-r from-green-600 to-amber-600 px-8 py-3 text-base font-bold text-white hover:from-green-700 hover:to-amber-700 shadow-lg active:scale-95 touch-manipulation min-h-[48px]">✓ 登録</button>}
        </div>
        {error && <p className="mt-3 rounded-lg border-2 border-orange-400 bg-orange-50 px-3 py-2 text-sm text-orange-900">⚠ {error}</p>}
      </div>

      {/* 検索バー */}
      <div className="rounded-2xl border-2 border-green-400 bg-white p-4 shadow-lg">
        <p className="mb-3 text-sm font-bold uppercase tracking-widest text-gray-700">🔍 仕訳を検索</p>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="space-y-1">
            <label className="text-sm text-gray-600">キーワード</label>
            <input type="text" placeholder="科目名・摘要・金額..." value={kwSearch} onChange={e=>setKwSearch(e.target.value)} className={iCls}/>
          </div>
          <div className="space-y-1">
            <label className="text-sm text-gray-600">日付（開始）</label>
            <input type="date" value={dateFrom} onChange={e=>setDateFrom(e.target.value)} className={iCls}/>
          </div>
          <div className="space-y-1">
            <label className="text-sm text-gray-600">日付（終了）</label>
            <div className="flex gap-2">
              <input type="date" value={dateTo} onChange={e=>setDateTo(e.target.value)} className={`flex-1 ${iCls}`}/>
              {isFiltering && <button onClick={()=>{setKwSearch("");setDateFrom("");setDateTo("");}}
                className="rounded-xl border border-gray-300 px-3 py-2 text-sm text-gray-600 hover:bg-gray-100">クリア</button>}
            </div>
          </div>
        </div>
        {isFiltering && <p className="mt-2 text-sm font-medium text-emerald-700">{filtered.length}件 / 全{journals.length}件表示中</p>}
      </div>

      {/* 仕訳一覧 */}
      <div>
        <p className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-gray-700">
          <span className="h-px flex-1 bg-gray-300"/>仕訳一覧（{filtered.length}件）<span className="h-px flex-1 bg-gray-300"/>
        </p>
        <div className="overflow-x-auto rounded-2xl border-2 border-gray-200 bg-white shadow-lg">
          <table className="w-full text-sm" style={{minWidth:"900px"}}>
            <thead>
              <tr className="border-b-2 border-gray-200 bg-gradient-to-r from-amber-50 to-green-50 text-xs uppercase tracking-wider text-gray-700 font-semibold">
                <th className="px-4 py-3 text-left w-28">日付</th>
                <th className="px-4 py-3 text-left w-36">借方科目</th>
                <th className="w-6"/>
                <th className="px-4 py-3 text-left w-36">貸方科目</th>
                <th className="px-4 py-3 text-right w-28">金額</th>
                <th className="px-4 py-3 text-left">摘要</th>
                <th className="px-4 py-3 text-center w-20">添付</th>
                <th className="px-4 py-3 text-center w-32">操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length===0 ? (
                <tr><td colSpan={8} className="py-12 text-center text-sm text-gray-500">
                  {isFiltering?"検索結果がありません":"仕訳がありません"}
                </td></tr>
              ) : filtered.map((j,ji)=>{
                const rows=j.rows??[];
                const isEditing=editingId===j.id;
                const attaches=j.attachments??[];
                const zebra=ji%2!==0?"bg-amber-50/30":"";
                return rows.map((row,ri)=>{
                  const isFirst=ri===0;
                  return(
                    <tr key={`${j.id}-${row.id}`}
                      className={`border-b border-gray-100 ${isEditing?"ring-2 ring-inset ring-amber-400 bg-amber-50":"hover:bg-gray-50 "+zebra}`}>
                      {isFirst && (
                        <td rowSpan={rows.length} className="px-4 py-3 tabular-nums text-gray-700 whitespace-nowrap align-top border-r border-gray-200">
                          {j.date}
                        </td>
                      )}
                      <td className="px-4 py-2.5"><AccBadge accountId={row.debit}  accounts={accounts}/></td>
                      <td className="py-2.5 text-center text-gray-600 text-xs">→</td>
                      <td className="px-4 py-2.5"><AccBadge accountId={row.credit} accounts={accounts}/></td>
                      <td className="px-4 py-2.5 text-right tabular-nums font-semibold text-amber-700 whitespace-nowrap">¥{fmt(row.amount)}</td>
                      <td className="px-4 py-2.5 text-gray-700 max-w-xs">
                        {isFirst && (
                          <>
                            {j.partnerId && partners.find(p=>p.id===j.partnerId) && (
                              <span className="mr-2 inline-block rounded-md bg-green-500/20 px-2 py-0.5 text-xs font-semibold text-green-700 border-2 border-green-600 whitespace-nowrap">
                                🏢 {partners.find(p=>p.id===j.partnerId).name}
                              </span>
                            )}
                            {j.itemId && items.find(i=>i.id===j.itemId) && (
                              <span className="mr-2 inline-block rounded-md bg-green-500/20 px-2 py-0.5 text-xs font-semibold text-green-700 border-2 border-green-600 whitespace-nowrap">
                                📦 {items.find(i=>i.id===j.itemId).name}
                              </span>
                            )}
                          </>
                        )}
                        <span className="overflow-hidden text-ellipsis whitespace-nowrap">{isFirst && j.memo}</span>
                        {row.rowMemo && <span className="ml-1 text-gray-500">({row.rowMemo})</span>}
                      </td>
                      {isFirst && (
                        <td rowSpan={rows.length} className="px-4 py-2.5 align-top border-l border-gray-200">
                          {attaches.length>0 ? (
                            <div className="flex flex-wrap gap-1">
                              {attaches.map(a=><AttachThumb key={a.id} attach={a} attachStore={attachStore} onView={setViewAttach}/>)}
                            </div>
                          ) : <span className="text-gray-600 text-xs">—</span>}
                        </td>
                      )}
                      {isFirst && (
                        <td rowSpan={rows.length} className="px-4 py-2.5 text-center align-top border-l border-gray-200">
                          <div className="flex flex-col items-center gap-1.5">
                            {isEditing
                              ? <span className="rounded-md border-2 border-amber-400 bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">編集中</span>
                              : <button onClick={()=>handleEdit(j)}
                                  className="w-full rounded-lg border-2 border-amber-400 bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-800 hover:bg-amber-100 active:scale-95 shadow-sm">✏ 修正</button>}
                            <button onClick={()=>handleDelete(j.id)}
                              className="w-full rounded-lg border-2 border-orange-500 bg-orange-50 px-2 py-1 text-xs font-semibold text-orange-900 hover:bg-orange-100 active:scale-95 shadow-sm">🗑 削除</button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                });
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 添付ファイル表示モーダル */}
      {viewAttach && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setViewAttach(null)}>
          <div className="relative max-h-full max-w-full overflow-auto" onClick={e => e.stopPropagation()}>
            {/* 閉じるボタン */}
            <button
              onClick={() => setViewAttach(null)}
              className="fixed right-4 top-4 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-white text-gray-900 text-2xl font-bold shadow-2xl hover:bg-gray-100 active:scale-90 touch-manipulation">
              ×
            </button>
            
            {/* ファイル名 */}
            <div className="fixed left-4 top-4 z-10 rounded-lg bg-black/70 px-4 py-2 text-sm font-medium text-white backdrop-blur-sm">
              {viewAttach.name}
            </div>

            {/* コンテンツ表示 */}
            <div className="flex items-center justify-center min-h-[200px]">
              {viewAttach.isImg ? (
                <img 
                  src={viewAttach.data} 
                  alt={viewAttach.name}
                  className="max-h-[90vh] max-w-full rounded-lg shadow-2xl"
                  onClick={e => e.stopPropagation()}
                />
              ) : viewAttach.isPdf ? (
                <iframe
                  src={viewAttach.data}
                  className="h-[90vh] w-full max-w-4xl rounded-lg bg-white shadow-2xl"
                  title={viewAttach.name}
                />
              ) : (
                <div className="rounded-lg bg-white p-8 text-center shadow-2xl">
                  <p className="mb-4 text-6xl">📎</p>
                  <p className="mb-2 text-lg font-bold text-gray-900">{viewAttach.name}</p>
                  <p className="mb-4 text-sm text-gray-600">プレビューできません</p>
                  <button
                    onClick={() => {
                      const a = document.createElement("a");
                      a.href = viewAttach.data;
                      a.download = viewAttach.name;
                      a.click();
                    }}
                    className="rounded-lg bg-green-500 px-6 py-3 font-bold text-white hover:bg-green-600 active:scale-95 touch-manipulation">
                    ダウンロード
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── 財務レポートタブ ─────────────────────────────────────────────────────────
// ★ テーブル行は <tbody> 内で直接 .map() → コンポーネントで <tr> を返さない設計
function ReportTab({ accounts, journals }){
  const latestDate = todayStr(); // 常に今日の日付を基準にする

  const [asOfDate, setAsOfDate] = useState("");
  const effectiveDate = asOfDate || latestDate;
  
  // P/L期間選択
  const [plStartDate, setPlStartDate] = useState("");
  const [plEndDate, setPlEndDate] = useState("");

  const filteredJ   = useMemo(()=>journals.filter(j=>j.date<=effectiveDate), [journals,effectiveDate]);
  const balances    = useMemo(()=>calcBalances(accounts,filteredJ),           [accounts,filteredJ]);
  const monthlyData = useMemo(()=>calcMonthlyData(accounts,filteredJ),        [accounts,filteredJ]);
  const yearlyData  = useMemo(()=>calcYearlyData(accounts,filteredJ),         [accounts,filteredJ]);
  const accountMonthlyData = useMemo(()=>calcAccountMonthlyData(accounts,filteredJ), [accounts,filteredJ]);
  
  // P/L用の期間絞り込みデータ
  const plFilteredJ = useMemo(()=>{
    return journals.filter(j=>{
      if(plStartDate && j.date<plStartDate) return false;
      if(plEndDate && j.date>plEndDate) return false;
      return true;
    });
  },[journals,plStartDate,plEndDate]);
  const plBalances = useMemo(()=>calcBalances(accounts,plFilteredJ), [accounts,plFilteredJ]);

  const byType  = (t) => accounts.filter(a=>a.type===t);
  const sumType = (t) => byType(t).reduce((s,a)=>s+(balances[a.id]??0),0);

  const totalAssets  = sumType("資産");
  const totalLiab    = sumType("負債");
  const totalEquity  = sumType("純資産");
  const totalRevenue = sumType("収益");
  const totalExpense = sumType("費用");
  const netIncome    = totalRevenue - totalExpense;
  const totalLiabEq  = totalLiab + totalEquity + netIncome;
  const bsDiff       = Math.abs(totalAssets - totalLiabEq);
  
  // P/L用の集計（期間絞り込み）
  const sumTypePL = (t) => byType(t).reduce((s,a)=>s+(plBalances[a.id]??0),0);
  const plTotalRevenue = sumTypePL("収益");
  const plTotalExpense = sumTypePL("費用");
  const plNetIncome    = plTotalRevenue - plTotalExpense;

  const journalDates = useMemo(()=>{
    const s=new Set(journals.map(j=>j.date)); return [...s].sort();
  },[journals]);

  // クイック選択ボタンの日付
  const quickDates = useMemo(()=>{
    const n=new Date();
    return {
      月初: formatLocalDate(new Date(n.getFullYear(),n.getMonth(),1)),
      月末: formatLocalDate(new Date(n.getFullYear(),n.getMonth()+1,0)),
      年初: formatLocalDate(new Date(n.getFullYear(),0,1)),
      年末: formatLocalDate(new Date(n.getFullYear(),11,31)),
    };
  },[]);

  return(
    <div className="space-y-6">
      {/* 基準日 */}
      <div className="rounded-2xl border-2 border-green-600 bg-green-50 p-5">
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex-1" style={{minWidth:"200px"}}>
            <p className="mb-1 text-xs font-bold uppercase tracking-widest text-green-700">📅 基準日</p>
            <div className="flex items-center gap-3">
              <input type="date" value={asOfDate} min={journalDates[0]||undefined}
                onChange={e=>setAsOfDate(e.target.value)}
                className="rounded-xl border-2 border-green-600/50 bg-white px-3 py-2 text-sm text-gray-900 font-medium focus:outline-none"/>
              {asOfDate && <button onClick={()=>setAsOfDate("")} className="rounded-lg border border-gray-300 px-3 py-2 text-xs text-gray-700 hover:bg-gray-100">最新に戻す</button>}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {Object.entries(quickDates).map(([label,d])=>(
              <button key={label} onClick={()=>setAsOfDate(d)}
                className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${effectiveDate===d?"border-green-600 bg-green-100 text-green-900":"border-gray-300 text-gray-600 hover:text-gray-700"}`}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs text-gray-500">基準日：</span>
          <span className="rounded-md bg-green-100 px-2 py-0.5 text-sm font-bold text-green-700">{effectiveDate}</span>
          <span className="text-xs text-gray-500">対象 {filteredJ.length}件 / 全{journals.length}件</span>
          {asOfDate && filteredJ.length<journals.length &&
            <span className="rounded-md bg-amber-600/15 px-2 py-0.5 text-xs text-amber-300">過去時点</span>}
        </div>
      </div>

      {/* サマリカード */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="総資産"    value={totalAssets}           sub={effectiveDate+" 時点"} color="text-cyan-800"/>
        <StatCard label="当期純利益" value={netIncome}             sub={`収益¥${fmt(totalRevenue)} — 費用¥${fmt(totalExpense)}`} color={netIncome>=0?"text-green-600":"text-orange-700"}/>
        <StatCard label="純資産合計" value={totalEquity+netIncome} sub={effectiveDate+" 時点"} color="text-green-700"/>
      </div>

      {/* 月次グラフ */}
      <div className="rounded-2xl border border-gray-200 bg-gray-50 p-6">
        <h2 className="mb-4 text-base font-bold text-gray-900">月次収支推移</h2>
        {monthlyData.length===0 ? (
          <p className="py-12 text-center text-sm text-gray-500">収益・費用の仕訳を登録すると表示されます</p>
        ) : (
          <>
            <div style={{height:280}}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData} margin={{top:10,right:10,left:10,bottom:0}} barCategoryGap="30%" barGap={4}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.1)" vertical={false}/>
                  <XAxis dataKey="month" tick={{fill:"#6B7280",fontSize:11}} axisLine={false} tickLine={false}/>
                  <YAxis tickFormatter={v=>`¥${(v/10000).toFixed(0)}万`} tick={{fill:"#6B7280",fontSize:10}} axisLine={false} tickLine={false} width={64}/>
                  <Tooltip content={ChartTooltip} cursor={{fill:"rgba(0,0,0,0.04)"}}/>
                  <Legend wrapperStyle={{fontSize:12,color:"#4B5563",paddingTop:8}}/>
                  <Bar dataKey="収入" fill="#10B981" radius={[4,4,0,0]}/>
                  <Bar dataKey="支出" fill="#F59E0B" radius={[4,4,0,0]}/>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-xs" style={{minWidth:"400px"}}>
                <thead>
                  <tr className="border-b border-gray-200 text-gray-500">
                    <th className="pb-2 text-left">月</th>
                    <th className="pb-2 text-right">収入</th>
                    <th className="pb-2 text-right">支出</th>
                    <th className="pb-2 text-right">差引</th>
                  </tr>
                </thead>
                <tbody>
                  {monthlyData.map(d=>(
                    <tr key={d.month} className="border-b border-gray-100">
                      <td className="py-1.5 text-gray-700">{d.month}</td>
                      <td className="py-1.5 text-right tabular-nums text-green-600">¥{fmt(d.収入)}</td>
                      <td className="py-1.5 text-right tabular-nums text-amber-700">¥{fmt(d.支出)}</td>
                      <td className={`py-1.5 text-right tabular-nums font-bold ${d.純利益>=0?"text-green-600":"text-orange-700"}`}>
                        {d.純利益>=0?"+":""}¥{fmt(d.純利益)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* 年次収支推移 */}
      <div className="rounded-2xl border-2 border-green-300 bg-white p-6 shadow-lg">
        <h2 className="mb-4 text-base font-bold text-gray-900">年次収支推移</h2>
        {yearlyData.length===0 ? (
          <p className="py-12 text-center text-sm text-gray-500">データがありません</p>
        ) : (
          <>
            <div style={{height:280}}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={yearlyData} margin={{top:10,right:10,left:10,bottom:0}} barCategoryGap="30%" barGap={4}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" vertical={false}/>
                  <XAxis dataKey="year" tick={{fill:"rgba(0,0,0,0.6)",fontSize:11}} axisLine={false} tickLine={false}/>
                  <YAxis tickFormatter={v=>`¥${(v/10000).toFixed(0)}万`} tick={{fill:"rgba(0,0,0,0.5)",fontSize:10}} axisLine={false} tickLine={false} width={64}/>
                  <Tooltip content={ChartTooltip} cursor={{fill:"rgba(0,0,0,0.04)"}}/>
                  <Legend wrapperStyle={{fontSize:12,color:"rgba(0,0,0,0.6)",paddingTop:8}}/>
                  <Bar dataKey="収入" fill="#059669" radius={[4,4,0,0]}/>
                  <Bar dataKey="支出" fill="#d97706" radius={[4,4,0,0]}/>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-xs" style={{minWidth:"400px"}}>
                <thead>
                  <tr className="border-b-2 border-gray-200 text-gray-700">
                    <th className="pb-2 text-left">年</th>
                    <th className="pb-2 text-right">収入</th>
                    <th className="pb-2 text-right">支出</th>
                    <th className="pb-2 text-right">差引</th>
                  </tr>
                </thead>
                <tbody>
                  {yearlyData.map(d=>(
                    <tr key={d.year} className="border-b border-gray-100">
                      <td className="py-1.5 text-gray-700">{d.year}</td>
                      <td className="py-1.5 text-right tabular-nums text-green-600">¥{fmt(d.収入)}</td>
                      <td className="py-1.5 text-right tabular-nums text-amber-700">¥{fmt(d.支出)}</td>
                      <td className={`py-1.5 text-right tabular-nums font-bold ${d.純利益>=0?"text-green-600":"text-orange-700"}`}>
                        {d.純利益>=0?"+":""}¥{fmt(d.純利益)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* 勘定科目別月次収支 */}
      <div className="rounded-2xl border-2 border-amber-300 bg-white p-6 shadow-lg">
        <h2 className="mb-4 text-base font-bold text-gray-900">勘定科目別月次収支</h2>
        {accountMonthlyData.length===0 ? (
          <p className="py-12 text-center text-sm text-gray-500">データがありません</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs" style={{minWidth:"600px"}}>
              <thead>
                <tr className="border-b-2 border-gray-200 bg-gradient-to-r from-stone-100 to-green-50 text-gray-700 font-semibold">
                  <th className="px-3 py-2 text-left">年月</th>
                  <th className="px-3 py-2 text-left">科目</th>
                  <th className="px-3 py-2 text-center">区分</th>
                  <th className="px-3 py-2 text-right">金額</th>
                </tr>
              </thead>
              <tbody>
                {accountMonthlyData.flatMap((m,mi)=>
                  m.accounts.length===0 ? null : m.accounts.map((a,ai)=>(
                    <tr key={`${m.month}-${ai}`} className={`border-b border-gray-100 ${mi%2===0?"bg-white":"bg-gray-50"}`}>
                      {ai===0 && <td rowSpan={m.accounts.length} className="border-r border-gray-200 px-3 py-2 text-gray-700 font-medium align-top">{m.month}</td>}
                      <td className="px-3 py-2 text-gray-800">{a.name}</td>
                      <td className="px-3 py-2 text-center">
                        <span className={`inline-block rounded px-2 py-0.5 text-xs font-semibold ${a.type==="収益"?"bg-green-100 text-green-700":"bg-amber-100 text-amber-700"}`}>
                          {a.type}
                        </span>
                      </td>
                      <td className={`px-3 py-2 text-right tabular-nums font-medium ${a.type==="収益"?"text-green-600":"text-amber-700"}`}>
                        ¥{fmt(a.amount)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* B/S と P/L */}
      <div className="grid gap-6 lg:grid-cols-2">

        {/* 貸借対照表 */}
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-gray-50">
          <div className="border-b border-gray-200 bg-gray-50 px-5 py-4">
            <h2 className="text-base font-bold text-gray-900">貸借対照表 <span className="text-xs font-normal text-gray-500">Balance Sheet</span></h2>
            <p className="mt-0.5 text-xs text-green-700/70">{effectiveDate} 時点</p>
          </div>
          <div className="grid grid-cols-2 divide-x divide-white/10">
            {/* 借方：資産 */}
            <div>
              <div className="bg-cyan-100 px-4 py-2 text-xs font-bold text-cyan-800">借方（資産）</div>
              <table className="w-full">
                <tbody>
                  <tr className="bg-blue-500/20">
                    <td colSpan={2} className="px-4 py-2 text-xs font-bold text-cyan-800">資産</td>
                  </tr>
                  <tr>
                    <td colSpan={2} className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        {byType("資産").map(a=>(
                          <div key={a.id} className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2" style={{minWidth:"120px"}}>
                            <p className="text-xs text-gray-700 truncate">{a.name}</p>
                            <p className="tabular-nums text-sm font-semibold text-gray-900">¥{fmt(balances[a.id]??0)}</p>
                          </div>
                        ))}
                      </div>
                    </td>
                  </tr>
                  <tr className="border-t border-gray-300 bg-gray-50">
                    <td className="px-4 py-2.5 text-sm font-bold text-gray-800">資産合計</td>
                    <td className="px-4 py-2.5 text-right tabular-nums text-base font-bold text-gray-900">¥{fmt(totalAssets)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            {/* 貸方：負債・純資産 */}
            <div>
              <div className="bg-orange-500/10 px-4 py-2 text-xs font-bold text-orange-700">貸方（負債・純資産）</div>
              <table className="w-full">
                <tbody>
                  <tr className="bg-orange-500/20">
                    <td colSpan={2} className="px-4 py-2 text-xs font-bold text-orange-700">負債</td>
                  </tr>
                  <tr>
                    <td colSpan={2} className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        {byType("負債").map(a=>(
                          <div key={a.id} className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2" style={{minWidth:"120px"}}>
                            <p className="text-xs text-gray-700 truncate">{a.name}</p>
                            <p className="tabular-nums text-sm font-semibold text-gray-900">¥{fmt(balances[a.id]??0)}</p>
                          </div>
                        ))}
                      </div>
                    </td>
                  </tr>
                  <tr className="border-t border-gray-300 bg-gray-50">
                    <td className="px-4 py-2.5 text-sm font-bold text-gray-800">負債合計</td>
                    <td className="px-4 py-2.5 text-right tabular-nums text-base font-bold text-gray-900">¥{fmt(totalLiab)}</td>
                  </tr>
                  <tr className="bg-green-100">
                    <td colSpan={2} className="px-4 py-2 text-xs font-bold text-green-700">純資産</td>
                  </tr>
                  <tr>
                    <td colSpan={2} className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        {byType("純資産").map(a=>(
                          <div key={a.id} className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2" style={{minWidth:"120px"}}>
                            <p className="text-xs text-gray-700 truncate">{a.name}</p>
                            <p className="tabular-nums text-sm font-semibold text-gray-900">¥{fmt(balances[a.id]??0)}</p>
                          </div>
                        ))}
                        <div className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 italic" style={{minWidth:"120px"}}>
                          <p className="text-xs text-gray-700">当期純利益</p>
                          <p className={`tabular-nums text-sm font-semibold ${netIncome>=0?"text-green-600":"text-orange-700"}`}>¥{fmt(netIncome)}</p>
                        </div>
                      </div>
                    </td>
                  </tr>
                  <tr className="border-t border-gray-300 bg-gray-50">
                    <td className="px-4 py-2.5 text-sm font-bold text-gray-800">純資産合計</td>
                    <td className="px-4 py-2.5 text-right tabular-nums text-base font-bold text-gray-900">¥{fmt(totalEquity+netIncome)}</td>
                  </tr>
                  <tr className="border-t border-gray-300 bg-gray-50">
                    <td className="px-4 py-2.5 text-sm font-bold text-gray-800">負債・純資産合計</td>
                    <td className="px-4 py-2.5 text-right tabular-nums text-base font-bold text-gray-900">¥{fmt(totalLiabEq)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div className={`px-5 py-2.5 text-xs font-semibold ${bsDiff<1?"bg-emerald-500/10 text-green-600":"bg-orange-500/10 text-orange-700"}`}>
            {bsDiff<1 ? "✓ 貸借バランス：一致しています" : `⚠ 貸借差異：¥${fmt(bsDiff)}`}
          </div>
        </div>

        {/* 損益計算書 */}
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-gray-50">
          <div className="border-b border-gray-200 bg-gray-50 px-5 py-4">
            <h2 className="text-base font-bold text-gray-900">損益計算書 <span className="text-xs font-normal text-gray-500">P/L Statement</span></h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-gray-600">開始日</label>
                <input type="date" value={plStartDate} onChange={e=>setPlStartDate(e.target.value)}
                  className="mt-1 w-full rounded-lg border-2 border-green-300 bg-white px-2 py-1.5 text-sm text-gray-900 focus:border-green-600 focus:outline-none shadow-sm"/>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-600">終了日</label>
                <div className="flex gap-2">
                  <input type="date" value={plEndDate} onChange={e=>setPlEndDate(e.target.value)}
                    className="mt-1 flex-1 rounded-lg border-2 border-green-300 bg-white px-2 py-1.5 text-sm text-gray-900 focus:border-green-600 focus:outline-none shadow-sm"/>
                  {(plStartDate||plEndDate) && (
                    <button onClick={()=>{setPlStartDate("");setPlEndDate("");}}
                      className="mt-1 rounded-lg border-2 border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-100 shadow-sm">
                      クリア
                    </button>
                  )}
                </div>
              </div>
            </div>
            <p className="mt-2 text-xs text-gray-600">
              {plStartDate||plEndDate ? `期間：${plStartDate||"開始"}〜${plEndDate||"終了"} (${plFilteredJ.length}件)` : `全期間 (${journals.length}件)`}
            </p>
          </div>
          <table className="w-full">
            <tbody>
              <tr className="bg-emerald-500/20">
                <td colSpan={2} className="px-4 py-2 text-xs font-bold text-green-600">収益</td>
              </tr>
              {byType("収益").map(a=>(
                <tr key={a.id} className="border-b border-gray-100">
                  <td className="py-2.5 pl-8 pr-4 text-sm text-gray-700">{a.name}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums text-sm font-medium text-gray-900">¥{fmt(plBalances[a.id]??0)}</td>
                </tr>
              ))}
              <tr className="border-t border-gray-300 bg-gray-50">
                <td className="px-4 py-2.5 text-sm font-bold text-gray-800">収益合計</td>
                <td className="px-4 py-2.5 text-right tabular-nums text-base font-bold text-green-600">¥{fmt(plTotalRevenue)}</td>
              </tr>
              <tr className="bg-amber-500/20">
                <td colSpan={2} className="px-4 py-2 text-xs font-bold text-amber-300">費用</td>
              </tr>
              {byType("費用").map(a=>(
                <tr key={a.id} className="border-b border-gray-100">
                  <td className="py-2.5 pl-8 pr-4 text-sm text-gray-700">{a.name}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums text-sm font-medium text-gray-900">¥{fmt(plBalances[a.id]??0)}</td>
                </tr>
              ))}
              <tr className="border-t border-gray-300 bg-gray-50">
                <td className="px-4 py-2.5 text-sm font-bold text-gray-800">費用合計</td>
                <td className="px-4 py-2.5 text-right tabular-nums text-base font-bold text-orange-700">¥{fmt(plTotalExpense)}</td>
              </tr>
              <tr className="border-t-2 border-amber-400/40 bg-amber-600/10">
                <td className="px-4 py-3 text-sm font-bold text-amber-700">当期純利益</td>
                <td className={`px-4 py-3 text-right tabular-nums text-lg font-bold ${plNetIncome>=0?"text-green-600":"text-orange-700"}`}>¥{fmt(plNetIncome)}</td>
              </tr>
            </tbody>
          </table>
          {plTotalExpense>0 && (
            <div className="border-t border-gray-200 p-5">
              <p className="mb-3 text-sm font-bold uppercase tracking-widest text-gray-700">費用内訳</p>
              <div className="space-y-2">
                {byType("費用")
                  .filter(a=>(plBalances[a.id]??0)>0)
                  .sort((a,b)=>(plBalances[b.id]??0)-(plBalances[a.id]??0))
                  .map(a=>{
                    const pct=Math.round(((plBalances[a.id]??0)/plTotalExpense)*100);
                    return(
                      <div key={a.id}>
                        <div className="mb-0.5 flex justify-between text-xs">
                          <span className="text-gray-700">{a.name}</span>
                          <span className="text-amber-700/80">{pct}%</span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-gray-100">
                          <div className="h-full rounded-full bg-amber-600" style={{width:`${pct}%`}}/>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── 総勘定元帳タブ ───────────────────────────────────────────────────────────
function LedgerTab({ accounts, journals }){
  const [accountId, setAccountId] = useState("");
  const [fromDate,  setFromDate]  = useState("");
  const [toDate,    setToDate]    = useState("");

  const account       = accounts.find(a=>a.id===accountId);
  const isNormalDebit = account && ["資産","費用"].includes(account.type);

  const entries = useMemo(()=>{
    if(!accountId||!account) return [];
    const list=[];
    journals.forEach(j=>{
      (j.rows??[]).forEach(row=>{
        if(row.debit!==accountId && row.credit!==accountId) return;
        const isDebit = row.debit===accountId;
        const amt     = Number(row.amount);
        const change  = isDebit ? (isNormalDebit?amt:-amt) : (isNormalDebit?-amt:amt);
        const counter = accounts.find(a=>a.id===(isDebit?row.credit:row.debit));
        list.push({
          date:j.date, txnMemo:j.memo, rowMemo:row.rowMemo,
          counterName:counter?.name??(isDebit?row.credit:row.debit),
          counterType:counter?.type??"費用",
          debitAmt:isDebit?amt:0, creditAmt:isDebit?0:amt, change,
        });
      });
    });
    return list.sort((a,b)=>a.date.localeCompare(b.date));
  },[accountId,account,accounts,journals,isNormalDebit]);

  const filtered = useMemo(()=>entries.filter(e=>{
    if(fromDate && e.date<fromDate) return false;
    if(toDate   && e.date>toDate)   return false;
    return true;
  }),[entries,fromDate,toDate]);

  const withBalance = useMemo(()=>{
    let bal = account?.openingBalance??0;
    return filtered.map(e=>{ bal+=e.change; return {...e,balance:bal}; });
  },[filtered,account]);

  function handleExport(){
    if(!account||!withBalance.length) return;
    const hdr=["日付","相手科目","摘要","借方","貸方","残高"];
    const rows=withBalance.map(e=>[e.date,e.counterName,[e.txnMemo,e.rowMemo].filter(Boolean).join(" / "),
      e.debitAmt||"",e.creditAmt||"",e.balance]);
    downloadCsv(`元帳_${account.name}_${todayStr()}.csv`, toCsv([hdr,...rows]));
  }

  const iCls="rounded-xl border border-gray-300 bg-gray-100 px-3 py-2 text-sm text-gray-900 focus:border-amber-400/60 focus:outline-none";

  return(
    <div className="space-y-6">
      <div className="rounded-2xl border-2 border-green-300 bg-white p-5 shadow-lg">
        <h2 className="mb-4 text-base font-bold text-gray-900">総勘定元帳 <span className="text-xs font-normal text-gray-500">General Ledger</span></h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-700">勘定科目</label>
            <div className="relative">
              <select value={accountId} onChange={e=>setAccountId(e.target.value)}
                className="w-full appearance-none rounded-xl border-2 border-amber-400/50 bg-white px-3 py-2 pr-7 text-sm text-gray-900 font-medium focus:outline-none">
                <option value="">科目を選択してください</option>
                {BS_ORDER.flatMap(type=>{
                  const grp=accounts.filter(a=>a.type===type);
                  if(!grp.length) return [];
                  return [<optgroup key={type} label={`── ${type} ──`} style={{background:"#f3f4f6",color:"#374151",fontWeight:"bold"}}>
                    {grp.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}
                  </optgroup>];
                })}
              </select>
              <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-amber-500 text-xs">▾</span>
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-700">期間（開始）</label>
            <input type="date" value={fromDate} onChange={e=>setFromDate(e.target.value)} className={`w-full ${iCls}`}/>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-700">期間（終了）</label>
            <input type="date" value={toDate} onChange={e=>setToDate(e.target.value)} className={`w-full ${iCls}`}/>
          </div>
        </div>
        {account && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="rounded-lg px-3 py-1.5 text-sm font-bold"
                style={{border:"2px solid "+TYPE_COLORS[account.type].badge, background:"white", color:TYPE_COLORS[account.type].badge}}>
                {account.type}
              </span>
              <span className="text-sm font-bold text-gray-900">{account.name}</span>
              <span className="text-sm text-gray-600">期首残高：<span className="tabular-nums text-gray-700">¥{fmt(account.openingBalance??0)}</span></span>
              <span className="text-sm text-gray-600">{withBalance.length}件</span>
            </div>
            <button onClick={handleExport}
              className="rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-2 text-xs font-bold text-green-600 hover:bg-emerald-500/25">
              ⬇ CSV出力
            </button>
          </div>
        )}
      </div>

      {!accountId ? (
        <div className="rounded-2xl border border-gray-200 bg-gray-50 py-16 text-center text-gray-600">
          ↑ 科目を選択すると元帳が表示されます
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border-2 border-gray-200 bg-white shadow-lg">
          <table className="w-full text-sm" style={{minWidth:"760px"}}>
            <thead>
              <tr className="border-b-2 border-gray-200 bg-gradient-to-r from-amber-50 to-green-50 text-xs uppercase tracking-wider text-gray-700 font-semibold">
                <th className="px-4 py-3 text-left w-28">日付</th>
                <th className="px-4 py-3 text-left w-28">相手科目</th>
                <th className="px-4 py-3 text-left">摘要</th>
                <th className="px-4 py-3 text-right w-28"><span className="text-cyan-800/70">借方</span></th>
                <th className="px-4 py-3 text-right w-28"><span className="text-orange-700/70">貸方</span></th>
                <th className="px-4 py-3 text-right w-32">残高</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-100 bg-amber-50/30">
                <td className="px-4 py-2.5 text-gray-500 text-xs">—</td>
                <td className="px-4 py-2.5 text-gray-500 text-xs" colSpan={2}>期首残高</td>
                <td colSpan={2}/>
                <td className="px-4 py-2.5 text-right tabular-nums font-bold text-gray-700">¥{fmt(account?.openingBalance??0)}</td>
              </tr>
              {withBalance.length===0 ? (
                <tr><td colSpan={6} className="py-10 text-center text-sm text-gray-600">
                  {fromDate||toDate?"指定期間に取引がありません":"この科目の取引がありません"}
                </td></tr>
              ) : withBalance.map((e,i)=>(
                <tr key={i} className={`border-b border-gray-100 hover:bg-gray-50 ${i%2===0?"":"bg-green-50/30"}`}>
                  <td className="px-4 py-3 tabular-nums text-gray-700 whitespace-nowrap">{e.date}</td>
                  <td className="px-4 py-3">
                    <span className="inline-block rounded-md px-2 py-0.5 text-xs font-semibold"
                      style={{border:"2px solid "+TYPE_COLORS[e.counterType].badge, background:"white", color:TYPE_COLORS[e.counterType].badge}}>
                      {e.counterName}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    {e.txnMemo}{e.rowMemo && <span className="ml-1 text-gray-500">({e.rowMemo})</span>}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-cyan-800/80">
                    {e.debitAmt>0 ? `¥${fmt(e.debitAmt)}` : ""}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-orange-700/80">
                    {e.creditAmt>0 ? `¥${fmt(e.creditAmt)}` : ""}
                  </td>
                  <td className={`px-4 py-3 text-right tabular-nums font-semibold ${e.balance>=0?"text-gray-900":"text-orange-700"}`}>
                    ¥{fmt(e.balance)}
                  </td>
                </tr>
              ))}
            </tbody>
            {withBalance.length>0 && (
              <tfoot>
                <tr className="border-t-2 border-amber-400/30 bg-amber-600/8">
                  <td className="px-4 py-3 text-xs font-bold text-amber-700" colSpan={3}>合計</td>
                  <td className="px-4 py-3 text-right tabular-nums font-bold text-cyan-800">¥{fmt(withBalance.reduce((s,e)=>s+e.debitAmt,0))}</td>
                  <td className="px-4 py-3 text-right tabular-nums font-bold text-orange-700">¥{fmt(withBalance.reduce((s,e)=>s+e.creditAmt,0))}</td>
                  <td className={`px-4 py-3 text-right tabular-nums text-lg font-bold ${(withBalance[withBalance.length-1]?.balance??0)>=0?"text-gray-900":"text-orange-700"}`}>
                    ¥{fmt(withBalance[withBalance.length-1]?.balance??0)}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      )}
    </div>
  );
}

// ─── 科目設定タブ ─────────────────────────────────────────────────────────────
function SettingsTab({ accounts, setAccounts, partners, setPartners, items, setItems, appTitle, setAppTitle }){
  const [newName, setNewName] = useState("");
  const [newType, setNewType] = useState("費用");
  const [newOB,   setNewOB]   = useState("");
  const [editId,  setEditId]  = useState(null);
  const [editData,setEditData]= useState({});

  // 取引先管理
  const [pName, setPName] = useState("");
  const [pKana, setPKana] = useState("");
  const [pEditId,  setPEditId]  = useState(null);
  const [pEditData,setPEditData]= useState({});

  // 品目管理
  const [iName, setIName] = useState("");
  const [iCode, setICode] = useState("");
  const [iEditId,  setIEditId]  = useState(null);
  const [iEditData,setIEditData]= useState({});

  function handleAddPartner(){
    if(!pName.trim()) return;
    setPartners(prev=>[...prev,{id:genId(),name:pName.trim(),kana:pKana.trim()}]);
    setPName(""); setPKana("");
  }
  function savePEdit(id){
    setPartners(prev=>prev.map(p=>p.id===id?{...p,...pEditData}:p));
    setPEditId(null);
  }
  function handleAddItem(){
    if(!iName.trim()) return;
    setItems(prev=>[...prev,{id:genId(),name:iName.trim(),code:iCode.trim()}]);
    setIName(""); setICode("");
  }
  function saveIEdit(id){
    setItems(prev=>prev.map(i=>i.id===id?{...i,...iEditData}:i));
    setIEditId(null);
  }

  function handleAdd(){
    if(!newName.trim()) return;
    setAccounts(p=>[...p,{id:genId(),name:newName.trim(),type:newType,openingBalance:Number(newOB)||0}]);
    setNewName(""); setNewOB("");
  }
  function startEdit(a){ setEditId(a.id); setEditData({name:a.name,type:a.type,openingBalance:a.openingBalance}); }
  function saveEdit(id){ setAccounts(p=>p.map(a=>a.id===id?{...a,...editData,openingBalance:Number(editData.openingBalance)||0}:a)); setEditId(null); }

  const grouped = ACCOUNT_TYPES.reduce((o,t)=>{ o[t]=accounts.filter(a=>a.type===t); return o; },{});
  const iCls = "w-full rounded-xl border-2 border-amber-300 bg-white px-3 py-2.5 text-sm text-gray-900 placeholder-gray-600 focus:border-amber-400 focus:outline-none shadow-sm";

  return(
    <div className="space-y-8">
      {/* タイトル設定 */}
      <div className="rounded-2xl border-2 border-amber-300 bg-white p-6 shadow-lg">
        <div className="mb-4 flex items-center gap-2">
          <span className="text-2xl">🌱</span>
          <h2 className="text-lg font-bold text-green-800">アプリ名の設定</h2>
        </div>
        <div className="space-y-3">
          <label className="text-sm font-semibold text-gray-700">アプリのタイトル</label>
          <input value={appTitle} onChange={e=>setAppTitle(e.target.value)} 
            placeholder="例：わたしの家計簿"
            className="w-full rounded-xl border-2 border-amber-400 bg-white px-4 py-3 text-base font-medium text-gray-900 placeholder-gray-600 focus:border-amber-700 focus:outline-none shadow-sm"/>
          <p className="text-xs text-gray-600">💡 ヘッダーとフッターに表示されるタイトルを自由に変更できます</p>
        </div>
      </div>

      <div className="rounded-2xl border-2 border-green-300 bg-white p-6 shadow-lg">
        <div className="mb-4 flex items-center gap-2">
          <span className="text-2xl">📊</span>
          <h2 className="text-lg font-bold text-cyan-800">勘定科目の追加</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-4">
          <div className="space-y-1 sm:col-span-2">
            <label className="text-sm font-semibold text-gray-700">科目名</label>
            <input value={newName} onChange={e=>setNewName(e.target.value)} placeholder="例：水道光熱費" className={iCls}/>
          </div>
          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-700">属性</label>
            <div className="relative">
              <select value={newType} onChange={e=>setNewType(e.target.value)}
                className="w-full appearance-none rounded-xl border-2 border-green-300 bg-white px-3 py-2.5 pr-8 text-sm text-gray-700 font-medium focus:border-green-400 focus:outline-none shadow-sm">
                {ACCOUNT_TYPES.map(t=><option key={t} value={t}>{t}</option>)}
              </select>
              <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-green-600 text-xs">▾</span>
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-700">期首残高</label>
            <input type="number" value={newOB} onChange={e=>setNewOB(e.target.value)} placeholder="0" className={iCls}/>
          </div>
        </div>
        <button onClick={handleAdd} className="mt-4 rounded-xl bg-gradient-to-r from-green-200 to-amber-200 px-8 py-2.5 text-sm font-bold text-gray-900 hover:from-green-300 hover:to-amber-300 shadow-lg hover:shadow-xl transition-all active:scale-95">🌿 追加</button>
      </div>
      <div className="space-y-6">
        {ACCOUNT_TYPES.map(type=>{
          const c=TYPE_COLORS[type];
          return(
            <div key={type} className="overflow-hidden rounded-2xl border border-gray-200 bg-gray-50">
              <div className={`border-b border-gray-200 px-5 py-3 ${c.bg}`}>
                <span className={`text-sm font-bold ${c.text}`}>{type}</span>
                <span className="ml-2 text-xs text-gray-500">{grouped[type].length}科目</span>
              </div>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-xs text-gray-500">
                    <th className="px-4 py-2.5 text-left">科目名</th>
                    <th className="px-4 py-2.5 text-right">期首残高</th>
                    <th className="px-4 py-2.5 text-right">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {grouped[type].map(a=> editId===a.id ? (
                    <tr key={a.id} className="border-b border-gray-100 bg-gray-50">
                      <td className="px-4 py-2"><input value={editData.name} onChange={e=>setEditData(d=>({...d,name:e.target.value}))} className="w-full rounded-lg border border-amber-400/40 bg-gray-100 px-2 py-1 text-sm text-gray-900 focus:outline-none"/></td>
                      <td className="px-4 py-2"><input type="number" value={editData.openingBalance} onChange={e=>setEditData(d=>({...d,openingBalance:e.target.value}))} className="w-full rounded-lg border border-amber-400/40 bg-gray-100 px-2 py-1 text-right text-sm text-gray-900 focus:outline-none"/></td>
                      <td className="space-x-2 px-4 py-2 text-right">
                        <button onClick={()=>saveEdit(a.id)} className="rounded-lg bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-green-600 hover:bg-emerald-500/30">保存</button>
                        <button onClick={()=>setEditId(null)} className="rounded-lg bg-gray-100 px-3 py-1 text-sm text-gray-600 hover:bg-gray-100">戻す</button>
                      </td>
                    </tr>
                  ) : (
                    <tr key={a.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="px-4 py-3 text-gray-800">{a.name}</td>
                      <td className="px-4 py-3 text-right tabular-nums text-gray-700">¥{fmt(a.openingBalance??0)}</td>
                      <td className="space-x-2 px-4 py-3 text-right">
                        <button onClick={()=>startEdit(a)} className="rounded-lg bg-gray-100 px-3 py-1 text-sm text-gray-600 hover:bg-amber-600/20 hover:text-amber-700">編集</button>
                        <button onClick={()=>setAccounts(p=>p.filter(x=>x.id!==a.id))} className="rounded-lg bg-gray-100 px-3 py-1 text-sm text-gray-600 hover:bg-orange-500/20 hover:text-orange-700">削除</button>
                      </td>
                    </tr>
                  ))}
                  {!grouped[type].length && <tr><td colSpan={3} className="px-4 py-4 text-center text-xs text-gray-500">科目がありません</td></tr>}
                </tbody>
              </table>
            </div>
          );
        })}
      </div>

      {/* 取引先マスタ */}
      <div className="rounded-2xl border border-green-500/25 bg-green-500/5 p-6">
        <h2 className="mb-5 text-lg font-bold text-green-800">🏢 取引先マスタ</h2>
        {/* 新規追加 */}
        <div className="mb-5 grid gap-4 sm:grid-cols-[1fr_1fr_auto]">
          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-700">取引先名 *</label>
            <input value={pName} onChange={e=>setPName(e.target.value)} placeholder="例：株式会社〇〇"
              onKeyDown={e=>e.key==="Enter"&&handleAddPartner()}
              className={iCls}/>
          </div>
          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-700">よみがな（任意）</label>
            <input value={pKana} onChange={e=>setPKana(e.target.value)} placeholder="例：かぶしきがいしゃまるまる"
              onKeyDown={e=>e.key==="Enter"&&handleAddPartner()}
              className={iCls}/>
          </div>
          <div className="flex items-end">
            <button onClick={handleAddPartner} disabled={!pName.trim()}
              className="w-full rounded-xl bg-green-500 px-6 py-2.5 text-sm font-bold text-gray-900 hover:bg-green-700 disabled:opacity-40 active:scale-95">追加</button>
          </div>
        </div>
        {/* 一覧 */}
        <div className="overflow-hidden rounded-xl border border-gray-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-xs text-gray-500">
                <th className="px-4 py-2.5 text-left">取引先名</th>
                <th className="px-4 py-2.5 text-left">よみがな</th>
                <th className="px-4 py-2.5 text-right">操作</th>
              </tr>
            </thead>
            <tbody>
              {partners.length===0 && (
                <tr><td colSpan={3} className="px-4 py-6 text-center text-xs text-gray-500">取引先が登録されていません</td></tr>
              )}
              {[...partners].sort((a,b)=>(a.kana||a.name).localeCompare(b.kana||b.name,"ja")).map(p=>
                pEditId===p.id ? (
                  <tr key={p.id} className="border-b border-gray-100 bg-gray-50">
                    <td className="px-4 py-2">
                      <input value={pEditData.name} onChange={e=>setPEditData(d=>({...d,name:e.target.value}))}
                        className="w-full rounded-lg border border-green-500/40 bg-gray-100 px-2 py-1 text-sm text-gray-900 focus:outline-none"/>
                    </td>
                    <td className="px-4 py-2">
                      <input value={pEditData.kana||""} onChange={e=>setPEditData(d=>({...d,kana:e.target.value}))}
                        className="w-full rounded-lg border border-green-500/40 bg-gray-100 px-2 py-1 text-sm text-gray-900 focus:outline-none"/>
                    </td>
                    <td className="space-x-2 px-4 py-2 text-right">
                      <button onClick={()=>savePEdit(p.id)} className="rounded-lg bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-green-600 hover:bg-emerald-500/30">保存</button>
                      <button onClick={()=>setPEditId(null)} className="rounded-lg bg-gray-100 px-3 py-1 text-sm text-gray-600 hover:bg-gray-100">戻す</button>
                    </td>
                  </tr>
                ) : (
                  <tr key={p.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-800">{p.name}</td>
                    <td className="px-4 py-3 text-gray-600">{p.kana||"—"}</td>
                    <td className="space-x-2 px-4 py-3 text-right">
                      <button onClick={()=>{ setPEditId(p.id); setPEditData({name:p.name,kana:p.kana||""}); }}
                        className="rounded-lg bg-gray-100 px-3 py-1 text-sm text-gray-600 hover:bg-green-700/20 hover:text-green-600">編集</button>
                      <button onClick={()=>setPartners(prev=>prev.filter(x=>x.id!==p.id))}
                        className="rounded-lg bg-gray-100 px-3 py-1 text-sm text-gray-600 hover:bg-orange-500/20 hover:text-orange-700">削除</button>
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 品目マスタ */}
      <div className="rounded-2xl border border-green-300 bg-green-50 p-6">
        <h2 className="mb-5 text-lg font-bold text-green-800">📦 品目マスタ</h2>
        {/* 新規追加 */}
        <div className="mb-5 grid gap-4 sm:grid-cols-[1fr_1fr_auto]">
          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-700">品目名 *</label>
            <input value={iName} onChange={e=>setIName(e.target.value)} placeholder="例：ノートパソコン"
              onKeyDown={e=>e.key==="Enter"&&handleAddItem()}
              className={iCls}/>
          </div>
          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-700">品目コード（任意）</label>
            <input value={iCode} onChange={e=>setICode(e.target.value)} placeholder="例：PC-001"
              onKeyDown={e=>e.key==="Enter"&&handleAddItem()}
              className={iCls}/>
          </div>
          <div className="flex items-end">
            <button onClick={handleAddItem} disabled={!iName.trim()}
              className="w-full rounded-xl bg-green-500 px-6 py-2.5 text-sm font-bold text-gray-900 hover:bg-green-700 disabled:opacity-40 active:scale-95">追加</button>
          </div>
        </div>
        {/* 一覧 */}
        <div className="overflow-hidden rounded-xl border border-gray-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-xs text-gray-500">
                <th className="px-4 py-2.5 text-left">品目名</th>
                <th className="px-4 py-2.5 text-left">品目コード</th>
                <th className="px-4 py-2.5 text-right">操作</th>
              </tr>
            </thead>
            <tbody>
              {items.length===0 && (
                <tr><td colSpan={3} className="px-4 py-6 text-center text-xs text-gray-500">品目が登録されていません</td></tr>
              )}
              {[...items].sort((a,b)=>(a.code||a.name).localeCompare(b.code||b.name,"ja")).map(i=>
                iEditId===i.id ? (
                  <tr key={i.id} className="border-b border-gray-100 bg-gray-50">
                    <td className="px-4 py-2">
                      <input value={iEditData.name} onChange={e=>setIEditData(d=>({...d,name:e.target.value}))}
                        className="w-full rounded-lg border-2 border-green-400 bg-white px-2 py-1 text-sm text-gray-900 focus:outline-none"/>
                    </td>
                    <td className="px-4 py-2">
                      <input value={iEditData.code||""} onChange={e=>setIEditData(d=>({...d,code:e.target.value}))}
                        className="w-full rounded-lg border-2 border-green-400 bg-white px-2 py-1 text-sm text-gray-900 focus:outline-none"/>
                    </td>
                    <td className="space-x-2 px-4 py-2 text-right">
                      <button onClick={()=>saveIEdit(i.id)} className="rounded-lg bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-green-600 hover:bg-emerald-500/30">保存</button>
                      <button onClick={()=>setIEditId(null)} className="rounded-lg bg-gray-100 px-3 py-1 text-sm text-gray-600 hover:bg-gray-100">戻す</button>
                    </td>
                  </tr>
                ) : (
                  <tr key={i.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-800">{i.name}</td>
                    <td className="px-4 py-3 text-gray-600">{i.code||"—"}</td>
                    <td className="space-x-2 px-4 py-3 text-right">
                      <button onClick={()=>{ setIEditId(i.id); setIEditData({name:i.name,code:i.code||""}); }}
                        className="rounded-lg bg-gray-100 px-3 py-1 text-sm text-gray-600 hover:bg-green-700/20 hover:text-green-600">編集</button>
                      <button onClick={()=>setItems(prev=>prev.filter(x=>x.id!==i.id))}
                        className="rounded-lg bg-gray-100 px-3 py-1 text-sm text-gray-600 hover:bg-orange-500/20 hover:text-orange-700">削除</button>
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
function BackupTab({ accounts, journals, setAccounts, setJournals }){
  const td = todayStr();
  const [importType,    setImportType]    = useState("journals");
  const [importMode,    setImportMode]    = useState("append");
  const [importPreview, setImportPreview] = useState(null);
  const [importError,   setImportError]   = useState("");
  const [importSuccess, setImportSuccess] = useState("");
  const [fileName,      setFileName]      = useState("");
  const [exportStatus,  setExportStatus]  = useState(""); // エクスポート状態

  function handleExport(label, fn) {
    try {
      setExportStatus(`${label}をダウンロード中...`);
      fn();
      setTimeout(() => setExportStatus(`${label}をダウンロードしました ✓`), 500);
      setTimeout(() => setExportStatus(""), 3000);
    } catch (err) {
      setExportStatus(`エラー: ${err.message}`);
      console.error("Export error:", err);
      setTimeout(() => setExportStatus(""), 5000);
    }
  }

  function handleFileChange(e){
    const file=e.target.files?.[0]; if(!file) return;
    setFileName(file.name); setImportError(""); setImportSuccess(""); setImportPreview(null);
    const rd=new FileReader();
    rd.onload=ev=>{
      try{
        const parsed = importType==="journals" ? csvToJournals(ev.target.result) : csvToAccounts(ev.target.result);
        setImportPreview(parsed);
      }catch(err){ setImportError(err.message); }
    };
    rd.readAsText(file,"utf-8"); e.target.value="";
  }
  function handleImportConfirm(){
    if(!importPreview) return;
    if(importType==="journals") setJournals(p=>importMode==="replace"?importPreview:[...importPreview,...p]);
    else setAccounts(p=>importMode==="replace"?importPreview:[...importPreview,...p]);
    setImportSuccess(`${importMode==="replace"?"上書き":"追加"}完了：${importPreview.length}件`);
    setImportPreview(null); setFileName("");
  }
  function handleReset(){ setImportPreview(null); setImportError(""); setImportSuccess(""); setFileName(""); }

  const pHeaders = importType==="journals" ? ["日付","借方","貸方","金額"] : ["ID","科目名","属性","期首残高"];
  const pRow = (item) => importType==="journals"
    ? [(item.rows?.[0]?.date??item.date), item.rows?.[0]?.debit, item.rows?.[0]?.credit, `¥${fmt(item.rows?.[0]?.amount??0)}`]
    : [item.id, item.name, item.type, `¥${fmt(item.openingBalance)}`];

  return(
    <div className="space-y-8">
      {/* エクスポート */}
      <div className="rounded-2xl border border-emerald-400/25 bg-emerald-500/5 p-6">
        <div className="mb-4 flex items-center gap-3">
          <span className="text-2xl">📤</span>
          <div>
            <h2 className="text-base font-bold text-gray-900">CSVエクスポート（バックアップ）</h2>
            <p className="text-sm text-gray-600">データをCSVとして保存。Excelでも開けます。</p>
          </div>
        </div>
        {exportStatus && (
          <div className="mb-4 rounded-xl border-2 border-green-400 bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
            {exportStatus}
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            {label:"仕訳帳",    desc:`${journals.length}件`, sub:"txn_id,date,memo,debit,credit,amount,row_memo", fn:()=>downloadCsv(`仕訳帳_${td}.csv`,journalsToCsv(journals))},
            {label:"勘定科目",  desc:`${accounts.length}件`, sub:"id,name,type,openingBalance",                  fn:()=>downloadCsv(`勘定科目_${td}.csv`,accountsToCsv(accounts))},
          ].map(({label,desc,sub,fn})=>(
            <div key={label} className="rounded-xl border-2 border-gray-300 bg-white p-4 shadow-sm">
              <p className="mb-1 text-sm font-bold text-gray-900">{label}</p>
              <p className="mb-1 text-sm text-gray-600">{desc}</p>
              <p className="mb-3 font-mono text-xs text-gray-500 break-all">{sub}</p>
              <button 
                onClick={() => handleExport(label, fn)} 
                className="w-full rounded-xl border-2 border-green-500 bg-green-100 px-4 py-3 text-sm font-bold text-green-700 hover:bg-green-200 active:scale-95 touch-manipulation min-h-[44px]">
                ⬇ {label}をダウンロード
              </button>
            </div>
          ))}
          <div className="rounded-xl border-2 border-amber-400 bg-amber-50 p-4 shadow-sm">
            <p className="mb-1 text-sm font-bold text-gray-900">一括バックアップ</p>
            <p className="mb-1 text-sm text-gray-600">2ファイル同時ダウンロード</p>
            <p className="mb-3 font-mono text-xs text-gray-500"> </p>
            <button 
              onClick={() => handleExport("全データ", () => { 
                downloadCsv(`仕訳帳_${td}.csv`, journalsToCsv(journals)); 
                downloadCsv(`勘定科目_${td}.csv`, accountsToCsv(accounts)); 
              })}
              className="w-full rounded-xl border-2 border-amber-600 bg-amber-200 px-4 py-3 text-sm font-bold text-amber-900 hover:bg-amber-300 active:scale-95 touch-manipulation min-h-[44px]">
              ⬇ まとめてダウンロード
            </button>
          </div>
        </div>
      </div>

      {/* インポート */}
      <div className="rounded-2xl border border-cyan-300 bg-cyan-50 p-6">
        <div className="mb-4 flex items-center gap-3">
          <span className="text-2xl">📥</span>
          <div>
            <h2 className="text-base font-bold text-gray-900">CSVインポート（リストア）</h2>
            <p className="text-sm text-gray-600">バックアップCSVを読み込んでデータを復元します。</p>
          </div>
        </div>
        <div className="mb-5 rounded-xl border border-amber-400/20 bg-amber-600/8 px-4 py-3 text-xs text-amber-900">
          ⚠ 「上書き」を選ぶと既存データがすべて消えます。先にエクスポートでバックアップを取ってください。
        </div>
        <div className="mb-5 grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-700">インポート種別</label>
            <div className="flex gap-2">
              {[{v:"journals",l:"仕訳帳"},{v:"accounts",l:"勘定科目"}].map(({v,l})=>(
                <button key={v} onClick={()=>{setImportType(v);handleReset();}}
                  className={`flex-1 rounded-xl border-2 py-3 text-sm font-bold transition touch-manipulation min-h-[44px] ${importType===v?"border-blue-500 bg-blue-100 text-blue-800":"border-gray-300 bg-white text-gray-700 hover:bg-gray-50"}`}>{l}</button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-700">インポートモード</label>
            <div className="flex gap-2">
              {[{v:"append",l:"追加"},{v:"replace",l:"上書き"}].map(({v,l})=>(
                <button key={v} onClick={()=>setImportMode(v)}
                  className={`flex-1 rounded-xl border-2 py-3 text-sm font-bold transition touch-manipulation min-h-[44px] ${importMode===v?(v==="replace"?"border-orange-500 bg-orange-100 text-orange-800":"border-blue-500 bg-blue-100 text-blue-800"):"border-gray-300 bg-white text-gray-700 hover:bg-gray-50"}`}>{l}</button>
              ))}
            </div>
          </div>
        </div>
        {!importPreview && (
          <label className="group flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-gray-400 bg-white py-12 hover:border-blue-500 hover:bg-blue-50 transition touch-manipulation min-h-[120px]">
            <span className="text-5xl">📁</span>
            <span className="text-base font-bold text-gray-800 group-hover:text-blue-700">CSVファイルを選択</span>
            <span className="text-xs text-gray-500">タップしてファイルを選択</span>
            <input type="file" accept=".csv" className="hidden" onChange={handleFileChange}/>
          </label>
        )}
        {importError && (
          <div className="mt-4 rounded-xl border-2 border-orange-600 bg-rose-400/10 px-4 py-3">
            <p className="text-xs font-bold text-orange-700">❌ エラー：{importError}</p>
            <button onClick={handleReset} className="mt-2 text-sm text-gray-600 underline hover:text-gray-700">やり直す</button>
          </div>
        )}
        {importSuccess && (
          <div className="mt-4 rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3">
            <p className="text-xs font-bold text-green-600">✅ {importSuccess}</p>
          </div>
        )}
        {importPreview && (
          <div className="mt-4 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-gray-900">📋 プレビュー <span className="text-xs font-normal text-gray-600">{importPreview.length}件</span></p>
              <button onClick={handleReset} className="text-xs text-gray-500 underline hover:text-gray-700">キャンセル</button>
            </div>
            <p className="text-xs text-gray-500">ファイル：{fileName}</p>
            <div className="overflow-x-auto rounded-xl border border-gray-200">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50 text-gray-600">
                    {pHeaders.map(h=><th key={h} className="px-3 py-2 text-left">{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {importPreview.slice(0,8).map((item,i)=>(
                    <tr key={i} className="border-b border-gray-100">
                      {pRow(item).map((v,j)=><td key={j} className="px-3 py-2 text-gray-700">{v}</td>)}
                    </tr>
                  ))}
                  {importPreview.length>8 && <tr><td colSpan={pHeaders.length} className="px-3 py-2 text-center text-gray-500">…他{importPreview.length-8}件</td></tr>}
                </tbody>
              </table>
            </div>
            <div className={`rounded-xl px-4 py-3 text-xs font-semibold ${importMode==="replace"?"border-2 border-orange-600 bg-rose-400/10 text-orange-700":"border border-blue-400/20 bg-blue-400/8 text-cyan-800"}`}>
              {importMode==="replace" ? `⚠ 上書き：既存${importType==="journals"?"仕訳"+journals.length+"件":"科目"+accounts.length+"件"}が削除されます` : `＋ 追加：${importPreview.length}件を追加します`}
            </div>
            <button onClick={handleImportConfirm}
              className={`w-full rounded-xl py-4 text-base font-bold transition touch-manipulation min-h-[52px] shadow-lg ${importMode==="replace"?"bg-orange-500 hover:bg-orange-600 text-white":"bg-blue-500 hover:bg-blue-600 text-white"}`}>
              {importMode==="replace" ? "⚠ 上書きインポート" : "＋ 追加インポートを実行"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── メインApp ────────────────────────────────────────────────────────────────
const TABS = [
  { id:"journal",  label:"仕訳入力",    icon:"✍"  },
  { id:"report",   label:"財務レポート",icon:"📊" },
  { id:"ledger",   label:"総勘定元帳",  icon:"📒" },
  { id:"settings", label:"科目設定",    icon:"⚙"  },
  { id:"backup",   label:"バックアップ",icon:"💾" },
];

export default function App(){
  const [tab, setTab] = useState("journal");
  const [_journals,    _setJournals,    journalsLoaded] = usePersistedState("bk-journals",    INITIAL_JOURNALS);
  const [accounts,     setAccounts,     accountsLoaded] = usePersistedState("bk-accounts",    INITIAL_ACCOUNTS);
  const [attachStore,  setAttachStore,  attachLoaded  ] = usePersistedState("bk-attachments", {});
  const [partners,     setPartners,     partnersLoaded] = usePersistedState("bk-partners",    []);
  const [items,        setItems,        itemsLoaded   ] = usePersistedState("bk-items",       []);
  const [appTitle,     setAppTitle,     titleLoaded   ] = usePersistedState("bk-app-title",   "わたしの家計簿");

  // 旧フォーマット移行
  const journals = useMemo(()=>(_journals||[]).map(migrateJournal), [_journals]);
  const setJournals = useCallback((updater)=>{
    _setJournals(prev=>{
      const migrated=(prev||[]).map(migrateJournal);
      return typeof updater==="function" ? updater(migrated) : updater;
    });
  },[_setJournals]);

  const balances    = useMemo(()=>calcBalances(accounts,journals),  [accounts,journals]);
  const totalAssets = accounts.filter(a=>a.type==="資産").reduce((s,a)=>s+(balances[a.id]??0),0);
  const netIncome   = accounts.filter(a=>a.type==="収益").reduce((s,a)=>s+(balances[a.id]??0),0)
                    - accounts.filter(a=>a.type==="費用").reduce((s,a)=>s+(balances[a.id]??0),0);
  const isLoading   = !journalsLoaded || !accountsLoaded || !attachLoaded || !partnersLoaded || !itemsLoaded || !titleLoaded;

  return(
    <div className="min-h-screen" style={{
      background:"linear-gradient(135deg, #f5f1e8 0%, #e8f5e9 25%, #f1f8f4 50%, #faf8f3 75%, #f5f1e8 100%)",
      fontFamily:"'Hiragino Kaku Gothic ProN','Noto Sans JP',sans-serif",
    }}>
      <header className="border-b-2 border-gray-300 bg-gradient-to-r from-amber-50 to-green-50 backdrop-blur-lg shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <h1 className="flex items-center gap-2 text-xl font-black tracking-tight">
            <span className="text-2xl">🌿</span>
            <span className="text-green-800 font-black">{appTitle}</span>
          </h1>
          <div className="flex items-center gap-6 text-right">
            {isLoading ? <span className="animate-pulse text-xs text-gray-600">読み込み中…</span> : (
              <>
                <div><p className="text-xs text-gray-600">総資産</p><p className="tabular-nums text-base font-bold text-cyan-800">¥{fmt(totalAssets)}</p></div>
                <div><p className="text-xs text-gray-600">当期純利益</p><p className={`tabular-nums text-base font-bold ${netIncome>=0?"text-green-700":"text-rose-500"}`}>¥{fmt(netIncome)}</p></div>
              </>
            )}
          </div>
        </div>
      </header>

      <nav className="border-b-2 border-gray-300 bg-white backdrop-blur-sm shadow-sm">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex gap-1 overflow-x-auto">
            {TABS.map(t=>(
              <button key={t.id} onClick={()=>setTab(t.id)}
                className={`relative flex shrink-0 items-center gap-2 px-4 py-4 text-sm font-semibold transition-all rounded-t-xl ${tab===t.id?"bg-white text-amber-700 shadow-lg scale-105":"text-gray-500 hover:text-gray-700 hover:bg-white"}`}>
                <span className="text-lg">{t.icon}</span><span>{t.label}</span>
                {tab===t.id && <span className="absolute bottom-0 left-0 right-0 h-1 rounded-full bg-gradient-to-r from-amber-500 to-green-500"/>}
              </button>
            ))}
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-6 py-8">
        {isLoading ? (
          <div className="flex items-center justify-center py-24 text-gray-500">データを読み込んでいます…</div>
        ) : (
          <>
            {tab==="journal"  && <JournalTab  accounts={accounts} journals={journals} setJournals={setJournals} attachStore={attachStore} setAttachStore={setAttachStore} partners={partners} setPartners={setPartners} items={items} setItems={setItems}/>}
            {tab==="report"   && <ReportTab   accounts={accounts} journals={journals}/>}
            {tab==="ledger"   && <LedgerTab   accounts={accounts} journals={journals}/>}
            {tab==="settings" && <SettingsTab accounts={accounts} setAccounts={setAccounts} partners={partners} setPartners={setPartners} items={items} setItems={setItems} appTitle={appTitle} setAppTitle={setAppTitle}/>}
            {tab==="backup"   && <BackupTab   accounts={accounts} journals={journals} setAccounts={setAccounts} setJournals={setJournals}/>}
          </>
        )}
      </main>

      <footer className="border-t-2 border-gray-300 bg-white py-6 text-center text-sm text-gray-500 backdrop-blur-sm">
        <div className="flex items-center justify-center gap-2">
          <span>🌿</span>
          <span>{appTitle} — データはブラウザに自動保存されます</span>
          <span>🌿</span>
        </div>
      </footer>
    </div>
  );
}
