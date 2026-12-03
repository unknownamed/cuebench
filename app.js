import {read,measures,write,stamp} from "./cues.js";
const el=id=>document.getElementById(id);
const example=`WEBVTT

NOTE Original fictional transcript written for this demonstration.

opening
00:00:00.000 --> 00:00:02.100
The last bus pulled up beside the market.

00:00:04.400 --> 00:00:05.800
A passenger unfolded a map of the old night route.

00:00:08.900 --> 00:00:12.000
The paper was soft at the creases.

00:00:11.800 --> 00:00:14.500
One stop had been crossed out.

00:00:16.000 --> 00:00:20.200
They found it by the light from the bakery.
`;
let doc=null, initial="", revision=0;
function feedback(message){el("feedback").textContent=message}
function node(tag,text,klass){const e=document.createElement(tag);e.textContent=text;e.className=klass||"";return e}
function render(message){
  const list=el("list"),stats=el("stats");list.replaceChildren();stats.replaceChildren();
  el("export").disabled=!doc;el("reset").disabled=!doc||!doc.cues.some(c=>c.originalEnd!==c.end);
  if(!doc){feedback(message||"Load captions to review.");return}
  const target=Number(el("target").value), ms=doc.cues.map(c=>measures(c,doc.cues,target));
  for(const n of [doc.cues.length+" cues",ms.filter(m=>m.rapid).length+" over target",ms.filter(m=>m.overlap).length+" overlapping"])stats.append(node("span",n));
  doc.cues.forEach((c,i)=>{
    const m=ms[i], row=node("section","","cue"), body=node("div",""), flags=node("div","");
    row.tabIndex=-1;row.setAttribute("aria-label","Caption "+(i+1));
    row.append(node("time",stamp(c.start).slice(3,8)));body.append(node("p",c.text,"words"));
    if(m.rapid)flags.append(node("span","Over target","flag"));
    if(m.overlap)flags.append(node("span","Overlaps","flag"));
    if(c.end!==c.originalEnd)flags.append(node("span","Edited","flag"));
    body.append(flags,node("p",stamp(c.start)+" → "+stamp(c.end)+"  ·  "+m.cps.toFixed(1)+" chars/s","info"));row.append(body);
    if(m.proposed>c.end){const b=node("button","Extend "+((m.proposed-c.end)/1000).toFixed(2)+"s","mini");b.setAttribute("aria-label","Extend caption "+(i+1)+" by "+((m.proposed-c.end)/1000).toFixed(2)+" seconds");b.onclick=()=>{c.end=m.proposed;render("Cue "+(i+1)+" extended. Check it against the spoken audio.");el("list").children[i].focus()};row.append(b)}
    else if(m.rapid||m.overlap){row.append(node("small",m.overlap?"Check by ear":"Review text","info"))}
    list.append(row);
  });feedback(message||"");
}
function analyse(){
  try{initial=el("source").value;doc=read(initial);render("Source reviewed. Suggested edits leave at least 80 ms before the next cue.")}
  catch(e){doc=null;render(e.message)}
}
el("source").oninput=()=>{revision++;doc=null;render("Source changed. Review it to update the timing report.")};
el("analyse").onclick=analyse;
el("sample").onclick=()=>{revision++;el("source").value=example;analyse()};
el("target").onchange=()=>render("Reading-speed target updated.");
el("reset").onclick=()=>{doc=read(initial);render("Timing changes reverted.")};
el("file").onchange=async event=>{
  const file=event.target.files[0];
  event.target.value="";
  if(!file)return;
  const request=++revision;
  try{
    const text=await file.text();
    if(request!==revision)return;
    const parsed=read(text);
    initial=text;doc=parsed;el("source").value=text;
    render("Reviewed "+file.name+". Suggested extensions leave an 80 ms gap.");
  }catch(error){
    if(request===revision)feedback("Could not open "+file.name+". "+error.message+(doc?" Your current review and timing edits are still available.":""));
  }
};
el("export").onclick=()=>{
  const a=document.createElement("a"), u=URL.createObjectURL(new Blob([write(doc)],{type:"text/vtt;charset=utf-8"}));
  a.href=u;a.download="reviewed.vtt";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);feedback("Exported reviewed.vtt. Unedited cue settings and notes were retained.");
};
el("source").value=example;analyse();
