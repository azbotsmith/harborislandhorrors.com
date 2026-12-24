// Harbor Island Horrors preview: mobile menu and cost calculator (illustration only).
(function () {
  var toggle = document.getElementById("nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    document.documentElement.classList.add("nav-js");
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a") && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        toggle.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  var reserved = document.getElementById("calc-reserved");
  var price = document.getElementById("calc-price");
  var used = document.getElementById("calc-used");
  if (!reserved || !price || !used) return;

  function money(m) { return "$" + m.toFixed(1) + " million"; }
  function update() {
    var mgd = Number(reserved.value);      // million gallons per day reserved
    var p = Number(price.value);           // dollars per 1,000 gallons
    var share = Number(used.value) / 100;  // share actually used
    // million gallons/day * 1,000 (to thousands of gallons) * price * 365 days, in millions of dollars
    var yearly = mgd * 1000 * p * 365 / 1e6;
    var unused = yearly * (1 - share);
    var real = share > 0 ? p / share : NaN;
    document.getElementById("out-reserved").textContent = mgd + " million gal/day";
    document.getElementById("out-price").textContent = "$" + p.toFixed(2);
    document.getElementById("out-used").textContent = Math.round(share * 100) + "%";
    document.getElementById("out-bill").textContent = money(yearly);
    document.getElementById("out-unused").textContent = money(unused) + " of that is for water nobody used.";
    document.getElementById("out-real").textContent = "Real cost of each 1,000 gallons used: $" + real.toFixed(2);
    document.getElementById("bar-used").style.width = (share * 100) + "%";
    document.getElementById("bar-unused").style.width = ((1 - share) * 100) + "%";
  }
  [reserved, price, used].forEach(function (el) { el.addEventListener("input", update); });
  update();
})();

(function () {
  var topBtn = document.getElementById("to-top");
  if (!topBtn) return;
  function syncTop() {
    var show = (window.scrollY || document.documentElement.scrollTop) > 300;
    topBtn.hidden = !show;
  }
  window.addEventListener("scroll", syncTop, { passive: true });
  syncTop();
})();
