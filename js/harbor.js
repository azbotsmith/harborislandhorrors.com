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

(function () {
  var form = document.getElementById("rr-form");
  if (!form) return;
  var agency = document.getElementById("rr-agency");
  var nameEl = document.getElementById("rr-name");
  var emailEl = document.getElementById("rr-email");
  var extra = document.getElementById("rr-extra");
  var choices = document.getElementById("rr-choices");
  var preview = document.getElementById("rr-preview");
  var help = document.getElementById("rr-agency-help");
  var send = document.getElementById("rr-send");
  var copy = document.getElementById("rr-copy");
  var portal = document.getElementById("rr-portal");
  var status = document.getElementById("rr-status");
  var error = document.getElementById("rr-error");

  var agencies = {
    nra: {
      name: "Nueces River Authority",
      email: "cgonzales@nueces-ra.org",
      portal: "",
      help: 'Email: cgonzales@nueces-ra.org. The Authority lists this address for written comments on its <a href="https://nueces-ra.org/wp-content/uploads/2026/12/Agenda.Dec_.2026.UPDATED.12.10.26.pdf" rel="noopener">December 16, 2026 board agenda</a>. We couldn\'t find a designated Public Information Act email address for the Nueces River Authority online, so before sending, you may want to confirm the designated address by calling 830-278-6810.',
      subject: "Public Information Act request: Harbor Island / South Texas Offshore Water (STOW)",
      items: [
        "The agreement between the Nueces River Authority and IDE Technologies for the Harbor Island / South Texas Offshore Water project, and any amendments.",
        "Form 1295 certificates of interested parties related to that project.",
        "The bidder list, scoring, and evaluator records for the selection of a project partner.",
        "Conflict of interest disclosures related to the project.",
        "Consultant and lobbying contracts and invoices related to the project.",
        "Correspondence with the State of Texas about the $7 million planning and land grant for the project.",
        "Draft or executed water purchase agreements for the project."
      ]
    },
    port: {
      name: "Port of Corpus Christi Authority",
      email: "",
      portal: "https://portofcc.nextrequest.com/",
      help: 'The Port takes public information requests through its <a href="https://portofcc.nextrequest.com/" rel="noopener">public information request portal</a>. Copy this request and submit it there.',
      subject: "Public Information Act request: Harbor Island ground lease with Nueces River Authority",
      items: [
        "The Ground Lease and Use Agreement between the Port of Corpus Christi Authority and the Nueces River Authority for Harbor Island, and any amendments.",
        "Records of rent paid and rent owed under that lease.",
        "Notices about deadlines under that lease, including the 25 million gallons per day water purchase commitment, and any extensions."
      ]
    },
    twdb: {
      name: "Texas Water Development Board",
      email: "publicinfo@twdb.texas.gov",
      portal: "https://twdb.justfoia.com/publicportal/",
      help: 'Email: publicinfo@twdb.texas.gov, listed on the <a href="https://www.twdb.texas.gov/home/open_records.asp" rel="noopener">Texas Water Development Board open records page</a>.',
      subject: "Public Information Act request: Nueces River Authority Harbor Island / STOW grant",
      items: [
        "Records about the Texas Water Development Board grant related to the Nueces River Authority Harbor Island / South Texas Offshore Water project.",
        "Correspondence with the Nueces River Authority about that project."
      ]
    }
  };

  function current() { return agencies[agency.value]; }

  function renderChoices() {
    var a = current();
    choices.innerHTML = "";
    a.items.forEach(function (item, i) {
      var label = document.createElement("label");
      var box = document.createElement("input");
      box.type = "checkbox";
      box.name = "rr-item";
      box.value = item;
      box.checked = true;
      box.id = "rr-item-" + i;
      var span = document.createElement("span");
      span.textContent = item;
      label.appendChild(box);
      label.appendChild(span);
      choices.appendChild(label);
    });
    help.innerHTML = a.help;
    if (a.email) {
      send.hidden = false;
    } else {
      send.hidden = true;
    }
    if (a.portal) {
      portal.hidden = false;
      portal.href = a.portal;
    } else {
      portal.hidden = true;
    }
    status.textContent = "";
    error.hidden = true;
    update();
  }

  function selectedItems() {
    var items = Array.prototype.map.call(choices.querySelectorAll("input:checked"), function (el) { return el.value; });
    var more = extra.value.trim();
    if (more) items.push(more);
    return items;
  }

  function letter() {
    var a = current();
    var items = selectedItems();
    var list = items.map(function (item, i) { return (i + 1) + ". " + item; }).join("\n");
    var who = nameEl.value.trim() || "[Your name]";
    var mail = emailEl.value.trim() || "[Your email]";
    return "Public Information Officer\n" + a.name + "\n\n" +
      "Subject: " + a.subject + "\n\n" +
      "I am requesting copies of the following existing records under the Texas Public Information Act, Texas Government Code Chapter 552:\n\n" +
      (list || "[Choose or describe the records you want.]") + "\n\n" +
      "Please provide the records electronically. If there will be a charge, please send me an estimate before proceeding. If any record is withheld, please identify the exception relied on.\n\n" +
      "Sincerely,\n" + who + "\n" + mail;
  }

  function update() {
    var text = letter();
    preview.value = text;
    var a = current();
    if (a.email) {
      send.href = "mailto:" + a.email + "?subject=" + encodeURIComponent(a.subject) + "&body=" + encodeURIComponent(text);
    }
  }

  function ready() {
    var name = nameEl.value.trim();
    var mail = emailEl.value.trim();
    var okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail);
    if (!name || !okEmail || !selectedItems().length) {
      error.hidden = false;
      error.textContent = "Enter your name and email, and choose or describe at least one record.";
      return false;
    }
    error.hidden = true;
    return true;
  }

  agency.addEventListener("change", renderChoices);
  form.addEventListener("input", update);
  form.addEventListener("submit", function (e) { e.preventDefault(); });
  send.addEventListener("click", function (e) {
    if (!ready()) {
      e.preventDefault();
      return;
    }
    update();
    status.textContent = "Your email app should open with this request. Review it, then send it yourself.";
  });
  copy.addEventListener("click", function () {
    if (!ready()) return;
    update();
    var text = preview.value;
    function done() { status.textContent = "Request copied."; }
    function fallback() {
      preview.focus();
      preview.select();
      try {
        document.execCommand("copy");
        done();
      } catch (err) {
        status.textContent = "Select the request text and copy it.";
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else {
      fallback();
    }
  });
  renderChoices();
})();
