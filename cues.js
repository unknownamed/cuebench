export function stamp(ms) {
  const pad=(num,n)=>String(num).padStart(n,"0");
  return pad(Math.floor(ms/3600000),2)+":"+pad(Math.floor(ms/60000)%60,2)+":"+pad(Math.floor(ms/1000)%60,2)+"."+pad(ms%1000,3);
}
function millis(s) {
  const m=s.match(/^(?:(\d{2,}):)?(\d{2}):(\d{2})[.,](\d{3})$/);
  if(!m||+m[2]>=60||+m[3]>=60) throw Error("Invalid timestamp: "+s);
  return (((Number(m[1]||0)*60+Number(m[2]))*60+Number(m[3]))*1000)+Number(m[4]);
}
export function read(text) {
  const blocks=text.replace(/^\uFEFF/,"").replace(/\r\n?/g,"\n").trim().split(/\n[ \t]*\n+/);
  if(!/^WEBVTT(?:[ \t].*)?(?:\n|$)/.test(blocks[0]||""))throw Error("Start the file with WEBVTT on its own line.");
  const [header,...raw]=blocks;
  const parts=raw.map((block,i)=>{
    if(/^(NOTE(?:[ \t\n]|$)|STYLE(?:\n|$)|REGION(?:\n|$))/.test(block))return {block};
    const lines=block.split("\n");
    const j=lines[0].includes("-->")?0:1;
    const timing=(lines[j]||"").match(/^(\S+)\s+-->\s+(\S+)(.*)$/);
    if(!timing||!lines.slice(j+1).join("").trim())throw Error("Invalid or empty cue in block "+(i+1)+".");
    const start=millis(timing[1]),end=millis(timing[2]);
    if(end<=start)throw Error("Cue ends before it starts in block "+(i+1)+".");
    return {id:j?lines[0]:null,start,end,originalEnd:end,settings:timing[3],text:lines.slice(j+1).join("\n")};
  });
  const cues=parts.filter(p=>p.start!==undefined);
  if(!cues.length)throw Error("The file has no timed captions.");
  return {header,parts,cues};
}
export function measures(cue,cues,target) {
  const visible=cue.text.replace(/<[^>]+>/g,"").replace(/&(amp|lt|gt|nbsp|lrm|rlm);/g,"_").replace(/\s+/g," ").trim();
  const count=Array.from(visible).length, duration=(cue.end-cue.start)/1000;
  const overlap=cues.some(other=>other!==cue&&other.start<cue.end&&other.end>cue.start);
  const next=cues.filter(c=>c!==cue&&c.start>=cue.end).sort((a,b)=>a.start-b.start)[0];
  const desired=cue.start+Math.ceil(count/target*1000);
  const possible=next?Math.min(desired,next.start-80):cue.end;
  const proposed=overlap?cue.end:Math.max(cue.end,possible);
  return {count,cps:count/duration,overlap,rapid:count/duration>target,proposed,next};
}
export function write(doc){
  return [doc.header,...doc.parts.map(p=>p.block??[(p.id??""),stamp(p.start)+" --> "+stamp(p.end)+p.settings,p.text].filter(Boolean).join("\n"))].join("\n\n")+"\n";
}
