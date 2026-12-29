import {plates,initial,modes,begin,choose,finish,receipt} from "./model.mjs";
const $=id=>document.getElementById(id);
let applied=initial,history=[],probe=0;
const sessions={auto:null,manual:null},events={auto:[0,0],manual:[0,0]};
const restore={auto:false,manual:false};
const svg=(tag,attrs)=>{
  const node=document.createElementNS("http://www.w3.org/2000/svg",tag);
  for(const [k,v] of Object.entries(attrs))node.setAttribute(k,String(v));
  return node;
};
function paint(id,value){
  const g=$(id),p=plates.find(x=>x.id===value);
  g.replaceChildren(svg("rect",{width:280,height:140,fill:"#f5ecdc"}),
    svg("rect",{x:10,y:10,width:260,height:120,fill:"none",stroke:"#263f50"}));
  const common={"data-plate":value,"data-shape":p.shape};
  if(p.shape==="bar")g.append(svg("rect",{...common,x:75,y:49,width:130,height:42,fill:p.color}));
  else if(p.shape==="ring")g.append(svg("circle",{...common,cx:140,cy:70,r:38,fill:"none",
    stroke:p.color,"stroke-width":12}));
  else g.append(svg("path",{...common,d:"M96 70h88M140 26v88",stroke:p.color,"stroke-width":12}));
}
const opened=mode=>$(mode+"-panel").matches(":popover-open");
function reflect(){
  $("undo").disabled=modes.some(opened)||!history.length;
  $("reset").disabled=modes.some(opened);
  for(const mode of modes){
    const name=mode==="auto"?"Auto":"Manual";
    $(mode+"-state").textContent=name+(opened(mode)?" open":" closed");
    $(mode+"-events").textContent=name+" beforetoggle "+events[mode][0]+" / toggle "+events[mode][1];
  }
}
function render(){
  paint("proof",applied);$("applied-receipt").textContent=receipt(applied);
  $("history").textContent=String(history.length);$("probe-count").textContent=String(probe);reflect();
}
function draft(mode){
  const value=sessions[mode].preview;
  $(mode+"-choice").value=value;paint(mode+"-preview",value);
  $(mode+"-draft").textContent="Preview: "+receipt(value);
}
for(const mode of modes){
  const panel=$(mode+"-panel");
  panel.addEventListener("beforetoggle",e=>{
    events[mode][0]++;
    if(e.newState==="open"){
      sessions[mode]=begin(applied,mode);restore[mode]=false;draft(mode);
    }else{
      sessions[mode]=null;
    }
  });
  panel.addEventListener("toggle",()=>{
    events[mode][1]++;reflect();
    if(!opened(mode)){
      if(restore[mode])$("open-"+mode).focus();
      restore[mode]=false;
    }
  });
  $(mode+"-choice").addEventListener("input",e=>{
    if(!sessions[mode])return;
    sessions[mode]=choose(sessions[mode],e.target.value);draft(mode);
  });
  $(mode+"-close").addEventListener("click",()=>{
    restore[mode]=true;$("status").textContent="Preview discarded.";
  });
  $(mode+"-commit").addEventListener("click",()=>{
    if(!sessions[mode])return;
    const result=finish(applied,sessions[mode],"commit");
    if(result.changed){history.push(applied);applied=result.next;render();}
    restore[mode]=true;
    $("status").textContent=result.changed?"Plate committed.":"No applied change.";
  });
}
$("outside").addEventListener("click",()=>{probe++;$("probe-count").textContent=String(probe);});
$("undo").addEventListener("click",()=>{
  if(modes.some(opened)||!history.length)return;
  applied=history.pop();render();$("status").textContent="Previous plate restored.";
});
$("reset").addEventListener("click",()=>{
  if(modes.some(opened))return;
  applied=initial;history=[];probe=0;render();$("status").textContent="Initial plate restored.";
});
render();
