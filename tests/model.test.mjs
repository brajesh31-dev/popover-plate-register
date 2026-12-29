import {test} from "node:test";
import assert from "node:assert/strict";
import {plates,initial,modes,valid,begin,choose,finish,receipt} from "../site/model.mjs";
const ids=["ink-bar","amber-bar","jade-ring","violet-ring","clay-cross","slate-cross"];
test("all applied/preview/mode/outcome cases against independent finite table",()=>{
  let transitions=0,changed=0;
  for(const current of ids)for(const preview of ids)for(const mode of ["auto","manual"]){
    const s=begin(current,mode),draft=choose(s,preview);
    assert.deepEqual(s,{mode,preview:current});
    assert.deepEqual(draft,{mode,preview});assert.notEqual(draft,s);
    for(const action of ["commit","dismiss"]){
      const expected=action==="commit"?preview:current;
      const result=finish(current,draft,action);
      assert.deepEqual(result,{next:expected,changed:expected!==current});
      if(result.changed)changed++;transitions++;
    }
  }
  assert.equal(transitions,144);assert.equal(changed,60);
});
test("independent simultaneous previews resolve against latest applied plate",()=>{
  let n=0;
  for(const current of ids)for(const auto of ids)for(const manual of ids){
    const a=choose(begin(current,"auto"),auto),m=choose(begin(current,"manual"),manual);
    const first=finish(current,a,"commit"),second=finish(first.next,m,"commit");
    assert.equal(first.next,auto);assert.equal(second.next,manual);
    assert.equal(second.changed,auto!==manual);assert.equal(finish(first.next,m,"dismiss").next,auto);
    assert.equal(a.preview,auto);assert.equal(m.preview,manual);n++;
  }
  assert.equal(n,216);
});
test("finite domain and malformed inputs",()=>{
  assert.deepEqual(plates.map(p=>p.id),ids);assert.deepEqual(modes,["auto","manual"]);
  assert.equal(initial,"ink-bar");assert.equal(receipt(initial),"Ink bar");
  for(const bad of [null,0,"unknown",{},[]]){
    assert.equal(valid(bad),false);assert.throws(()=>begin(bad,"auto"),RangeError);
  }
  assert.throws(()=>begin(initial,"other"),RangeError);
  assert.throws(()=>choose(null,initial),RangeError);
  assert.throws(()=>finish(initial,begin(initial,"auto"),"other"),RangeError);
});
