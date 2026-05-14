import { useState, useEffect } from "react";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  AreaChart, Area,
  ScatterChart, Scatter, ZAxis,
  LineChart, Line,
} from "recharts";

/* ═══════════════════════════════════════════════
   THEME TOKENS
═══════════════════════════════════════════════ */
const LIGHT = {
  id: "light",
  pageBg: "#f6f8fb",
  sidebar: "#ffffff",
  sidebarBorder: "#e8ecf1",
  card: "#ffffff",
  cardBorder: "#e8ecf1",
  cardShadow: "0 2px 12px rgba(0,0,0,0.06)",
  cardHoverShadow: "0 6px 24px rgba(79,100,249,0.10)",
  text: "#111827",
  textSecondary: "#4b5563",
  textMuted: "#9ca3af",
  navActiveBg: "#eef2ff",
  navActiveText: "#4338ca",
  navHoverBg: "#f9fafb",
  inputBg: "#f9fafb",
  inputBorder: "#e5e7eb",
  inputText: "#111827",
  hintBg: "#eff6ff",
  hintBorder: "#bfdbfe",
  hintText: "#1d4ed8",
  tableHead: "#f9fafb",
  tableBorder: "#f1f3f7",
  tableAlt: "#fcfcfe",
  tableHover: "#f0f4ff",
  gridLine: "#f0f3f8",
  axisText: "#9ca3af",
  tag: { danger: { bg:"#fff1f2", text:"#e11d48", border:"#fecdd3" }, unstable: { bg:"#fff7ed", text:"#c2410c", border:"#fed7aa" } },
  toggleBg: "#f3f4f6",
  toggleHover: "#e5e7eb",
};

const DARK = {
  id: "dark",
  pageBg: "#0d1117",
  sidebar: "#161b22",
  sidebarBorder: "#21262d",
  card: "#161b22",
  cardBorder: "#21262d",
  cardShadow: "0 2px 12px rgba(0,0,0,0.3)",
  cardHoverShadow: "0 6px 24px rgba(139,92,246,0.12)",
  text: "#f0f6fc",
  textSecondary: "#8b949e",
  textMuted: "#484f58",
  navActiveBg: "rgba(88,96,246,0.15)",
  navActiveText: "#818cf8",
  navHoverBg: "rgba(255,255,255,0.04)",
  inputBg: "#0d1117",
  inputBorder: "#30363d",
  inputText: "#c9d1d9",
  hintBg: "rgba(30,58,138,0.2)",
  hintBorder: "rgba(59,130,246,0.2)",
  hintText: "#60a5fa",
  tableHead: "#1c2129",
  tableBorder: "#21262d",
  tableAlt: "#1a1f28",
  tableHover: "rgba(88,96,246,0.08)",
  gridLine: "#21262d",
  axisText: "#484f58",
  tag: { danger: { bg:"rgba(225,29,72,0.1)", text:"#fb7185", border:"rgba(225,29,72,0.2)" }, unstable: { bg:"rgba(234,88,12,0.1)", text:"#fb923c", border:"rgba(234,88,12,0.2)" } },
  toggleBg: "#21262d",
  toggleHover: "#30363d",
};

/* ═══════════════════════════════════════════════
   DATA
═══════════════════════════════════════════════ */
const KPI_ROWS = [
  [
    { label:"Total Unique IPs",   value:"117",          color:"#3b82f6", bg:"#eff6ff", icon:"🌐" },
    { label:"Safe Occurrences",   value:"371",          color:"#10b981", bg:"#ecfdf5", icon:"✅" },
    { label:"Risk Occurrences",   value:"1,181",        color:"#f59e0b", bg:"#fffbeb", icon:"⚠️" },
    { label:"Danger Occurrences", value:"206",          color:"#ef4444", bg:"#fef2f2", icon:"🚨" },
  ],
  [
    { label:"Blocked IPs",        value:"30",           color:"#ef4444", bg:"#fef2f2", icon:"🚫" },
    { label:"Avg Sent Ratio",     value:"93.9%",        color:"#8b5cf6", bg:"#f5f3ff", icon:"📊" },
    { label:"Avg Growth Rate",    value:"82.4%",        color:"#0ea5e9", bg:"#f0f9ff", icon:"📈" },
    { label:"Avg Limit Usage",    value:"84.1%",        color:"#ec4899", bg:"#fdf2f8", icon:"📉" },
  ],
  [
    { label:"Global Error Rate",  value:"5.2%",         color:"#f97316", bg:"#fff7ed", icon:"⚡" },
    { label:"Total Sent Volume",  value:"23,748,575",   color:"#7c3aed", bg:"#f5f3ff", icon:"📨" },
    { label:"Total Success Vol",  value:"22,950,635",   color:"#059669", bg:"#ecfdf5", icon:"🎯" },
  ],
];

const RISK_DIST = [
  { name:"Risk",      value:67.2, color:"#f59e0b" },
  { name:"Safe",      value:21.1, color:"#10b981" },
  { name:"Dangerous", value:11.7, color:"#ef4444" },
];

const ERROR_FREQ = [
  { name:"Connection closed",      count:35, fill:"#dc2626" },
  { name:"Rate limit IP Netblock", count:29, fill:"#ea580c" },
  { name:"Other",                  count:10, fill:"#d97706" },
  { name:"Rate limit DKIM",        count:9,  fill:"#ca8a04" },
  { name:"Rate limit SPF",         count:8,  fill:"#65a30d" },
];

const HOURS_RANGE = Array.from({length:25},(_,i)=>i-6);
const DAYS = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
const heatmapData = DAYS.map((d,di) =>
  HOURS_RANGE.map((h) => {
    if (di===2 && h===17) return 62;
    if (di===2 && h>=14 && h<=16) return [5,10,15][h-14];
    if (di===3 && h>=10 && h<=18) return Math.floor(1+Math.random()*7);
    return 0;
  })
);
const heatColor = v => v===0?"#f8fafc":v<10?"#fde8e8":v<30?"#fca5a5":v<50?"#ef4444":"#991b1b";

const areaData = (() => {
  const pts = Array.from({length:25},(_,i)=>i);
  return pts.map((i)=>{
    const f=i/24, tot=Math.round(1600-1500*f+(Math.random()-.5)*40);
    const d=Math.round(tot*(0.12-0.04*f)), r=Math.round(tot*(0.68+0.05*f)), s=Math.max(0,tot-d-r);
    return { time: i===0?"Apr 8 00:00": i===24?"Apr 9 00:00":`${String(i).padStart(2,"0")}:00`, Dangerous:d, Risk:r, Safe:s };
  });
})();

const volData = areaData.map((d,i)=>({
  time:d.time,
  "Total Sent":Math.round(22e6*(1-i/24)),
  "Total Successful":Math.round(21e6*(1-i/24)),
}));

const SCATTER = [
  {type:"Other",             x:10000,y:1, z:250,color:"#3b82f6"},
  {type:"Rate limit DKIM",   x:15000,y:2, z:250,color:"#8b5cf6"},
  {type:"Connection closed", x:20000,y:1, z:250,color:"#ef4444"},
  {type:"Rate limit SPF",    x:50000,y:2, z:250,color:"#f97316"},
  {type:"Other",             x:47000,y:10,z:450,color:"#3b82f6"},
  {type:"Rate limit Netblock",x:48000,y:28,z:700,color:"#10b981"},
  {type:"Other",             x:49000,y:30,z:700,color:"#3b82f6"},
  {type:"Rate limit SPF",    x:80000,y:1, z:250,color:"#f97316"},
];

const TOP_IPS = [
  {idx:66,ip:"23.19.114.9",   risk:"Dangerous",error:"Rate limit DKIM",latVol:5400, maxVol:45850,ratio:0.5191,growth:0.1538,errFreq:0.5385,blocked:1,score:18.5,cat:"Unstable"},
  {idx:40,ip:"198.12.123.229",risk:"Dangerous",error:"Other",          latVol:5096, maxVol:47040,ratio:0.8836,growth:1.8235,errFreq:0.2353,blocked:1,score:30.6,cat:"Unstable"},
  {idx:45,ip:"198.12.123.234",risk:"Dangerous",error:"No error",        latVol:5096, maxVol:47040,ratio:0.8836,growth:1.8235,errFreq:0.2353,blocked:1,score:30.6,cat:"Unstable"},
  {idx:42,ip:"198.12.123.231",risk:"Dangerous",error:"No error",        latVol:5096, maxVol:47040,ratio:0.8836,growth:1.8235,errFreq:0.2353,blocked:1,score:30.6,cat:"Unstable"},
  {idx:46,ip:"198.12.123.235",risk:"Dangerous",error:"No error",        latVol:5096, maxVol:47040,ratio:0.8836,growth:0.1765,errFreq:0.1765,blocked:1,score:32.9,cat:"Unstable"},
];

const fmtM = v => v>=1e6?`${(v/1e6).toFixed(1)}M`:v>=1e3?`${(v/1e3).toFixed(0)}k`:String(v);

/* ═══════════════════════════════════════════════
   SHARED COMPONENTS
═══════════════════════════════════════════════ */
function Card({ t, children, style={}, hover=false }) {
  const [h,setH] = useState(false);
  return (
    <div
      onMouseEnter={()=>hover&&setH(true)} onMouseLeave={()=>hover&&setH(false)}
      style={{
        background:t.card, borderRadius:14, border:`1px solid ${t.cardBorder}`,
        boxShadow: h ? t.cardHoverShadow : t.cardShadow,
        padding:24, transition:"box-shadow .2s, transform .2s",
        transform: h?"translateY(-2px)":"none", ...style
      }}
    >{children}</div>
  );
}

function SectionLabel({ t, children }) {
  return (
    <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:18}}>
      <div style={{width:3,height:18,borderRadius:2,background:"linear-gradient(180deg,#3b82f6,#8b5cf6)"}}/>
      <h2 style={{margin:0,fontSize:16,fontWeight:700,color:t.text,letterSpacing:"-0.2px"}}>{children}</h2>
    </div>
  );
}

function ChartCard({ t, title, caption, hint, children, style={} }) {
  return (
    <Card t={t} style={style}>
      <div style={{fontSize:14,fontWeight:700,color:t.text,marginBottom:18,letterSpacing:"-0.2px"}}>{title}</div>
      {children}
      {caption && <p style={{fontSize:12,color:t.textMuted,margin:"14px 0 0",lineHeight:1.6}}>{caption}</p>}
      {hint && (
        <div style={{background:t.hintBg,border:`1px solid ${t.hintBorder}`,borderRadius:8,padding:"9px 13px",fontSize:12.5,color:t.hintText,marginTop:12,lineHeight:1.5}}>
          {hint}
        </div>
      )}
    </Card>
  );
}

/* Custom dark tooltip */
const DarkTip = ({active,payload,label,formatter}) => {
  if (!active||!payload?.length) return null;
  return (
    <div style={{background:"#111827",borderRadius:10,padding:"10px 14px",fontSize:12,color:"#f9fafb",boxShadow:"0 8px 24px rgba(0,0,0,.25)",border:"1px solid rgba(255,255,255,.08)"}}>
      {label && <div style={{fontWeight:700,marginBottom:6,color:"#9ca3af",fontSize:11}}>{label}</div>}
      {payload.map((p,i)=>(
        <div key={i} style={{color:p.color||"#fff",marginBottom:2}}>
          <span style={{color:"#9ca3af"}}>{p.name}: </span>
          <strong>{formatter?formatter(p.value):typeof p.value==="number"&&p.value>1000?p.value.toLocaleString():p.value}</strong>
        </div>
      ))}
    </div>
  );
};

/* ═══════════════════════════════════════════════
   PIE LABEL (clean outside labels)
═══════════════════════════════════════════════ */
const PieOuterLabel = ({cx,cy,midAngle,outerRadius,name,value,fill}) => {
  const R=Math.PI/180, r=outerRadius+36;
  const x=cx+r*Math.cos(-midAngle*R), y=cy+r*Math.sin(-midAngle*R);
  const lx=cx+(outerRadius+16)*Math.cos(-midAngle*R), ly=cy+(outerRadius+16)*Math.sin(-midAngle*R);
  return (
    <g>
      <line x1={cx+(outerRadius+2)*Math.cos(-midAngle*R)} y1={cy+(outerRadius+2)*Math.sin(-midAngle*R)} x2={lx} y2={ly} stroke={fill} strokeWidth={1.5}/>
      <circle cx={lx} cy={ly} r={2} fill={fill}/>
      <text x={x+(x>cx?4:-4)} y={y} textAnchor={x>cx?"start":"end"} dominantBaseline="central" fontSize={12} fontFamily="DM Sans" fontWeight={600} fill={fill}>{name}</text>
      <text x={x+(x>cx?4:-4)} y={y+16} textAnchor={x>cx?"start":"end"} dominantBaseline="central" fontSize={11} fontFamily="DM Sans" fill="#6b7280">{value}%</text>
    </g>
  );
};

/* ═══════════════════════════════════════════════
   HEATMAP
═══════════════════════════════════════════════ */
function Heatmap({ t }) {
  const [tip,setTip]=useState(null);
  const cW=22, cH=20, labelW=36;
  return (
    <div style={{position:"relative"}}>
      {/* Hour axis */}
      <div style={{display:"flex",marginLeft:labelW,marginBottom:3}}>
        {HOURS_RANGE.filter((_,i)=>i%4===0).map(h=>(
          <div key={h} style={{width:cW*4,fontSize:10,color:t.textMuted,flexShrink:0}}>{h < 0 ? h : `+${h}`}h</div>
        ))}
        <div style={{width:cW,fontSize:10,color:t.textMuted}}>+18</div>
      </div>

      {/* Grid */}
      {DAYS.map((day,di)=>(
        <div key={day} style={{display:"flex",alignItems:"center",marginBottom:2}}>
          <div style={{width:labelW,fontSize:10.5,color:t.textMuted,fontWeight:600,flexShrink:0}}>{day}</div>
          {HOURS_RANGE.map((h,hi)=>{
            const v=heatmapData[di][hi];
            return (
              <div key={h}
                onMouseEnter={e=>setTip({x:e.clientX,y:e.clientY,day,h,v})}
                onMouseLeave={()=>setTip(null)}
                style={{
                  width:cW-2, height:cH-2, margin:1, borderRadius:3, cursor:"pointer",
                  background: v===0 ? t.gridLine : heatColor(v),
                  transition:"transform .12s",flexShrink:0,
                }}
                onMouseOver={e=>{e.currentTarget.style.transform="scale(1.25)";e.currentTarget.style.zIndex=5}}
                onMouseOut={e=>{e.currentTarget.style.transform="scale(1)";e.currentTarget.style.zIndex=0}}
              />
            );
          })}
        </div>
      ))}

      {/* Legend */}
      <div style={{display:"flex",alignItems:"center",gap:8,marginTop:12,marginLeft:labelW}}>
        <span style={{fontSize:11,color:t.textMuted}}>Low</span>
        <div style={{width:100,height:7,borderRadius:4,background:"linear-gradient(to right,#fde8e8,#fca5a5,#ef4444,#991b1b)"}}/>
        <span style={{fontSize:11,color:t.textMuted}}>High</span>
        <span style={{fontSize:11,color:t.textMuted,marginLeft:6}}>— Errors/hour</span>
      </div>

      {tip && (
        <div style={{position:"fixed",left:tip.x+12,top:tip.y-12,background:"#111827",color:"#f9fafb",borderRadius:8,padding:"7px 11px",fontSize:12,zIndex:9999,pointerEvents:"none",boxShadow:"0 4px 16px rgba(0,0,0,.3)"}}>
          <strong>{tip.day}</strong> · Hour {tip.h}: <span style={{color:"#fca5a5"}}><strong>{tip.v}</strong> errors</span>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════
   BOX PLOT (SVG)
═══════════════════════════════════════════════ */
function BoxPlotSVG({ t }) {
  const W=360,H=230,pL=52,pR=16,pT=16,pB=28;
  const yMax=220000, pH=H-pT-pB, pW=W-pL-pR;
  const toY=v=>pT+pH-(v/yMax)*pH;
  const ticks=[0,50000,100000,150000,200000];
  const boxes=[
    {min:241,q1:12000,med:38000,q3:88000,max:180000,out:224000,fill:"#3b82f6",label:"Sent Volume",cx:pL+pW*.35},
    {min:0,  q1:10000,med:35000,q3:82000,max:165000,out:210000,fill:"#10b981",label:"Successful",cx:pL+pW*.7},
  ];
  return (
    <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{overflow:"visible"}}>
      {ticks.map(v=>(
        <g key={v}>
          <line x1={pL} x2={W-pR} y1={toY(v)} y2={toY(v)} stroke={t.gridLine} strokeWidth={1}/>
          <text x={pL-6} y={toY(v)} textAnchor="end" dominantBaseline="middle" fontSize={10} fill={t.axisText} fontFamily="DM Sans">
            {v===0?"0":`${v/1000}k`}
          </text>
        </g>
      ))}
      {boxes.map((b,i)=>{
        const bw=38,x1=b.cx-bw/2,x2=b.cx+bw/2;
        return (
          <g key={i}>
            {/* outlier */}
            <circle cx={b.cx} cy={toY(b.out)} r={3.5} fill={b.fill} opacity={.45} stroke={b.fill} strokeWidth={1}/>
            {/* dashed connector to whisker */}
            <line x1={b.cx} x2={b.cx} y1={toY(b.out)+4} y2={toY(b.max)} stroke={b.fill} strokeWidth={1} strokeDasharray="3,2" opacity={.5}/>
            {/* upper whisker */}
            <line x1={b.cx} x2={b.cx} y1={toY(b.max)} y2={toY(b.q3)} stroke={b.fill} strokeWidth={1.5}/>
            <line x1={x1+6} x2={x2-6} y1={toY(b.max)} y2={toY(b.max)} stroke={b.fill} strokeWidth={1.5}/>
            {/* IQR box with gradient */}
            <rect x={x1} y={toY(b.q3)} width={bw} height={Math.max(0,toY(b.q1)-toY(b.q3))} fill={b.fill} opacity={.65} rx={5}/>
            {/* median */}
            <line x1={x1} x2={x2} y1={toY(b.med)} y2={toY(b.med)} stroke="#fff" strokeWidth={2.5}/>
            {/* lower whisker */}
            <line x1={b.cx} x2={b.cx} y1={toY(b.q1)} y2={toY(b.min)} stroke={b.fill} strokeWidth={1.5}/>
            <line x1={x1+6} x2={x2-6} y1={toY(b.min)} y2={toY(b.min)} stroke={b.fill} strokeWidth={1.5}/>
            {/* label */}
            <text x={b.cx} y={H-6} textAnchor="middle" fontSize={11} fill={t.textSecondary} fontFamily="DM Sans" fontWeight={600}>{b.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

/* ═══════════════════════════════════════════════
   SANKEY-STYLE
═══════════════════════════════════════════════ */
function SankeySVG({ t }) {
  const W=380,H=200;
  return (
    <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{overflow:"visible"}}>
      {/* track */}
      <rect x={18} y={18} width={W-36} height={H-36} rx={60} fill="none" stroke={t.gridLine} strokeWidth={14}/>
      {/* flow Risk→Safe */}
      <path d={`M 76 ${H/2-24} C 76 38, ${W-76} 38, ${W-76} ${H/2-12}`} fill="none" stroke="rgba(245,158,11,.2)" strokeWidth={18} strokeLinecap="round"/>
      {/* flow Risk→Dangerous */}
      <path d={`M 76 ${H/2+8} C 76 ${H-44}, ${W/2} ${H-66}, ${W/2} ${H/2+20}`} fill="none" stroke="rgba(239,68,68,.15)" strokeWidth={10} strokeLinecap="round"/>

      {/* Risk bar */}
      <rect x={18} y={H/2-40} width={10} height={80} rx={4} fill="#f59e0b"/>
      <text x={36} y={H/2-46} fontSize={12} fontWeight={700} fill="#f59e0b" fontFamily="DM Sans">Risk</text>
      <text x={36} y={H/2-30} fontSize={10.5} fill={t.textMuted} fontFamily="DM Sans">67.2%</text>

      {/* Safe bar */}
      <rect x={W-28} y={H/2-28} width={10} height={56} rx={4} fill="#10b981"/>
      <text x={W-36} y={H/2-36} fontSize={12} fontWeight={700} fill="#10b981" fontFamily="DM Sans" textAnchor="end">Safe</text>
      <text x={W-36} y={H/2-20} fontSize={10.5} fill={t.textMuted} fontFamily="DM Sans" textAnchor="end">21.1%</text>

      {/* Dangerous bar */}
      <rect x={W/2-5} y={H-46} width={10} height={32} rx={4} fill="#ef4444"/>
      <text x={W/2} y={H-54} fontSize={11} fontWeight={700} fill="#ef4444" fontFamily="DM Sans" textAnchor="middle">Dangerous</text>
      <text x={W/2} y={H-40} fontSize={10} fill={t.textMuted} fontFamily="DM Sans" textAnchor="middle">11.7%</text>
    </svg>
  );
}

/* ═══════════════════════════════════════════════
   KPI CARD
═══════════════════════════════════════════════ */
function KpiCard({ label, value, color, bg, icon, t }) {
  const [h,setH]=useState(false);
  const isDark = t.id==="dark";
  const cardBg = isDark ? t.card : bg;
  return (
    <div
      onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)}
      style={{
        background: cardBg, borderRadius:14,
        border: `1px solid ${isDark ? t.cardBorder : color+"22"}`,
        padding:"18px 20px",
        boxShadow: h ? `0 6px 20px ${color}22` : t.cardShadow,
        transition:"all .2s", transform: h?"translateY(-2px)":"none",
        cursor:"default", position:"relative",overflow:"hidden",
      }}
    >
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
        <div>
          <div style={{fontSize:11,color: isDark ? t.textMuted : color+"aa",fontWeight:600,textTransform:"uppercase",letterSpacing:.8,marginBottom:10}}>{label}</div>
          <div style={{fontSize:26,fontWeight:800,color: isDark ? color : color,letterSpacing:"-1px",lineHeight:1}}>{value}</div>
        </div>
        <div style={{width:36,height:36,borderRadius:10,background: isDark ? color+"18" : color+"15",display:"flex",alignItems:"center",justifyContent:"center",fontSize:17,flexShrink:0}}>{icon}</div>
      </div>
      <div style={{position:"absolute",bottom:0,left:0,right:0,height:2.5,background:`linear-gradient(90deg,${color},${color}55)`}}/>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   STAT BLOCK
═══════════════════════════════════════════════ */
function StatBlock({ label, value, accent, t }) {
  return (
    <div style={{textAlign:"center",padding:"12px 8px",borderRight:`1px solid ${t.cardBorder}`}}>
      <div style={{fontSize:22,fontWeight:800,color:accent,letterSpacing:"-0.5px",lineHeight:1.1}}>{value}</div>
      <div style={{fontSize:11,color:t.textMuted,marginTop:7,textTransform:"uppercase",letterSpacing:.6,fontWeight:600,lineHeight:1.4}}>{label}</div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   SELECT (theme-aware)
═══════════════════════════════════════════════ */
function Select({ t, value, onChange, options }) {
  return (
    <select value={value} onChange={e=>onChange(e.target.value)} style={{
      width:"100%",padding:"7px 10px",borderRadius:8,
      border:`1px solid ${t.inputBorder}`,background:t.inputBg,
      fontSize:12.5,color:t.inputText,outline:"none",cursor:"pointer",
      fontFamily:"'DM Sans',sans-serif",transition:"border .15s",
    }}>
      {options.map(o=><option key={o}>{o}</option>)}
    </select>
  );
}

/* ═══════════════════════════════════════════════
   APP
═══════════════════════════════════════════════ */
export default function App() {
  const [mounted,setMounted]   = useState(false);
  const [dark, setDark]       = useState(false);   // light by default
  const [server,setServer]    = useState("All");
  const [riskF,setRiskF]      = useState("All");
  const [errType,setErrType]  = useState("All");
  const [volume,setVolume]    = useState(224000);
  const [sortCol,setSortCol]  = useState(null);
  const [sortDir,setSortDir]  = useState("asc");
  const [activeNav,setActiveNav] = useState("1. Global Overview");

  const t = dark ? DARK : LIGHT;

  useEffect(()=>{
    const lk = document.createElement("link");
    lk.rel="stylesheet";
    lk.href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;0,9..40,800&family=JetBrains+Mono:wght@400;600&display=swap";
    document.head.appendChild(lk);
    document.body.style.margin="0";
    document.body.style.padding="0";
    setTimeout(()=>setMounted(true),80);
  },[]);

  useEffect(()=>{ document.body.style.background=t.pageBg; },[dark]);

  const handleSort = col => {
    if (sortCol===col) setSortDir(d=>d==="asc"?"desc":"asc");
    else { setSortCol(col); setSortDir("asc"); }
  };
  const sorted = [...TOP_IPS].sort((a,b)=>{
    if (!sortCol) return 0;
    const [va,vb]=[a[sortCol],b[sortCol]];
    return sortDir==="asc"?(va>vb?1:-1):(va<vb?1:-1);
  });

  const NAV = ["Data Pipeline","1. Global Overview","2. IP Detail Analysis","3. Prediction & Simulation","4. Final Decision & XAI"];
  const colorMap = Object.fromEntries(SCATTER.map(d=>[d.type,d.color]));
  const scTypes  = [...new Set(SCATTER.map(d=>d.type))];

  return (
    <div style={{
      fontFamily:"'DM Sans',sans-serif",
      background:t.pageBg,
      minHeight:"100vh",
      color:t.text,
      opacity:mounted?1:0,
      transition:"opacity .35s ease, background .3s",
    }}>

      {/* ─── SIDEBAR ─── */}
      <aside style={{
        position:"fixed",top:0,left:0,width:256,height:"100vh",
        background:t.sidebar,
        borderRight:`1px solid ${t.sidebarBorder}`,
        display:"flex",flexDirection:"column",
        zIndex:100, overflowY:"auto",
        transition:"background .3s, border .3s",
      }}>

        {/* Logo */}
        <div style={{padding:"22px 20px 16px",borderBottom:`1px solid ${t.sidebarBorder}`}}>
          <div style={{display:"flex",alignItems:"center",gap:11}}>
            <div style={{width:36,height:36,borderRadius:10,background:"linear-gradient(135deg,#3b82f6,#8b5cf6)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,flexShrink:0}}>📡</div>
            <div>
              <div style={{fontSize:14,fontWeight:800,color:t.text,letterSpacing:"-0.3px"}}>Check My Hits</div>
              <div style={{fontSize:10.5,color:t.textMuted,marginTop:1}}>Global Overview</div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div style={{padding:"14px 12px 8px"}}>
          <div style={{fontSize:10,textTransform:"uppercase",letterSpacing:1.5,color:t.textMuted,fontWeight:700,marginBottom:8,paddingLeft:6}}>Pages</div>
          {NAV.map(item=>{
            const active = activeNav===item;
            return (
              <label key={item} onClick={()=>setActiveNav(item)} style={{
                display:"flex",alignItems:"center",gap:9,cursor:"pointer",
                padding:"8px 10px",marginBottom:1,borderRadius:9,
                background: active?t.navActiveBg:"transparent",
                transition:"background .15s",
              }}
                onMouseEnter={e=>!active&&(e.currentTarget.style.background=t.navHoverBg)}
                onMouseLeave={e=>!active&&(e.currentTarget.style.background="transparent")}
              >
                <input type="radio" name="nav" value={item} checked={active} onChange={()=>setActiveNav(item)}
                  style={{accentColor:"#3b82f6",width:13,height:13,flexShrink:0}}/>
                <span style={{fontSize:12.5,color:active?t.navActiveText:t.textSecondary,fontWeight:active?700:400,lineHeight:1.4}}>{item}</span>
              </label>
            );
          })}
        </div>

        <div style={{margin:"6px 12px",height:1,background:t.sidebarBorder}}/>

        {/* Filters */}
        <div style={{padding:"10px 16px",flex:1}}>
          <div style={{fontSize:10,textTransform:"uppercase",letterSpacing:1.5,color:t.textMuted,fontWeight:700,marginBottom:14}}>🔍 Filters</div>

          {[
            {label:"Server",     val:server,  set:setServer,  opts:["All","Server 1","Server 2"]},
            {label:"Risk Level", val:riskF,   set:setRiskF,   opts:["All","Safe","Risk","Dangerous"]},
            {label:"Error Type", val:errType, set:setErrType, opts:["All","SPF","DKIM","Connection closed","Netblock"]},
          ].map(f=>(
            <div key={f.label} style={{marginBottom:14}}>
              <div style={{fontSize:11,color:t.textMuted,marginBottom:6,fontWeight:600}}>{f.label}</div>
              <Select t={t} value={f.val} onChange={f.set} options={f.opts}/>
            </div>
          ))}

          <div>
            <div style={{fontSize:11,color:t.textMuted,marginBottom:6,fontWeight:600}}>Sent Volume Range</div>
            <div style={{display:"flex",justifyContent:"space-between",fontSize:11,color:"#ef4444",fontWeight:700,marginBottom:5}}>
              <span>241</span><span>{volume.toLocaleString()}</span>
            </div>
            <input type="range" min={241} max={224000} value={volume}
              onChange={e=>setVolume(Number(e.target.value))}
              style={{width:"100%",accentColor:"#ef4444",cursor:"pointer"}}/>
          </div>
        </div>

        {/* Badge */}
        <div style={{margin:"8px 12px",background: dark?"rgba(59,130,246,.1)":"#eff6ff",borderRadius:10,padding:"10px 13px",border:`1px solid ${dark?"rgba(59,130,246,.2)":"#bfdbfe"}`,fontSize:11,color: dark?"#60a5fa":"#2563eb",fontWeight:600,textAlign:"center",lineHeight:1.6}}>
          PFE Dashboard v2.0<br/>
          <span style={{fontWeight:400,fontSize:10.5,color:dark?"#3b82f6":"#60a5fa"}}>Google DeepMind Agentic Coding</span>
        </div>

        {/* Dark mode toggle */}
        <div style={{padding:"12px 14px 20px"}}>
          <button onClick={()=>setDark(d=>!d)} style={{
            width:"100%",padding:"9px 14px",borderRadius:10,cursor:"pointer",
            background:t.toggleBg,border:`1px solid ${t.sidebarBorder}`,
            color:t.text,fontSize:12.5,fontWeight:600,
            display:"flex",alignItems:"center",justifyContent:"center",gap:9,
            transition:"all .2s",
          }}
            onMouseEnter={e=>e.currentTarget.style.background=t.toggleHover}
            onMouseLeave={e=>e.currentTarget.style.background=t.toggleBg}
          >
            <span style={{fontSize:16}}>{dark?"☀️":"🌙"}</span>
            {dark?"Switch to Light Mode":"Switch to Dark Mode"}
          </button>
        </div>
      </aside>

      {/* ─── MAIN ─── */}
      <main style={{marginLeft:256,padding:"36px 32px 72px",minHeight:"100vh",transition:"background .3s"}}>

        {/* Page header */}
        <div style={{marginBottom:34}}>
          <div style={{fontSize:11,textTransform:"uppercase",letterSpacing:2,color:t.textMuted,fontWeight:600,marginBottom:6}}>
            Check My Hits · PFE Dashboard v2.0
          </div>
          <div style={{display:"flex",alignItems:"flex-end",justifyContent:"space-between",flexWrap:"wrap",gap:12}}>
            <div>
              <h1 style={{margin:0,fontSize:30,fontWeight:800,color:t.text,letterSpacing:"-1px",lineHeight:1.15}}>
                Global Overview
              </h1>
              <div style={{fontSize:13.5,color:t.textSecondary,marginTop:6}}>
                Infrastructure monitoring &amp; deliverability analysis ·{" "}
                <span style={{color:t.textMuted}}>Apr 8–9, 2026</span>
              </div>
            </div>
            <div style={{display:"flex",alignItems:"center",gap:7,background: dark?"rgba(16,185,129,.1)":"#ecfdf5",border:`1px solid ${dark?"rgba(16,185,129,.2)":"#6ee7b7"}`,borderRadius:20,padding:"6px 14px"}}>
              <div style={{width:7,height:7,borderRadius:"50%",background:"#10b981",boxShadow:"0 0 6px #10b981"}}/>
              <span style={{fontSize:12,color:"#10b981",fontWeight:600}}>Live Monitoring</span>
            </div>
          </div>
        </div>

        {/* ─ KPIs ─ */}
        <section style={{marginBottom:32}}>
          <SectionLabel t={t}>Key Performance Indicators</SectionLabel>
          {KPI_ROWS.map((row,ri)=>(
            <div key={ri} style={{
              display:"grid",
              gridTemplateColumns:`repeat(${row.length},1fr)`,
              gap:14,marginBottom:14
            }}>
              {row.map(k=><KpiCard key={k.label} {...k} t={t}/>)}
            </div>
          ))}
        </section>

        {/* ─ Health Summary ─ */}
        <section style={{marginBottom:32}}>
          <Card t={t} style={{padding:0,overflow:"hidden"}}>
            <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)"}}>
              {[
                {label:"Total Active IPs",       val:"117",             accent:"#3b82f6"},
                {label:"Most Problematic Error",  val:"Connection closed",accent:"#ef4444"},
                {label:"Safest Avg Volume",       val:"315,252",         accent:"#10b981"},
                {label:"Total Unstable IPs",      val:"30",              accent:"#f59e0b"},
                {label:"Dangerous Avg Volume",    val:"40,740",          accent:"#f97316"},
              ].map((it,i)=>(
                <div key={it.label} style={{
                  ...i===4?{border:"none"}:{},
                  padding:"20px 8px",display:"flex",flexDirection:"column",alignItems:"center",
                  borderRight:`1px solid ${t.cardBorder}`
                }}>
                  <div style={{fontSize:22,fontWeight:800,color:it.accent,lineHeight:1.1,letterSpacing:"-0.5px",textAlign:"center"}}>{it.val}</div>
                  <div style={{fontSize:10.5,color:t.textMuted,marginTop:8,textTransform:"uppercase",letterSpacing:.5,fontWeight:600,textAlign:"center",lineHeight:1.4}}>{it.label}</div>
                </div>
              ))}
            </div>
          </Card>
        </section>

        {/* ─ Pie + Bar ─ */}
        <section style={{marginBottom:32}}>
          <SectionLabel t={t}>Visual Analytics</SectionLabel>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:18}}>

            <ChartCard t={t} title="Global Risk Distribution"
              caption="Distribution of event-based risk states across all analyzed periods.">
              <ResponsiveContainer width="100%" height={265}>
                <PieChart>
                  <Pie data={RISK_DIST} dataKey="value" innerRadius={62} outerRadius={100}
                    labelLine={false} label={PieOuterLabel} paddingAngle={3}>
                    {RISK_DIST.map((d,i)=><Cell key={i} fill={d.color}/>)}
                  </Pie>
                  <Tooltip formatter={v=>`${v}%`} content={<DarkTip/>}/>
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard t={t} title="Most Frequent Errors"
              caption="The most common errors encountered by the infrastructure.">
              <ResponsiveContainer width="100%" height={265}>
                <BarChart layout="vertical" data={ERROR_FREQ} margin={{left:6,right:24,top:4,bottom:4}}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={t.gridLine}/>
                  <XAxis type="number" tick={{fontSize:10.5,fill:t.axisText}}/>
                  <YAxis type="category" dataKey="name" width={150} tick={{fontSize:11.5,fill:t.textSecondary}}/>
                  <Tooltip content={<DarkTip/>}/>
                  <Bar dataKey="count" radius={[0,6,6,0]} label={{position:"right",fontSize:11,fill:t.textMuted}}>
                    {ERROR_FREQ.map((d,i)=><Cell key={i} fill={d.fill}/>)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </section>

        {/* ─ Area + Heatmap ─ */}
        <section style={{marginBottom:32}}>
          <SectionLabel t={t}>Time Series Analysis</SectionLabel>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:18}}>

            <ChartCard t={t} title="Global Risk Evolution Over Time"
              hint="💡 Risk evolution graphs help identify periods where infrastructure stability decreases.">
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={areaData} margin={{top:8,right:8,left:0,bottom:0}}>
                  <defs>
                    {[["aD","#ef4444"],["aR","#f59e0b"],["aS","#10b981"]].map(([id,c])=>(
                      <linearGradient key={id} id={id} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={c} stopOpacity={.35}/>
                        <stop offset="95%" stopColor={c} stopOpacity={.02}/>
                      </linearGradient>
                    ))}
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={t.gridLine}/>
                  <XAxis dataKey="time" tick={{fontSize:9,fill:t.axisText}} interval={5}/>
                  <YAxis domain={[0,1700]} tick={{fontSize:9,fill:t.axisText}} width={36}/>
                  <Tooltip content={<DarkTip/>}/>
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{fontSize:12,color:t.textSecondary}}/>
                  <Area type="monotone" dataKey="Dangerous" stackId="1" stroke="#ef4444" strokeWidth={1.5} fill="url(#aD)"/>
                  <Area type="monotone" dataKey="Risk"      stackId="1" stroke="#f59e0b" strokeWidth={1.5} fill="url(#aR)"/>
                  <Area type="monotone" dataKey="Safe"      stackId="1" stroke="#10b981" strokeWidth={1.5} fill="url(#aS)"/>
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard t={t} title="Heatmap of Error Activity"
              hint="💡 Heatmaps help identify dangerous operational hours with high error concentration.">
              <Heatmap t={t}/>
            </ChartCard>
          </div>
        </section>

        {/* ─ Scatter + Line ─ */}
        <section style={{marginBottom:32}}>
          <SectionLabel t={t}>Volume & Error Correlation</SectionLabel>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:18}}>

            <ChartCard t={t} title="Error Frequency vs Sent Volume">
              <ResponsiveContainer width="100%" height={275}>
                <ScatterChart margin={{top:10,right:10,bottom:24,left:10}}>
                  <CartesianGrid strokeDasharray="3 3" stroke={t.gridLine}/>
                  <XAxis type="number" dataKey="x" name="Sent Volume" domain={[0,100000]}
                    tickFormatter={v=>`${v/1000}k`} tick={{fontSize:10.5,fill:t.axisText}}
                    label={{value:"Sent Volume (emails)",position:"insideBottom",offset:-10,fontSize:11,fill:t.textMuted}}/>
                  <YAxis type="number" dataKey="y" name="Errors" domain={[0,35]}
                    tick={{fontSize:10.5,fill:t.axisText}}
                    label={{value:"# Errors",angle:-90,position:"insideLeft",offset:10,fontSize:11,fill:t.textMuted,dy:30}}/>
                  <ZAxis type="number" dataKey="z" range={[60,700]}/>
                  <Tooltip content={({payload})=>{
                    if (!payload?.length) return null;
                    const d=payload[0].payload;
                    return (
                      <div style={{background:"#111827",borderRadius:10,padding:"9px 13px",fontSize:12,color:"#f9fafb",boxShadow:"0 8px 24px rgba(0,0,0,.25)",border:"1px solid rgba(255,255,255,.08)"}}>
                        <div style={{fontWeight:700,color:"#93c5fd",marginBottom:5}}>{d.type}</div>
                        <div>Volume: <strong>{d.x.toLocaleString()}</strong></div>
                        <div>Errors: <strong>{d.y}</strong></div>
                      </div>
                    );
                  }}/>
                  <Scatter data={SCATTER} shape={({cx,cy,payload})=>(
                    <circle cx={cx} cy={cy} r={Math.sqrt(payload.z)/2.3} fill={payload.color} opacity={.72} stroke="#fff" strokeWidth={.8}/>
                  )}/>
                </ScatterChart>
              </ResponsiveContainer>
              <div style={{display:"flex",flexWrap:"wrap",gap:"5px 14px"}}>
                {scTypes.map(tp=>(
                  <div key={tp} style={{display:"flex",alignItems:"center",gap:6,fontSize:11.5,color:t.textSecondary}}>
                    <div style={{width:8,height:8,borderRadius:"50%",background:colorMap[tp]}}/>{tp}
                  </div>
                ))}
              </div>
            </ChartCard>

            <ChartCard t={t} title="Global Daily Volume Evolution">
              <ResponsiveContainer width="100%" height={275}>
                <LineChart data={volData} margin={{top:10,right:10,bottom:24,left:20}}>
                  <CartesianGrid strokeDasharray="3 3" stroke={t.gridLine}/>
                  <XAxis dataKey="time" tick={{fontSize:9,fill:t.axisText}} interval={5}/>
                  <YAxis tickFormatter={fmtM} tick={{fontSize:10,fill:t.axisText}} width={40}/>
                  <Tooltip content={<DarkTip formatter={fmtM}/>}/>
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{fontSize:12,color:t.textSecondary}}/>
                  <Line type="monotone" dataKey="Total Sent"        stroke="#3b82f6" strokeWidth={2} dot={false}/>
                  <Line type="monotone" dataKey="Total Successful"   stroke="#10b981" strokeWidth={2} dot={false} strokeDasharray="5 3"/>
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </section>

        {/* ─ Box Plot + Sankey ─ */}
        <section style={{marginBottom:32}}>
          <SectionLabel t={t}>Distribution & Transitions</SectionLabel>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:18}}>

            <ChartCard t={t} title="Volume Distribution (Box Plot)">
              <BoxPlotSVG t={t}/>
              <div style={{display:"flex",gap:18,marginTop:10}}>
                {[["#3b82f6","Sent Volume"],["#10b981","Successful Sent"]].map(([c,l])=>(
                  <div key={l} style={{display:"flex",alignItems:"center",gap:7,fontSize:12,color:t.textSecondary}}>
                    <div style={{width:11,height:11,borderRadius:3,background:c,opacity:.8}}/>{l}
                  </div>
                ))}
              </div>
            </ChartCard>

            <ChartCard t={t} title="Risk Transition Analysis"
              caption="Visualizes how IPs transition between risk states over time.">
              <SankeySVG t={t}/>
            </ChartCard>
          </div>
        </section>

        {/* ─ Table ─ */}
        <section>
          <SectionLabel t={t}>Top Dangerous IPs &amp; Stability Analysis 🔗</SectionLabel>
          <Card t={t} style={{padding:0,overflow:"hidden"}}>
            <div style={{overflowX:"auto"}}>
              <table style={{width:"100%",borderCollapse:"collapse",fontSize:13}}>
                <thead>
                  <tr style={{background:t.tableHead,borderBottom:`1px solid ${t.tableBorder}`}}>
                    {[
                      {k:"idx",     lb:"#"},
                      {k:"ip",      lb:"IP Address"},
                      {k:"risk",    lb:"Risk"},
                      {k:"error",   lb:"Latest Error"},
                      {k:"latVol",  lb:"Latest Vol"},
                      {k:"maxVol",  lb:"Max Vol"},
                      {k:"ratio",   lb:"Ratio"},
                      {k:"growth",  lb:"Growth"},
                      {k:"errFreq", lb:"Error Freq"},
                      {k:"blocked", lb:"Blocked"},
                      {k:"score",   lb:"Score"},
                      {k:"cat",     lb:"Category"},
                    ].map(c=>(
                      <th key={c.k} onClick={()=>handleSort(c.k)} style={{
                        padding:"12px 16px",textAlign:"left",
                        fontSize:11,textTransform:"uppercase",letterSpacing:.7,
                        color:t.textMuted,fontWeight:700,cursor:"pointer",
                        whiteSpace:"nowrap",userSelect:"none",
                      }}>
                        {c.lb}{sortCol===c.k?(sortDir==="asc"?" ↑":" ↓"):""}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sorted.map((row,i)=>(
                    <tr key={row.idx} style={{transition:"background .12s",cursor:"default"}}
                      onMouseEnter={e=>e.currentTarget.style.background=t.tableHover}
                      onMouseLeave={e=>e.currentTarget.style.background=i%2===0?t.card:t.tableAlt}
                    >
                      <td style={{padding:"11px 16px",color:t.textMuted,fontSize:12}}>{row.idx}</td>
                      <td style={{padding:"11px 16px",fontFamily:"'JetBrains Mono',monospace",fontWeight:600,color:"#3b82f6",fontSize:12}}>{row.ip}</td>
                      <td style={{padding:"11px 16px"}}>
                        <span style={{background:t.tag.danger.bg,color:t.tag.danger.text,border:`1px solid ${t.tag.danger.border}`,borderRadius:6,padding:"3px 9px",fontSize:11,fontWeight:700}}>
                          {row.risk}
                        </span>
                      </td>
                      <td style={{padding:"11px 16px",color:t.textSecondary,fontSize:12.5}}>{row.error}</td>
                      <td style={{padding:"11px 16px",fontFamily:"'JetBrains Mono',monospace",fontSize:12,color:t.text}}>{row.latVol.toLocaleString()}</td>
                      <td style={{padding:"11px 16px",fontFamily:"'JetBrains Mono',monospace",fontSize:12,color:t.text}}>{row.maxVol.toLocaleString()}</td>
                      <td style={{padding:"11px 16px",color:t.textSecondary,fontSize:12}}>{row.ratio.toFixed(4)}</td>
                      <td style={{padding:"11px 16px",color:t.textSecondary,fontSize:12}}>{row.growth.toFixed(4)}</td>
                      <td style={{padding:"11px 16px",color:t.textSecondary,fontSize:12}}>{row.errFreq.toFixed(4)}</td>
                      <td style={{padding:"11px 16px",color:t.text,fontWeight:700,textAlign:"center"}}>{row.blocked}</td>
                      <td style={{padding:"11px 16px",color:"#7c3aed",fontWeight:700,fontFamily:"'JetBrains Mono',monospace"}}>{row.score}</td>
                      <td style={{padding:"11px 16px"}}>
                        <span style={{background:t.tag.unstable.bg,color:t.tag.unstable.text,border:`1px solid ${t.tag.unstable.border}`,borderRadius:6,padding:"3px 9px",fontSize:11,fontWeight:700}}>
                          {row.cat}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </section>

      </main>

      <style>{`
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{width:5px;height:5px}
        ::-webkit-scrollbar-track{background:transparent}
        ::-webkit-scrollbar-thumb{background:rgba(99,102,241,.25);border-radius:4px}
        ::-webkit-scrollbar-thumb:hover{background:rgba(99,102,241,.45)}
        select option{background:#1f2937;color:#f9fafb}
      `}</style>
    </div>
  );
}
