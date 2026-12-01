"use strict";
const starter = {
  title: "综合能力模拟卷",
  subject: "综合能力",
  minutes: 15,
  questions: [
    {
      type: "single",
      prompt:
        "某图书馆计划采购 240 本新书，其中科普类占总数的 35%。这批新书中，科普类共有多少本？",
      options: ["72 本", "84 本", "96 本", "108 本"],
      answer: 1,
      explanation: "科普类图书有 240 × 35% = 84（本）。",
    },
    {
      type: "single",
      prompt:
        "观察数列 2、5、11、23、47。若每一项都按同一规则由前一项得到，按“乘 2 再加 1”的规律，下一项是多少？",
      options: ["93", "94", "95", "96"],
      answer: 2,
      explanation: "47 × 2 + 1 = 95。",
    },
    {
      type: "multiple",
      prompt: "下列哪些分数等于 0.75？请选择所有符合的选项。",
      options: ["3/4", "5/8", "9/12", "12/15"],
      answer: [0, 2],
      explanation: "3/4 = 0.75。9/12 的分子和分母同除以 3，也得到 3/4。",
    },
    {
      type: "single",
      prompt:
        "“所有参加决赛的人都完成了初赛。”已知小林参加了决赛，根据这两条信息，一定可以推出什么？",
      options: [
        "小林在初赛中排名第一",
        "小林完成了初赛",
        "所有完成初赛的人都参加了决赛",
        "小林赢得了决赛",
      ],
      answer: 1,
      explanation: "小林属于参加决赛的人，因此具备“完成了初赛”这一共同条件。",
    },
    {
      type: "blank",
      prompt:
        "一列火车以每小时 80 千米的平均速度行驶 45 分钟，共行驶多少千米？请填写数值。",
      answer: ["60", "60.0", "60千米"],
      explanation: "45 分钟 = 0.75 小时，路程 = 80 × 0.75 = 60 千米。",
    },
    {
      type: "single",
      prompt:
        "某班调查同学每天阅读的时长，将结果分为 0～15 分钟、16～30 分钟、31～45 分钟和 46 分钟及以上四组。要比较各组人数，哪种图表最直观？",
      options: ["折线图", "流程图", "条形图", "散点图"],
      answer: 2,
      explanation: "条形图将各组人数映射为条形长度，便于直接比较各组数量。",
    },
    {
      type: "multiple",
      prompt:
        "一个袋子中有 3 个红球、2 个蓝球，每个球被抽到的机会相同。随机抽出一个球，下列说法中正确的有哪些？",
      options: [
        "抽到红球的概率是 3/5",
        "抽到蓝球的概率是 1/2",
        "抽到红球的可能性比蓝球大",
        "一定会抽到红球",
      ],
      answer: [0, 2],
      explanation: "袋中共有 5 个球，红球和蓝球的概率分别为 3/5 和 2/5。",
    },
    {
      type: "blank",
      prompt:
        "小周连续五次测验的成绩分别为 72、85、78、90、80 分。这五个成绩的中位数是多少？请填写数值。",
      answer: ["80", "80.0", "80分"],
      explanation: "从小到大排序得到 72、78、80、85、90。中间的第三个数是 80。",
    },
    {
      type: "single",
      prompt:
        "某商品原价 200 元，先打八折，再在折后价的基础上上涨 10%。最终价格是多少？",
      options: ["160 元", "170 元", "176 元", "180 元"],
      answer: 2,
      explanation: "先打八折得到 160 元，再上涨 10%，得到 160 × 1.1 = 176 元。",
    },
    {
      type: "single",
      prompt:
        "为了了解全校学生的午餐满意度，以下哪种抽样方法最能兼顾不同年级学生的意见？",
      options: [
        "只调查最早到食堂的学生",
        "只调查学生会成员",
        "按各年级人数比例，从每个年级随机抽取学生",
        "只在一个班里发放问卷",
      ],
      answer: 2,
      explanation:
        "按年级人数比例进行分层随机抽样，可以让样本覆盖各年级，并使其构成接近全校学生的构成。",
    },
  ],
};
const $ = (id) => document.getElementById(id);
const el = (tag, txt, cls) => {
  const n = document.createElement(tag);
  if (txt !== undefined) n.textContent = txt;
  if (cls) n.className = cls;
  return n;
};
const K = "mokaoshi.v1",
  labels = { single: "单选题", multiple: "多选题", blank: "填空题" };
const letters = (i) => String.fromCharCode(65 + i);
const norm = (s) =>
  String(s ?? "")
    .normalize("NFKC")
    .trim()
    .toLowerCase();
const textOk = (s) => typeof s === "string" && s.trim().length > 0;
function check(p) {
  if (
    !p ||
    !textOk(p.title) ||
    !Number.isInteger(p.minutes) ||
    p.minutes < 1 ||
    p.minutes > 1440 ||
    !Array.isArray(p.questions) ||
    !p.questions.length ||
    p.questions.length > 200
  )
    throw Error("试卷需要标题、1～1440 分钟的时限，以及 1～200 道题。");
  p.questions.forEach((q, i) => {
    const fail = () => {
      throw Error("第 " + (i + 1) + " 题的题干、选项或参考答案格式有误。");
    };
    if (
      !q ||
      !textOk(q.prompt) ||
      !Object.hasOwn(labels, q.type) ||
      (q.explanation !== undefined && typeof q.explanation !== "string")
    )
      fail();
    if (q.type === "blank") {
      if (
        !Array.isArray(q.answer) ||
        !q.answer.length ||
        !q.answer.every(textOk)
      )
        fail();
      return;
    }
    if (
      !Array.isArray(q.options) ||
      q.options.length < 2 ||
      q.options.length > 12 ||
      !q.options.every(textOk)
    )
      fail();
    const valid = (x) => Number.isInteger(x) && x >= 0 && x < q.options.length;
    if (
      q.type === "single"
        ? !valid(q.answer)
        : !Array.isArray(q.answer) ||
          !q.answer.length ||
          new Set(q.answer).size !== q.answer.length ||
          !q.answer.every(valid)
    )
      fail();
  });
  return p;
}
function fresh(p) {
  return {
    paper: p,
    index: 0,
    answers: p.questions.map(() => null),
    flags: p.questions.map(() => false),
    deadline: null,
    finished: false,
  };
}
let s = fresh(starter),
  stored = true;
try {
  const old = JSON.parse(localStorage.getItem(K));
  if (
    old &&
    check(old.paper) &&
    Number.isInteger(old.index) &&
    old.index >= 0 &&
    old.index < old.paper.questions.length &&
    old.answers?.length === old.paper.questions.length &&
    old.flags?.length === old.answers.length
  )
    s = old;
} catch {}
function persist() {
  try {
    localStorage.setItem(K, JSON.stringify(s));
    stored = true;
  } catch {
    stored = false;
  }
}
function has(a) {
  return Array.isArray(a)
    ? a.length > 0
    : a !== null && a !== undefined && String(a).trim() !== "";
}
function right(q, a) {
  if (!has(a)) return false;
  if (q.type === "multiple")
    return (
      Array.isArray(a) &&
      a.length === q.answer.length &&
      q.answer.every((x) => a.includes(x))
    );
  if (q.type === "blank") return q.answer.some((x) => norm(x) === norm(a));
  return a === q.answer;
}
function ans(q, a) {
  if (!has(a)) return "未作答";
  if (q.type === "blank") return String(a);
  return [].concat(a).map(letters).join("、");
}
function clockText(v) {
  return (
    String(Math.floor(v / 60)).padStart(2, "0") +
    ":" +
    String(v % 60).padStart(2, "0")
  );
}
function tick() {
  if (s.finished) {
    $("time").textContent = "已结束";
    return;
  }
  const left =
    s.deadline === null
      ? s.paper.minutes * 60
      : Math.ceil((s.deadline - Date.now()) / 1000);
  $("time").textContent = clockText(Math.max(0, left));
  if (left <= 0) finish(true);
}
function finish(auto) {
  if (s.finished) return;
  s.finished = true;
  s.timedOut = auto;
  s.index = 0;
  persist();
  if ($("dialog").open) $("dialog").close();
  render();
}
function answer(value, redraw = true) {
  if (s.finished) return;
  if (s.deadline !== null && s.deadline <= Date.now()) {
    finish(true);
    return;
  }
  if (s.deadline === null) s.deadline = Date.now() + s.paper.minutes * 60000;
  s.answers[s.index] = value;
  persist();
  if (redraw) render();
  else sidebar();
}
function jump(i) {
  s.index = i;
  persist();
  render();
  $("prompt").focus();
}
function sidebar() {
  const qs = s.paper.questions,
    n = qs.length,
    done = s.answers.filter(has).length;
  $("count").textContent = done + " / " + n + " 已答";
  $("bar").style.width = (100 * done) / n + "%";
  $("grid").replaceChildren();
  qs.forEach((q, i) => {
    const b = el(
      "button",
      String(i + 1).padStart(2, "0"),
      [
        i === s.index ? "here" : "",
        has(s.answers[i]) ? "done" : "",
        s.flags[i] ? "marked" : "",
      ].join(" "),
    );
    b.setAttribute(
      "aria-label",
      "第 " +
        (i + 1) +
        " 题，" +
        (has(s.answers[i]) ? "已答" : "未答") +
        (s.flags[i] ? "，已标记" : ""),
    );
    if (i === s.index) b.setAttribute("aria-current", "step");
    b.onclick = () => jump(i);
    $("grid").append(b);
  });
  $("submit").textContent = s.finished ? "重新考试" : "交卷评分";
  $("save").textContent = !stored
    ? "当前浏览器无法保存进度"
    : s.finished
      ? "本场成绩已保存在此浏览器"
      : s.deadline === null
        ? "首次作答时开始计时"
        : "作答进度已自动保存";
  tick();
}
function render() {
  const p = s.paper,
    q = p.questions[s.index],
    a = s.answers[s.index],
    n = p.questions.length;
  $("title").textContent = p.title;
  $("meta").replaceChildren(
    ...[
      p.subject,
      "共 " + n + " 题",
      "限时 " + p.minutes + " 分钟",
      "满分 100 分",
    ]
      .filter(textOk)
      .map((t) => el("span", t)),
  );
  $("number").textContent =
    "第 " + String(s.index + 1).padStart(2, "0") + " 题";
  $("type").textContent = labels[q.type];
  $("prompt").textContent = q.prompt;
  $("flagBtn").classList.toggle("on", s.flags[s.index]);
  $("flagBtn").setAttribute("aria-pressed", String(s.flags[s.index]));
  $("flagBtn").innerHTML =
    '<svg class="icon"><use href="#flag"/></svg>' +
    (s.flags[s.index] ? "已标记" : "标记本题");
  $("flagBtn").disabled = s.finished;
  const box = $("choices");
  box.replaceChildren();
  if (q.type === "blank") {
    const input = el("input", undefined, "input");
    input.placeholder = "输入你的答案";
    input.setAttribute("aria-label", "填空答案");
    input.value = a ?? "";
    input.readOnly = s.finished;
    input.oninput = () => answer(input.value, false);
    box.append(input);
  } else
    q.options.forEach((opt, i) => {
      const picked =
        q.type === "single" ? a === i : Array.isArray(a) && a.includes(i);
      const correct = s.finished && [].concat(q.answer).includes(i);
      const b = el(
        "button",
        undefined,
        "choice" +
          (correct
            ? " correct"
            : picked
              ? s.finished
                ? " wrong"
                : " chosen"
              : ""),
      );
      b.setAttribute("aria-pressed", String(picked));
      b.setAttribute("aria-disabled", String(s.finished));
      b.append(el("span", letters(i), "key"), el("span", opt));
      b.onclick = () => {
        if (s.finished) return;
        const prev = Array.isArray(a) ? a : [];
        answer(
          q.type === "single"
            ? i
            : picked
              ? prev.filter((x) => x !== i)
              : [...prev, i].sort((a, b) => a - b),
        );
        if (!s.finished) box.children[i]?.focus({ preventScroll: true });
      };
      box.append(b);
    });
  $("review").hidden = !s.finished;
  $("result").hidden = !s.finished;
  if (s.finished) {
    let hits = p.questions.reduce(
      (v, q, i) => v + Number(right(q, s.answers[i])),
      0,
    );
    $("result").replaceChildren(
      el(
        "strong",
        (s.timedOut ? "时间到，已交卷" : "已完成考试") +
          " · " +
          Number(((100 * hits) / n).toFixed(1)) +
          " 分",
      ),
      el(
        "p",
        "共 " +
          n +
          " 题，答对 " +
          hits +
          " 题，未答 " +
          s.answers.filter((x) => !has(x)).length +
          " 题。点击答题卡可逐题查看解析。",
      ),
    );
    $("review").replaceChildren(
      el("strong", right(q, a) ? "回答正确" : has(a) ? "回答错误" : "未作答"),
      el(
        "p",
        "你的答案：" +
          ans(q, a) +
          "　参考答案：" +
          (q.type === "blank" ? q.answer.join(" / ") : ans(q, q.answer)),
      ),
      el("p", q.explanation || "本题未附解析。"),
    );
  }
  $("prev").disabled = s.index === 0;
  $("next").textContent =
    s.index === n - 1 ? (s.finished ? "已到末题" : "交卷评分") : "下一题";
  $("next").disabled = s.finished && s.index === n - 1;
  sidebar();
}
function modal(title, content, action, fn) {
  $("dialogTitle").textContent = title;
  $("dialogBody").replaceChildren(...content);
  $("confirm").textContent = action;
  $("confirm").onclick = fn;
  if (!$("dialog").open) $("dialog").showModal();
}
function submit() {
  if (s.finished) {
    modal(
      "重新开始本卷？",
      [el("p", "本次成绩和作答记录将被清除。")],
      "重新开始",
      () => {
        s = fresh(s.paper);
        persist();
        $("dialog").close();
        render();
      },
    );
    return;
  }
  const missing = s.answers.filter((x) => !has(x)).length;
  modal(
    "确认交卷？",
    [
      el(
        "p",
        missing
          ? "还有 " + missing + " 道题未作答，交卷后这些题按零分计。"
          : "你已完成全部题目。交卷后可以查看成绩和逐题解析。",
      ),
    ],
    "确认交卷",
    () => finish(false),
  );
}
function offer(p) {
  modal(
    "载入新试卷？",
    [
      el(
        "p",
        "《" +
          p.title +
          "》共 " +
          p.questions.length +
          " 题，限时 " +
          p.minutes +
          " 分钟。载入后会替换当前试卷和作答记录。",
      ),
    ],
    "开始新卷",
    () => {
      s = fresh(p);
      persist();
      $("dialog").close();
      render();
    },
  );
}
$("cancel").onclick = () => $("dialog").close();
$("prev").onclick = () => jump(s.index - 1);
$("next").onclick = () =>
  s.index === s.paper.questions.length - 1 ? submit() : jump(s.index + 1);
$("submit").onclick = submit;
$("flagBtn").onclick = () => {
  s.flags[s.index] = !s.flags[s.index];
  persist();
  render();
};
$("importBtn").onclick = () => {
  const file = el("input");
  file.type = "file";
  file.accept = ".json,application/json";
  file.setAttribute("aria-label", "选择 JSON 试卷");
  file.className = "input";
  const area = el("textarea", undefined, "input");
  area.rows = 4;
  area.placeholder = "也可以粘贴试卷 JSON";
  area.setAttribute("aria-label", "试卷 JSON");
  const err = el("p", "", "error");
  err.setAttribute("role", "alert");
  modal(
    "导入试卷",
    [
      el("p", "选择 JSON 试卷文件，或将试卷内容粘贴到下方。"),
      file,
      el("p", "或粘贴内容"),
      area,
      err,
    ],
    "读取试卷",
    async () => {
      try {
        const raw = file.files[0] ? await file.files[0].text() : area.value;
        if (!raw.trim()) throw Error("请先选择文件或粘贴试卷。");
        offer(check(JSON.parse(raw.replace(/^\uFEFF/, ""))));
      } catch (e) {
        err.textContent =
          e instanceof SyntaxError
            ? "无法读取 JSON，请检查文件或粘贴的内容。"
            : e.message;
      }
    },
  );
};
render();
setInterval(tick, 1000);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) tick();
});
// New paper links carry a UTF-8 JSON paper in the URL fragment, encoded as base64url.
function loadLinkedPaper() {
  if (!location.hash.startsWith("#paper=")) return;
  try {
    const raw = location.hash
      .slice("#paper=".length)
      .replace(/-/g, "+")
      .replace(/_/g, "/");
    const p = check(
      JSON.parse(
        new TextDecoder().decode(
          Uint8Array.from(atob(raw), (c) => c.charCodeAt(0)),
        ),
      ),
    );
    if (JSON.stringify(s.paper) === JSON.stringify(p)) return;
    if (s.deadline !== null || s.finished || s.flags.some(Boolean)) {
      offer(p);
      return;
    }
    s = fresh(p);
    persist();
    render();
  } catch {
    modal(
      "试卷链接不完整",
      [el("p", "请重新打开完整链接，或通过“导入试卷”载入 JSON 文件。")],
      "返回考场",
      () => $("dialog").close(),
    );
  }
}
loadLinkedPaper();
window.addEventListener("hashchange", loadLinkedPaper);
$("clearData").onclick = () => {
  const message = el(
    "p",
    "将移除此浏览器中的试卷、答案、标记和成绩，并返回示例卷。",
  );
  modal("清除本机考试记录？", [message], "确认清除", () => {
    try {
      localStorage.removeItem(K);
    } catch {
      message.textContent =
        "浏览器阻止了清除操作。可在浏览器设置中删除此站点的数据。";
      return;
    }
    s = fresh(starter);
    $("dialog").close();
    if (location.hash) location.replace(location.href.split("#")[0]);
    render();
    $("save").textContent = "已清除本机考试记录";
  });
};
