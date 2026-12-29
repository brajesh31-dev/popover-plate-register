const rows=[
  ["ink-bar","Ink bar","bar","#263f50"],["amber-bar","Amber bar","bar","#bc853b"],
  ["jade-ring","Jade ring","ring","#45796e"],["violet-ring","Violet ring","ring","#725b89"],
  ["clay-cross","Clay cross","cross","#b45e47"],["slate-cross","Slate cross","cross","#68777a"]
];
export const plates=Object.freeze(rows.map(([id,name,shape,color])=>Object.freeze({id,name,shape,color})));
export const initial="ink-bar";
export const modes=Object.freeze(["auto","manual"]);
export const valid=id=>plates.some(p=>p.id===id);
function requireId(id){if(!valid(id))throw new RangeError("Unknown plate");}
function requireSession(s){
  if(!s||!modes.includes(s.mode)||!valid(s.preview))throw new RangeError("Invalid preview");
}
export function begin(applied,mode){
  requireId(applied);if(!modes.includes(mode))throw new RangeError("Unknown popover mode");
  return {mode,preview:applied};
}
export function choose(session,id){
  requireSession(session);requireId(id);return {mode:session.mode,preview:id};
}
export function finish(applied,session,action){
  requireId(applied);requireSession(session);
  if(!["commit","dismiss"].includes(action))throw new RangeError("Unknown preview outcome");
  const next=action==="commit"?session.preview:applied;
  return {next,changed:next!==applied};
}
export function receipt(id){
  requireId(id);return plates.find(p=>p.id===id).name;
}
