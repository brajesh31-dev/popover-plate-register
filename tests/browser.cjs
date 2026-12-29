const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site"),prefix="/popover-plate-register/";
const known=new Set(fs.readdirSync(root,{recursive:true})
  .filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok)file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});

async function run(browser,url,width,motion){
  const c=await browser.newContext({viewport:{width,height:900},
    hasTouch:width<=390,reducedMotion:motion});
  const p=await c.newPage(),errors=[],requests=[];
  p.on("pageerror",e=>errors.push(e.message));p.on("request",r=>requests.push(r));
  assert.equal((await p.goto(url)).status(),200);
  await p.getByRole("link",{name:"Enter the popover register ↗"}).click();
  const read=id=>p.locator("#"+id).textContent(),l=id=>p.locator("#"+id);
  const click=async id=>{
    if(width<=390)await l(id).tap();else await l(id).click();
  };
  const open=mode=>l(mode+"-panel").evaluate(el=>el.matches(":popover-open"));
  const ready=async (mode,val)=>p.waitForFunction(([mode,val])=>
    document.getElementById(mode+"-state").textContent.toLowerCase()===mode+" "+val,[mode,val]);
  const focus=id=>l(id).evaluate(el=>el===document.activeElement);
  const mark=id=>l(id).locator("[data-plate]").evaluate(el=>
    [el.tagName,el.getAttribute("data-plate"),el.getAttribute("fill"),el.getAttribute("stroke")]);
  await p.waitForFunction(()=>document.querySelector("#proof [data-plate]"));
  assert.deepEqual(await mark("proof"),["rect","ink-bar","#263f50",null]);
  assert.equal(await read("applied-receipt"),"Ink bar");
  assert.deepEqual(await l("open-auto").evaluate(el=>
    [el.getAttribute("popovertarget"),el.getAttribute("popovertargetaction")]),["auto-panel","show"]);
  assert.equal(await l("auto-panel").getAttribute("popover"),"auto");
  assert.equal(await l("manual-panel").getAttribute("popover"),"manual");
  await l("open-auto").focus();await p.keyboard.press("Enter");await ready("auto","open");
  assert.ok(await open("auto"));assert.ok(await l("auto-choice").isVisible());
  assert.equal(await read("auto-events"),"Auto beforetoggle 1 / toggle 1");
  assert.ok(await l("auto-panel").evaluate(el=>{
    const r=el.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.height<=innerHeight;
  }));
  await l("auto-choice").selectOption("jade-ring");
  assert.deepEqual(await mark("auto-preview"),["circle","jade-ring","none","#45796e"]);
  assert.deepEqual(await mark("proof"),["rect","ink-bar","#263f50",null]);
  assert.ok(await l("reset").isDisabled());
  await l("outside").scrollIntoViewIfNeeded();await click("outside");await ready("auto","closed");
  assert.equal(await open("auto"),false);assert.equal(await read("probe-count"),"1");
  assert.equal(await read("history"),"0");assert.equal(await read("auto-events"),"Auto beforetoggle 2 / toggle 2");
  await click("open-auto");await ready("auto","open");await l("auto-choice").selectOption("amber-bar");
  await p.keyboard.press("Escape");await ready("auto","closed");
  assert.equal(await read("history"),"0");
  await click("open-auto");await ready("auto","open");
  assert.equal(await l("auto-choice").inputValue(),"ink-bar");
  await l("auto-choice").selectOption("violet-ring");await click("auto-commit");await ready("auto","closed");
  assert.equal(await read("history"),"1");assert.ok(await focus("open-auto"));
  assert.equal(await read("auto-events"),"Auto beforetoggle 6 / toggle 6");
  assert.deepEqual(await mark("proof"),["circle","violet-ring","none","#725b89"]);
  assert.deepEqual(await l("proof").locator("[data-plate]").evaluate(el=>
    ["cx","cy","r","stroke-width"].map(k=>el.getAttribute(k))),["140","70","38","12"]);
  await click("open-manual");await ready("manual","open");assert.ok(await open("manual"));
  await l("manual-choice").selectOption("clay-cross");assert.deepEqual(await mark("manual-preview"),
    ["path","clay-cross",null,"#b45e47"]);
  await l("outside").scrollIntoViewIfNeeded();await click("outside");
  assert.equal(await read("probe-count"),"2");assert.ok(await open("manual"));
  await p.keyboard.press("Escape");assert.ok(await open("manual"));
  await click("manual-close");await ready("manual","closed");assert.ok(await focus("open-manual"));
  assert.equal(await read("history"),"1");assert.equal(await read("manual-events"),"Manual beforetoggle 2 / toggle 2");
  assert.deepEqual(await mark("proof"),["circle","violet-ring","none","#725b89"]);
  await click("open-manual");await ready("manual","open");
  await l("manual-choice").selectOption("slate-cross");await click("manual-commit");await ready("manual","closed");
  assert.deepEqual(await mark("proof"),["path","slate-cross",null,"#68777a"]);
  assert.equal(await l("proof").locator("[data-plate]").getAttribute("d"),"M96 70h88M140 26v88");
  assert.equal(await read("manual-events"),"Manual beforetoggle 4 / toggle 4");
  assert.equal(await read("history"),"2");
  await click("undo");assert.deepEqual(await mark("proof"),["circle","violet-ring","none","#725b89"]);
  await click("reset");assert.equal(await read("history"),"0");assert.equal(await read("probe-count"),"0");
  assert.deepEqual(await mark("proof"),["rect","ink-bar","#263f50",null]);
  const layout=await p.evaluate(()=>({viewport:innerWidth,width:document.documentElement.scrollWidth}));
  assert.ok(layout.width<=layout.viewport,JSON.stringify({width,motion,layout}));
  for(const route of ["","work.html","notes.html"]){
    assert.equal((await p.goto(url+route)).status(),200);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  assert.equal((await p.goto(url+"absent")).status(),404);
  assert.deepEqual(errors,[]);
  assert.ok(requests.every(r=>r.method()==="GET"&&r.url().startsWith(url)));
  await c.close();
}
(async()=>{
  assert.ok(process.env.CHROMIUM_PATH);
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    headless:true,args:["--no-sandbox"]});
  try{
    for(const width of [1280,768,390,320]){
      for(const motion of ["reduce","no-preference"]){
        await run(browser,"http://127.0.0.1:"+server.address().port+prefix,width,motion);
      }
    }
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
