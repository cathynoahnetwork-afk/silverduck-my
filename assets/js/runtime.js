/* Silver Hill Duck Malaysia — page runtime.
   Renders the page template in <template id="page-tpl"> with Preact:
   {{ name }} placeholders, <sc-if value>, <sc-for list as>, and on* event bindings. */
(function () {
  var P = window.preact;
  var h = P.h, Fragment = P.Fragment;

  var BOOL = { muted: 1, autoplay: 1, playsinline: 1, loop: 1, controls: 1, hidden: 1, disabled: 1, required: 1, checked: 1, selected: 1, multiple: 1, novalidate: 1, open: 1, readonly: 1, allowfullscreen: 1 };
  var FULL = /^\s*\{\{\s*([\w.$-]+)\s*\}\}\s*$/;
  var ANY = /\{\{\s*([\w.$-]+)\s*\}\}/g;
  var EVENT_MAP = { onchange: 'oninput', onfocus: 'onfocusin', onblur: 'onfocusout' };

  function lookup(path, scopes) {
    if (path === 'true') return true;
    if (path === 'false') return false;
    if (path === 'null') return null;
    if (/^-?\d+(\.\d+)?$/.test(path)) return Number(path);
    var parts = path.split('.');
    var v;
    for (var i = scopes.length - 1; i >= 0; i--) {
      var s = scopes[i];
      if (s && Object.prototype.hasOwnProperty.call(s, parts[0])) { v = s[parts[0]]; break; }
    }
    for (var k = 1; k < parts.length && v != null; k++) v = v[parts[k]];
    return v;
  }

  function interp(raw, scopes) {
    var m = FULL.exec(raw);
    if (m) return lookup(m[1], scopes);
    if (raw.indexOf('{{') < 0) return raw;
    return raw.replace(ANY, function (_, p) { var v = lookup(p, scopes); return v == null || v === false ? '' : String(v); });
  }

  // Compile the template DOM into a light tree once.
  function compile(node) {
    var out = [];
    for (var c = node.firstChild; c; c = c.nextSibling) {
      if (c.nodeType === 3) { out.push({ t: 'x', raw: c.nodeValue }); continue; }
      if (c.nodeType !== 1) continue;
      var tag = c.localName;
      if (tag === 'sc-if') { out.push({ t: 'if', val: c.getAttribute('value') || '', kids: compile(c) }); continue; }
      if (tag === 'sc-for') { out.push({ t: 'for', list: c.getAttribute('list') || '', as: c.getAttribute('as') || 'item', kids: compile(c) }); continue; }
      var attrs = [];
      for (var i = 0; i < c.attributes.length; i++) {
        var a = c.attributes[i];
        if (a.name.indexOf('hint-') === 0) continue;
        attrs.push([a.name, a.value]);
      }
      var kids = compile(tag === 'template' ? c.content : c);
      out.push({ t: 'el', tag: tag, attrs: attrs, kids: kids });
    }
    return out;
  }

  function build(list, scopes) {
    var res = [];
    for (var i = 0; i < list.length; i++) {
      var n = list[i];
      if (n.t === 'x') { res.push(interp(n.raw, scopes)); continue; }
      if (n.t === 'if') { res.push(interp(n.val, scopes) ? h(Fragment, null, build(n.kids, scopes)) : null); continue; }
      if (n.t === 'for') {
        var arr = interp(n.list, scopes) || [];
        var items = [];
        for (var j = 0; j < arr.length; j++) {
          var sc = {}; sc[n.as] = arr[j];
          items.push(h(Fragment, { key: j }, build(n.kids, scopes.concat([sc]))));
        }
        res.push(h(Fragment, null, items));
        continue;
      }
      var props = {};
      for (var k = 0; k < n.attrs.length; k++) {
        var name = n.attrs[k][0], raw = n.attrs[k][1];
        var val = interp(raw, scopes);
        if (name.charAt(0) === 'o' && name.charAt(1) === 'n') {
          if (typeof val !== 'function') continue;
          name = EVENT_MAP[name] || name;
        } else if (BOOL[name] && raw === '') {
          val = true;
        }
        props[name] = val;
      }
      res.push(h(n.tag, props, n.kids.length ? build(n.kids, scopes) : null));
    }
    return res;
  }

  var tplEl = document.getElementById('page-tpl');
  var TREE = compile(tplEl.content);

  window.DCLogic = class DCLogic extends P.Component {
    render() {
      var vals = this.renderVals ? this.renderVals() : {};
      return h(Fragment, null, build(TREE, [vals]));
    }
  };

  window.mountPage = function (Comp, props) {
    P.render(h(Comp, props || {}), document.getElementById('app'));
  };
})();
