// Practice keeps its answers in memory and never writes to the timed exam record.
(() => {
  const node = (tag, text, className) => {
    const item = document.createElement(tag);
    if (text != null) item.textContent = text;
    if (className) item.className = className;
    return item;
  };
  const button = (text, action, css) => {
    const b = node("button", text, css);
    b.onclick = action;
    return b;
  };
  const typeNames = {single:"单选题", multiple:"多选题", blank:"填空题"};
  function adapt(q) {
    const kind = q.kind || typeNames[q.type];
    const answers = q.key ?? (q.type === "single" ? [q.answer] : q.answer);
    const blanks = q.blanks ?? (q.type === "blank" ? [q.answer] : null);
    return {kind, prompt:q.prompt, options:q.options, answers, blanks,
      note:q.note ?? q.explanation ?? "", rubric:q.rubric};
  }
  const dialog = node("dialog", null, "drill");
  dialog.setAttribute("aria-label", "刷题练习");
  const close = button("返回模考", () => dialog.close());
  const heading = node("div", null, "row");
  heading.append(node("h3", "刷题练习"), close);
  const filter = node("select"), label = node("label", "题型　");
  label.append(filter);
  const progress = node("span", "", "secondary");
  const tools = node("div", null, "row drill-tools");
  tools.append(label, progress);
  const body = node("section");
  dialog.append(heading, tools, body);
  document.body.append(dialog);
  let source, questions=[], filtered=[], cursor=0, records=new Map();
  function openPractice() {
    const input = typeof paper !== "undefined" ? paper.questions : s.paper.questions;
    if (input !== source) {
      source=input;
      questions=input.map(adapt);
      records=new Map();
      filter.replaceChildren();
      for (const kind of ["全部题型", ...new Set(questions.map(q=>q.kind))]) {
        const count=kind==="全部题型"?questions.length:questions.filter(q=>q.kind===kind).length;
        const option=node("option", kind+"（"+count+"）");option.value=kind;filter.append(option);
      }
      chooseType();
    }
    renderDrill();
    if (!dialog.open) dialog.showModal();
  }
  function chooseType() {
    filtered=questions.filter(q=>filter.value==="全部题型" || q.kind===filter.value);
    cursor=0;
    renderDrill();
  }
  filter.onchange=chooseType;
  function renderDrill() {
    const q=filtered[cursor];
    if(!q)return;
    const state=records.get(q) || {picks:new Set(), fields:[], revealed:false};
    records.set(q,state);
    progress.textContent="第 "+(cursor+1)+" / "+filtered.length+" 题";
    body.replaceChildren(node("span",q.kind,"tag"),node("h2",q.prompt));
    const inputs=node("div",null,"choices");
    body.append(inputs);
    const reveal=()=>{state.revealed=true;renderDrill();body.querySelector(".review")?.scrollIntoView({block:"nearest"})};
    const confirm=button("确认答案",reveal,"primary");
    function ready(){confirm.disabled=q.options?!state.picks.size:!state.fields.some(v=>v?.trim())}
    const multiple=q.kind.includes("多选");
    if(q.options){
      q.options.forEach((text,i)=>{
        const selected=state.picks.has(i);
        const correct=state.revealed&&q.answers.includes(i);
        const b=button("",()=>{
          if(state.revealed)return;
          if(multiple){selected?state.picks.delete(i):state.picks.add(i);renderDrill();inputsFocus(i)}
          else{state.picks=new Set([i]);reveal()}
        },"choice"+(correct?" correct":selected?state.revealed?" wrong":" chosen":""));
        b.setAttribute("aria-pressed",String(selected));b.setAttribute("aria-disabled",String(state.revealed));
        b.append(node("span",String.fromCharCode(65+i),"key"),node("span",text));
        inputs.append(b);
      });
    }else{
      const count=q.blanks?.length??1;
      for(let i=0;i<count;i++){
        const field=node(q.blanks?"input":"textarea",null,"input");
        const caption=q.blanks?(count===1?"填空答案":"第 "+(i+1)+" 空"):"你的作答";
        const fieldLabel=node("label",caption);
        fieldLabel.append(field);inputs.append(fieldLabel);
        if(!q.blanks)field.rows=q.kind.includes("程")?8:5;
        field.value=state.fields[i]??"";field.readOnly=state.revealed;
        field.oninput=()=>{state.fields[i]=field.value;ready()};
      }
    }
    if(!state.revealed&&(multiple||!q.options)){ready();body.append(confirm)}
    if(state.revealed){
      const panel=node("div",null,"review");panel.setAttribute("aria-live","polite");
      if(q.options){
        const right=state.picks.size===q.answers.length&&q.answers.every(i=>state.picks.has(i));
        const letters=values=>[...values].sort((a,b)=>a-b).map(i=>String.fromCharCode(65+i)).join("、");
        panel.append(node("strong",right?"回答正确":"回答错误"),node("p","你的答案："+letters(state.picks)+"　参考答案："+letters(q.answers)));
      }else if(q.blanks){
        panel.append(node("strong","参考答案"));
        q.blanks.forEach((keys,i)=>panel.append(node("p",(q.blanks.length>1?"第 "+(i+1)+" 空：":"")+keys.join(" / "))));
      }else panel.append(node("strong","参考答案"));
      if(q.note)panel.append(node("pre",q.note));
      if(q.rubric)panel.append(node("p","评分要点："+q.rubric.join("；")));
      body.append(panel);
    }
    const nav=node("div",null,"nav row");
    const move=delta=>{cursor+=delta;renderDrill();dialog.scrollTop=0};
    const prev=button("上一题",()=>move(-1)),next=button("下一题",()=>move(1));
    prev.disabled=!cursor;next.disabled=cursor===filtered.length-1;
    if(state.revealed)nav.append(prev,button("重练本题",()=>{records.delete(q);renderDrill()}),next);
    else nav.append(prev,next);
    body.append(nav);
  }
  function inputsFocus(i){body.querySelectorAll(".choice")[i]?.focus({preventScroll:true})}
  const entry=button("刷题练习",openPractice,"primary");
  entry.id="practice-entry";
  const importBtn=document.getElementById("importBtn");
  const group=node("div",null,"drill-actions");
  importBtn.before(group);group.append(entry,importBtn);
  if(new URLSearchParams(location.search).get("practice")==="1")openPractice();
})();
