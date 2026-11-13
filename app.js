(function () {
  // hotkeys.json rows: [category, action, keys ("|" separates alternatives), note, aliases]
  let DATA = [];
  let CATEGORY_ORDER = [];

  const input = document.getElementById("q");
  const results = document.getElementById("results");
  const count = document.getElementById("count");

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function renderKeys(keys) {
    const wrap = el("div", "keys");
    keys.split("|").forEach(function (alt, i) {
      if (i > 0) wrap.appendChild(el("span", "sep", "or"));
      wrap.appendChild(el("kbd", null, alt.trim()));
    });
    return wrap;
  }

  function matches(entry, tokens) {
    const hay = (entry[0] + " " + entry[1] + " " + entry[2] + " " + entry[3] + " " + entry[4]).toLowerCase();
    return tokens.every(function (t) { return hay.indexOf(t) >= 0; });
  }

  function render() {
    const tokens = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    results.textContent = "";
    let shown = 0;

    CATEGORY_ORDER.forEach(function (cat) {
      const rows = DATA.filter(function (e) { return e[0] === cat && matches(e, tokens); });
      if (!rows.length) return;
      shown += rows.length;

      const group = el("section", "group");
      group.appendChild(el("h2", null, cat));
      rows.forEach(function (e) {
        const row = el("div", "row");
        row.appendChild(el("div", "name", e[1]));
        row.appendChild(renderKeys(e[2]));
        row.appendChild(el("div", "note", e[3]));
        group.appendChild(row);
      });
      results.appendChild(group);
    });

    if (!shown) {
      const empty = el("div", "empty");
      empty.appendChild(document.createTextNode("No hotkeys match "));
      empty.appendChild(el("b", null, "“" + input.value.trim() + "”"));
      empty.appendChild(document.createTextNode("."));
      results.appendChild(empty);
    }
    count.textContent = shown + " of " + DATA.length + " hotkeys";
  }

  input.addEventListener("input", render);
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "/" && document.activeElement !== input) {
      ev.preventDefault();
      input.focus();
      input.select();
    } else if (ev.key === "Escape" && document.activeElement === input) {
      input.value = "";
      render();
    }
  });

  fetch("hotkeys.json")
    .then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    })
    .then(function (rows) {
      DATA = rows;
      rows.forEach(function (e) {
        if (CATEGORY_ORDER.indexOf(e[0]) < 0) CATEGORY_ORDER.push(e[0]);
      });
      render();
    })
    .catch(function (err) {
      count.textContent = "Could not load hotkeys.json (" + err.message + ")";
    });
  input.focus();
})();
