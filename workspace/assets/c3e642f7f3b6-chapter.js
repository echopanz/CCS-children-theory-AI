"use strict";

var renderMath = function() {
  // HT https://xuc.me/blog/KaTeX-and-Jekyll/
  $("script[type='math/tex']").replaceWith(
    function(){
      var tex = $(this).text();

      var rendered;
      try {
        rendered = katex.renderToString(tex);
      } catch (e){
        rendered = tex;
      } finally {
        return "<span class=\"inline-equation\">" + rendered + "</span>";
      }
    });

  $("script[type='math/tex; mode=display']").replaceWith(
    function(){
      var tex = $(this).text();
      var rendered;
      try {
        rendered = katex.renderToString(tex, {displayMode: true});
      } catch (e){
        console.log(e);
        rendered = tex;
      } finally {
        return "<div class=\"equation\">" + rendered + "</div>";
      }
    });
}

$(renderMath);

// Code boxes
function setupCodeBoxes(){
  // TODO: optimize this, (maybe have wpEditor.setup take a content option?)
  $('pre > code:not(.language-norun)').map(function(i,el) {
    var firstLine = $(el).text().split("\n")[0];
    var language = (firstLine == '// language: javascript' ? 'javascript' : 'webppl');

    var preEl = $(el).parent()[0];
    wpEditor.setup(preEl, {language: language})
  })
}

$(setupCodeBoxes);

if (typeof Distribution !== 'undefined') {
  Distribution.prototype.__print__ = viz.print;
}

// Footnotes

$("a.footnote").map(function(i,x) {
  $(x).attr('rel', 'footnote')
})

$.bigfoot();
