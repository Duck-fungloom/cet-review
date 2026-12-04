/* 四六级复习卡片页逻辑：本地勾选、进度、字母筛选、仅看未掌握 */
(function () {
  var exam = document.body.getAttribute("data-exam"); // cet4 / cet6
  var DATA = exam === "cet6" ? window.CET6 : window.CET4;
  var KEY = "cet_mastered_v1_" + exam;
  var mastered = new Set(JSON.parse(localStorage.getItem(KEY) || "[]"));
  var letter = null, onlyTodo = false;

  var SECTIONS = [
    { key: "top", title: "一、最高优先（20 词）", note: "多源词表共同高频，考前必背；含搭配与例句。", cls: "t1" },
    { key: "core", title: "二、核心高频（30 词）", note: "写译与阅读核心；含搭配与例句。", cls: "" },
    { key: "secondary", title: "三、次高频（100 词）", note: "阅读听力常考，看到能秒懂即可。", cls: "" },
    { key: "extension", title: "四、认知扩展", note: "低频但可能遇见，眼熟即可，不进词云。", cls: "" }
  ];

  function save() { localStorage.setItem(KEY, JSON.stringify(Array.from(mastered))); }

  function mainCount() { return DATA.top.length + DATA.core.length + DATA.secondary.length; }
  function mainDone() {
    var n = 0;
    ["top", "core", "secondary"].forEach(function (k) {
      DATA[k].forEach(function (e) { if (mastered.has(e[0])) n++; });
    });
    return n;
  }
  function renderProgress() {
    var done = mainDone(), total = mainCount();
    document.getElementById("ptext").textContent = "已掌握 " + done + " / " + total;
    document.getElementById("pbar").style.width = (done / total * 100) + "%";
  }

  function card(e, cls) {
    var w = e[0];
    var el = document.createElement("div");
    el.className = "card " + cls + (mastered.has(w) ? " done" : "");
    el.innerHTML =
      '<span class="check">' + (mastered.has(w) ? "✔" : "○") + "</span>" +
      '<div class="w">' + w + "</div>" +
      '<div class="ipa">' + e[1] + "　" + e[2] + "</div>" +
      '<div class="gloss">' + e[3] + "</div>" +
      (e[4] ? '<div class="coll">搭配：' + e[4] + "</div>" : "") +
      (e[5] ? '<div class="ex">' + e[5] + "</div>" : "");
    el.onclick = function () {
      if (mastered.has(w)) mastered.delete(w); else mastered.add(w);
      save(); renderProgress();
      el.classList.toggle("done");
      el.querySelector(".check").textContent = mastered.has(w) ? "✔" : "○";
    };
    return el;
  }

  function render() {
    var host = document.getElementById("sections");
    host.innerHTML = "";
    SECTIONS.forEach(function (s) {
      var items = DATA[s.key].filter(function (e) {
        if (onlyTodo && mastered.has(e[0])) return false;
        if (letter && e[0][0].toUpperCase() !== letter) return false;
        return true;
      });
      if (!items.length) return;
      var sorted = items.slice().sort(function (a, b) { return a[0] < b[0] ? -1 : 1; });
      var h = document.createElement("h2");
      h.className = "sec"; h.textContent = s.title;
      var n = document.createElement("p");
      n.className = "secnote"; n.textContent = s.note;
      var g = document.createElement("div"); g.className = "grid";
      sorted.forEach(function (e) { g.appendChild(card(e, s.cls)); });
      host.appendChild(h); host.appendChild(n); host.appendChild(g);
    });
    renderEssay();
  }

  function renderEssay() {
    var host = document.getElementById("essay");
    host.innerHTML = "";
    window.ESSAY.forEach(function (cat) {
      var h = document.createElement("h2");
      h.className = "sec"; h.textContent = "作文表达 · " + cat.name;
      host.appendChild(h);
      var box = document.createElement("div"); box.className = "essay-cat";
      cat.items.forEach(function (it) {
        var el = document.createElement("div");
        el.className = "essay-item";
        el.innerHTML = '<div class="en">' + it[0] + '<span class="tag">' + it[2] + "</span></div>" +
          '<div class="cn">' + it[1] + "</div>";
        box.appendChild(el);
      });
      host.appendChild(box);
    });
  }

  function renderAlpha() {
    var host = document.getElementById("alpha");
    host.innerHTML = "";
    var all = document.createElement("button");
    all.textContent = "全部"; all.className = letter ? "" : "active";
    all.onclick = function () { letter = null; renderAlpha(); render(); };
    host.appendChild(all);
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").forEach(function (L) {
      var b = document.createElement("button");
      b.textContent = L; b.className = letter === L ? "active" : "";
      b.onclick = function () { letter = letter === L ? null : L; renderAlpha(); render(); };
      host.appendChild(b);
    });
  }

  document.getElementById("todo").onclick = function () {
    onlyTodo = !onlyTodo;
    this.classList.toggle("active", onlyTodo);
    this.textContent = onlyTodo ? "查看全部" : "仅看未掌握";
    render();
  };
  document.getElementById("reset").onclick = function () {
    if (!confirm("确定清空本册全部勾选记录？")) return;
    mastered.clear(); save(); render();
  };

  renderAlpha(); render();
})();
