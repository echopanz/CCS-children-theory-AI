/* ws_edit.js: makes every heading, paragraph, table cell and note of the workspace editable (contenteditable),
   saves the edits together with the code of the boxes, and can export the whole page as a new HTML file.
   Loaded after save.js (it replaces makeState and loadState of save.js) and after ws_state.js (the saving logic).
   Every code box is marked with <span class="cid" data-cid="ID">, so the saved code is stored by box id. */
(function () {
  // window.__PRISTINE (the page as loaded, before the code editors are built) is captured by a tiny inline script in the page head.
  function blocks() {                                     // all editable blocks in document order, as {eid: html}
    var b = {}; $(".ed[data-eid]").each(function () { b[this.getAttribute("data-eid")] = this.innerHTML; }); return b;
  }
  function pairs() {                                      // [{id, cm}]: every code box with its id (the n-th mark belongs to the n-th editor)
    var m = $(".cid").toArray(), c = $(".CodeMirror").toArray();
    if (m.length !== c.length) { if (window.console) console.warn("ws_edit: " + m.length + " marks but " + c.length + " editors"); return null; }
    return m.map(function (el, i) { return {id: el.getAttribute("data-cid"), cm: c[i].CodeMirror}; });
  }
  function normHtml(h) { var t = document.createElement("div"); t.innerHTML = h; return t.innerHTML; }
  var pristine = null;                                    // the page's own text and code: {code: {id: code}, blocks: {eid: normalised html}} (parsed once)
  function pristineDefaults() {
    if (pristine) return pristine;
    pristine = {code: {}, blocks: {}};
    try {
      var doc = new DOMParser().parseFromString(window.__PRISTINE, "text/html");
      doc.querySelectorAll(".ed[data-eid]").forEach(function (el) { pristine.blocks[el.getAttribute("data-eid")] = normHtml(el.innerHTML); });
      doc.querySelectorAll(".cid").forEach(function (m) { var pre = m.nextElementSibling, c = pre && pre.querySelector("code"); if (c) pristine.code[m.getAttribute("data-cid")] = c.textContent; });
    } catch (e) { if (window.console) console.warn("ws_edit: cannot read the page", e); }
    return pristine;
  }
  function baseOf(live) {                                 // fingerprints of the page's own text and code, saved with the edits
    var p = pristineDefaults(), b = {code: {}, blocks: {}};
    Object.keys(live.codeById).forEach(function (k) { if (p.code[k] !== undefined) b.code[k] = WSState.hash(p.code[k]); });
    Object.keys(live.blocks).forEach(function (k) { if (p.blocks[k] !== undefined) b.blocks[k] = WSState.hash(p.blocks[k]); });
    return b;
  }
  function stamp() { var d = new Date(); return d.toLocaleDateString() + " " + d.toLocaleTimeString(); }

  // save.js calls makeState()/loadState(); they are redefined here so that the text edits are saved with the code.
  window.makeState = function () {
    var live = {codeById: {}, blocks: blocks()}, P = pairs();
    if (P) P.forEach(function (p) { live.codeById[p.id] = p.cm.getValue(); });
    live.base = baseOf(live);
    return JSON.stringify(WSState.build(live, stamp()));
  };
  window.loadState = function (state) {
    var foo = JSON.parse(state), P = pairs(); if (!P) return;
    var ctx = {normHtml: normHtml, codeIds: P.map(function (p) { return p.id; }),
               blockIds: $(".ed[data-eid]").toArray().map(function (el) { return el.getAttribute("data-eid"); })};
    var pb = WSState.planBlocks(foo, ctx);
    $(".ed[data-eid]").each(function () { var h = pb.apply[this.getAttribute("data-eid")]; if (h !== undefined) this.innerHTML = h; });
    var pc = WSState.planCode(foo, ctx);
    P.forEach(function (p) { if (pc.apply[p.id] !== undefined) p.cm.setValue(pc.apply[p.id]); });
  };

  // edits of text are saved after a short pause (the code boxes are saved by save.js through delayedSave)
  $(document).on("input", ".ed", function () { if (window.delayedSave) window.delayedSave(); });
  // paste as plain text only (avoids importing styles from other pages)
  $(document).on("paste", ".ed", function (e) {
    e.preventDefault(); var t = (e.originalEvent || e).clipboardData.getData("text/plain"); document.execCommand("insertText", false, t);
  });

  function download(name, text, mime) {
    var blob = new Blob([text], {type: mime || "text/plain"}); var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  // Save page as HTML: the page with the current text blocks and the current code of every box baked in.
  function savePageAsHtml() {
    var doc = new DOMParser().parseFromString(window.__PRISTINE, "text/html");
    var live = blocks();
    doc.querySelectorAll(".ed[data-eid]").forEach(function (el) { var h = live[el.getAttribute("data-eid")]; if (h !== undefined) el.innerHTML = h; });
    var codes = {}; (pairs() || []).forEach(function (p) { codes[p.id] = p.cm.getValue(); });
    doc.querySelectorAll(".cid").forEach(function (m) {
      var pre = m.nextElementSibling, c = pre && pre.querySelector("code"), v = codes[m.getAttribute("data-cid")];
      if (c && v !== undefined) c.textContent = v;
    });
    if (doc.querySelector('script[src^="assets/"]')) {    // the page loads its files from assets/: keep them reachable when the file is saved elsewhere
      var base = doc.createElement("base"); base.href = location.href.replace(/[^\/]*$/, ""); doc.head.insertBefore(base, doc.head.firstChild);
    }
    var st = new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-");
    download("workspace-edited-" + st + ".html", "<!DOCTYPE html>\n" + doc.documentElement.outerHTML, "text/html");
  }
  function exportJson() { var d = new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-"); download("workspace-edits-" + d + ".json", window.makeState(), "application/json"); }
  function importJson(file) { var r = new FileReader(); r.onload = function () { window.loadState(r.result); if (window.delayedSave) window.delayedSave(); }; r.readAsText(file); }
  function resetText() {
    if (!confirm("Undo all your edits of the headings and text? (The code of the boxes is not changed.)")) return;
    var doc = new DOMParser().parseFromString(window.__PRISTINE, "text/html");
    doc.querySelectorAll(".ed[data-eid]").forEach(function (el) { var t = document.querySelector('.ed[data-eid="' + el.getAttribute("data-eid") + '"]'); if (t) t.innerHTML = el.innerHTML; });
    if (window.delayedSave) window.delayedSave();
  }
  function resetCode() {
    if (!confirm("Undo all your edits of the code boxes? (Your text edits are kept.)")) return;
    var doc = new DOMParser().parseFromString(window.__PRISTINE, "text/html");
    var orig = {}; doc.querySelectorAll(".cid").forEach(function (m) { var pre = m.nextElementSibling, c = pre && pre.querySelector("code"); if (c) orig[m.getAttribute("data-cid")] = c.textContent; });
    (pairs() || []).forEach(function (p) { if (orig[p.id] !== undefined) p.cm.setValue(orig[p.id]); });
    if (window.delayedSave) window.delayedSave();
  }
  $(function () {
    $("#btnPage").on("click", savePageAsHtml); $("#btnJson").on("click", exportJson);
    $("#fileJson").on("change", function () { if (this.files[0]) importJson(this.files[0]); });
    $("#btnResetText").on("click", resetText); $("#btnResetCode").on("click", resetCode);
    // the boxes of a part = the run buttons between this part's heading and the next one
    function boxesOf(partEl) {
      var seq = $(".part, .run").toArray(), i = seq.indexOf(partEl), out = [];
      for (var k = i + 1; k < seq.length && !$(seq[k]).hasClass("part"); k++) out.push(seq[k]);
      return out;
    }
    $(".part").each(function () {                       // a "run these boxes" button in every part heading
      var el = this, $b = $('<button class="partrun" title="Run every box below this heading, in order">' + (window.WS_PARTRUN || "Run the boxes of this part") + '</button>');
      $(el).append($b); $b.on("click", function () { boxesOf(el).forEach(function (b) { $(b).trigger("click"); }); });
    });
    $("#btnRunAll").on("click", function () {            // Run all = everything before the supplementary analyses (those are slow: run them step by step or with their own button)
      var stop = $('[data-eid="p5-h"]').closest(".part")[0], go = true;
      $(".part, .run").each(function () { if (this === stop) go = false; if (go && $(this).hasClass("run")) $(this).trigger("click"); });
    });
    $("#btnEditToggle").on("click", function () {
      var on = $(".ed").first().attr("contenteditable") !== "false";
      $(".ed").attr("contenteditable", on ? "false" : "true"); $(this).text(on ? "Text editing: OFF" : "Text editing: ON");
    });
  });
})();
