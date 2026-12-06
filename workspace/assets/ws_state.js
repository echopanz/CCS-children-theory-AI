/* ws_state.js: the logic that saves and restores the edits made on the page (pure functions).
   Saved state: {codeById: {boxId: code}, blocks: {eid: html}, base: {code: {boxId: fingerprint}, blocks: {eid: fingerprint}}, savedAt}.
   base holds fingerprints of the page's own text and code at the time of saving, so that pieces that were not edited are not written back over the page. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(); else root.WSState = factory();
})(this, function () {
  function norm(s) { return String(s == null ? "" : s).replace(/\r\n/g, "\n").trim(); }
  function hash(s) { s = norm(s); var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h.toString(36); }   // short fingerprint of a text

  // Which saved code goes into which box: returns {apply: {boxId: code}}. A saved code is applied only if it was edited.
  function planCode(foo, ctx) {
    var saved = foo.codeById || {}, apply = {}, live = {};
    ctx.codeIds.forEach(function (id) { live[id] = true; });
    Object.keys(saved).forEach(function (id) {
      if (!live[id]) return;
      var b = foo.base && foo.base.code && foo.base.code[id];
      if (b !== undefined && b === hash(saved[id])) return;                                 // unchanged: keep the page's code
      apply[id] = saved[id];
    });
    return {apply: apply};
  }

  // Which saved text blocks to apply. ctx.blockIds = ids of the blocks in the page;
  // ctx.normHtml(html) normalises html the way the browser does (so that the comparison is fair).
  function planBlocks(foo, ctx) {
    var apply = {}, live = {}, blocks = foo.blocks || {}, nh = ctx.normHtml || norm;
    ctx.blockIds.forEach(function (id) { live[id] = true; });
    Object.keys(blocks).forEach(function (eid) {
      if (!live[eid]) return;
      var b = foo.base && foo.base.blocks && foo.base.blocks[eid];
      if (b !== undefined && b === hash(nh(blocks[eid]))) return;                          // unchanged: keep the page's text
      apply[eid] = blocks[eid];
    });
    return {apply: apply};
  }

  // The state to save.
  function build(live, stamp) {
    var out = {codeById: live.codeById || {}, blocks: live.blocks || {}, savedAt: stamp};
    if (live.base) out.base = live.base;
    return out;
  }

  return {hash: hash, norm: norm, planCode: planCode, planBlocks: planBlocks, build: build};
});
