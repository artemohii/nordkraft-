(function () {
  var LANGS = ["pl", "de", "ua"];
  var HREFLANG = { pl: "pl", de: "de", ua: "uk" };
  var state = {
    lang: "pl",
    country: "all",
    category: "all",
    employmentType: "all"
  };
  var formStarted = Date.now();
  var lastFocus = null;

  function t(key) {
    return (window.NK_I18N[state.lang] && window.NK_I18N[state.lang][key]) || window.NK_I18N.pl[key] || key;
  }

  function loc(map) {
    if (!map) return "";
    return map[state.lang] || map.pl || "";
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function pageFile() {
    var file = location.pathname.split("/").pop();
    return file || "index.html";
  }

  function langFromUrl() {
    var value = new URLSearchParams(location.search).get("lang");
    return LANGS.indexOf(value) >= 0 ? value : "";
  }

  function readLang() {
    var fromUrl = langFromUrl();
    if (fromUrl) return fromUrl;
    var saved = localStorage.getItem("nk-lang");
    return LANGS.indexOf(saved) >= 0 ? saved : "pl";
  }

  function writeLangUrl(lang) {
    var url = new URL(location.href);
    url.searchParams.set("lang", lang);
    history.replaceState(null, "", url.pathname + url.search + url.hash);
  }

  function pageId() {
    return document.body.getAttribute("data-page") || "home";
  }

  function metaKeys() {
    var page = pageId();
    var title = {
      home: "metaHomeTitle",
      about: "metaAboutTitle",
      vacancies: "metaVacTitle",
      why: "metaWhyTitle",
      how: "metaHowTitle",
      contact: "metaContactTitle",
      privacy: "metaPrivacyTitle",
      notfound: "meta404Title"
    }[page] || "metaHomeTitle";
    var desc = {
      home: "metaHomeDesc",
      about: "metaAboutDesc",
      vacancies: "metaVacDesc",
      why: "metaWhyDesc",
      how: "metaHowDesc",
      contact: "metaContactDesc",
      privacy: "metaPrivacyDesc",
      notfound: "meta404Desc"
    }[page];
    return { title: title, desc: desc };
  }

  function setMeta(selector, attr, value) {
    var node = document.querySelector(selector);
    if (node && value) node.setAttribute(attr, value);
  }

  function applyText() {
    document.documentElement.lang = t("htmlLang");
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = t(el.getAttribute("data-i18n"));
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      el.setAttribute("placeholder", t(el.getAttribute("data-i18n-placeholder")));
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      el.setAttribute("aria-label", t(el.getAttribute("data-i18n-aria")));
    });
    document.querySelectorAll("[data-i18n-alt]").forEach(function (el) {
      el.setAttribute("alt", t(el.getAttribute("data-i18n-alt")));
    });
    var keys = metaKeys();
    var title = t(keys.title);
    var desc = keys.desc ? t(keys.desc) : "";
    document.title = title;
    setMeta('meta[name="description"]', "content", desc);
    setMeta('meta[property="og:title"]', "content", title);
    setMeta('meta[property="og:description"]', "content", desc);
    setMeta('meta[name="twitter:title"]', "content", title);
    setMeta('meta[name="twitter:description"]', "content", desc);
    setMeta('meta[property="og:locale"]', "content", t("ogLocale"));
    document.querySelectorAll(".lang a, .lang button").forEach(function (el) {
      var active = el.getAttribute("data-lang") === state.lang;
      if (el.tagName === "A") {
        if (active) el.setAttribute("aria-current", "true");
        else el.removeAttribute("aria-current");
      } else {
        el.setAttribute("aria-pressed", active ? "true" : "false");
      }
    });
    fillConfig();
    fillPrivacy();
    renderFilters();
    renderVacancies();
    fillFormOptions();
    refreshErrors();
    syncLangLinks();
  }

  function syncLangLinks() {
    var file = pageFile();
    var vacancy = new URLSearchParams(location.search).get("vacancy");
    document.querySelectorAll(".lang a[data-lang]").forEach(function (link) {
      var params = new URLSearchParams();
      params.set("lang", link.getAttribute("data-lang"));
      if (vacancy) params.set("vacancy", vacancy);
      link.setAttribute("href", file + "?" + params.toString());
      link.setAttribute("hreflang", HREFLANG[link.getAttribute("data-lang")] || "pl");
    });
  }

  function fillConfig() {
    var cfg = window.NK_CONFIG;
    document.querySelectorAll("[data-config='email']").forEach(function (el) {
      el.textContent = cfg.email;
      if (el.tagName === "A") el.setAttribute("href", "mailto:" + cfg.email);
    });
    document.querySelectorAll("[data-config='phone']").forEach(function (el) {
      el.textContent = cfg.phoneDisplay;
      if (el.tagName === "A") el.setAttribute("href", "tel:" + cfg.phoneTel);
    });
    document.querySelectorAll("[data-config='address']").forEach(function (el) {
      el.textContent = loc(cfg.address);
    });
    document.querySelectorAll("[data-mailto]").forEach(function (el) {
      el.setAttribute("href", "mailto:" + cfg.email);
    });
    document.querySelectorAll("[data-tel]").forEach(function (el) {
      el.setAttribute("href", "tel:" + cfg.phoneTel);
    });
  }

  function fillPrivacy() {
    var box = document.getElementById("privacy-body");
    if (!box) return;
    box.innerHTML = privacyHtml(state.lang);
  }

  function privacyHtml(lang) {
    var copy = {
      pl: [
        ["Administrator", "Administratorem danych, które mogą być przekazane przez formularz lub e-mail, jest NORDKRAFT. Nie podano numeru rejestrowego, pełnej nazwy prawnej ani inspektora ochrony danych, więc tych danych tu nie ma. Adres Warszawa, Polska jest adresem demonstracyjnym."],
        ["Stan obecny serwisu", "Formularz zgłoszeniowy nie jest połączony z serwerem. GitHub Pages nie przyjmuje zgłoszeń. Po poprawnym wypełnieniu przeglądarka pokazuje komunikat, że zgłoszenie nie zostało wysłane. Dane z formularza nie są wysyłane ani zapisywane przez tę stronę."],
        ["Jakie dane obejmuje formularz", "Formularz pyta o imię i nazwisko, telefon, e-mail, interesującą ofertę, kraj zatrudnienia, preferowany język, wiadomość i zgodę. Te dane zostają w przeglądarce osoby wypełniającej, dopóki formularz nie zostanie podłączony do prawdziwego odbiorcy."],
        ["Ochrona przed spamem", "Formularz ma ukryte pole przeciw botom i sprawdza, czy zgłoszenie nie zostało wysłane natychmiast po otwarciu strony. Te mechanizmy nie przekazują danych kandydatów."],
        ["Dane przechowywane lokalnie", "Wybór języka jest zapisany w adresie strony (?lang=) i może zostać zapamiętany w przeglądarce (localStorage). Tego wpisu nie wysyłamy na serwer. Dane z formularza nie są zapisywane w localStorage."],
        ["Kontakt e-mail i telefon", "Wiadomość wysłana na kontakt@nordkraft.pl zależy od programu pocztowego. Numer +48 XXX XXX XXX jest demonstracyjny. Jeśli skrzynka zostanie uruchomiona, dane z wiadomości będą przetwarzane w celu odpowiedzi i obsługi rekrutacji."],
        ["Podstawa i cele", "Po podłączeniu prawdziwego formularza dane będą potrzebne do obsługi zgłoszenia, kontaktu z kandydatem i dopasowania oferty. Podstawą będzie zgoda oraz działania przed zawarciem umowy."],
        ["Prawa osoby", "Osoba, której dane dotyczą, ma prawo dostępu, sprostowania, usunięcia, ograniczenia przetwarzania, przenoszenia, sprzeciwu oraz cofnięcia zgody, a także skargi do Prezesa UODO."],
        ["Okres i odbiorcy", "Po uruchomieniu obsługi zgłoszeń dane będą przechowywane tak długo, jak wymaga tego kontakt rekrutacyjny, a następnie usuwane. Odbiorcą może być przyszły pracodawca wyłącznie po uzgodnieniu z kandydatem."],
        ["Zmiany", "Przed podłączeniem formularza trzeba uzupełnić rzeczywiste dane administratora. Nie wymyślamy tu brakujących danych rejestrowych."]
      ],
      de: [
        ["Verantwortlicher", "Verantwortlich für Daten, die über das Formular oder per E-Mail übermittelt werden können, ist NORDKRAFT. Eine Registernummer, ein vollständiger Rechtsname und ein Datenschutzbeauftragter wurden nicht angegeben und stehen deshalb nicht auf dieser Seite. Die Adresse Warschau, Polen ist eine Demonstrationsadresse."],
        ["Aktueller Stand der Website", "Das Bewerbungsformular ist nicht mit einem Server verbunden. GitHub Pages nimmt keine Formularsendungen an. Nach korrektem Ausfüllen zeigt der Browser, dass die Anfrage nicht gesendet wurde. Formulardaten werden von dieser Website weder gesendet noch gespeichert."],
        ["Welche Daten das Formular abfragt", "Das Formular fragt nach Name, Telefon, E-Mail, gewünschter Stelle, Einsatzland, bevorzugter Sprache, Nachricht und Einwilligung. Diese Daten bleiben im Browser der ausfüllenden Person, solange das Formular nicht an einen echten Empfänger angebunden ist."],
        ["Spamschutz", "Das Formular hat ein verborgenes Feld gegen Bots und prüft, ob die Anfrage nicht sofort nach dem Öffnen abgeschickt wurde. Diese Prüfung übermittelt keine Kandidatendaten."],
        ["Lokal gespeicherte Daten", "Die Sprachwahl steht in der Adresse (?lang=) und kann im Browser (localStorage) gespeichert werden. Dieser Eintrag wird nicht an einen Server gesendet. Formulardaten werden nicht in localStorage gespeichert."],
        ["E-Mail und Telefon", "Eine Nachricht an kontakt@nordkraft.pl hängt vom Mailprogramm ab. Die Nummer +48 XXX XXX XXX ist ein Platzhalter. Wenn das Postfach in Betrieb geht, werden Nachrichtendaten zur Antwort und zur Recruiting-Bearbeitung verwendet."],
        ["Rechtsgrundlage und Zwecke", "Nach dem Anschluss eines echten Formulars werden Daten zur Bearbeitung der Anfrage, zum Kontakt mit dem Kandidaten und zur Passung einer Stelle benötigt. Grundlage sind die Einwilligung und vorvertragliche Maßnahmen."],
        ["Rechte der betroffenen Person", "Betroffene Personen haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung, Datenübertragbarkeit, Widerspruch und Widerruf der Einwilligung sowie auf Beschwerde bei einer Aufsichtsbehörde."],
        ["Dauer und Empfänger", "Nach dem Start der Bearbeitung werden Daten so lange gespeichert, wie es der Recruiting-Kontakt erfordert, und danach gelöscht. Ein künftiger Arbeitgeber kann Empfänger sein, jedoch nur nach Abstimmung mit dem Kandidaten."],
        ["Änderungen", "Vor dem Anschluss des Formulars müssen die tatsächlichen Angaben zum Verantwortlichen ergänzt werden. Fehlende Registerdaten werden hier nicht erfunden."]
      ],
      ua: [
        ["Володілець", "Володільцем даних, які можуть бути передані через форму або електронну пошту, є NORDKRAFT. Реєстраційний номер, повна юридична назва та інспектор із захисту даних не були надані, тому їх тут немає. Адреса Варшава, Польща є демонстраційною."],
        ["Поточний стан сайту", "Форма заявки не підключена до сервера. GitHub Pages не приймає дані форми. Після коректного заповнення браузер показує, що заявку не надіслано. Дані форми цей сайт не надсилає і не зберігає."],
        ["Які дані запитує форма", "Форма запитує ім’я та прізвище, телефон, електронну пошту, вакансію, країну працевлаштування, бажану мову, повідомлення і згоду. Ці дані залишаються в браузері людини, яка заповнює форму, доки форму не підключать до справжнього отримувача."],
        ["Захист від спаму", "Форма має приховане поле проти ботів і перевіряє, що заявку не надіслано одразу після відкриття сторінки. Ця перевірка не передає дані кандидатів."],
        ["Локально збережені дані", "Вибір мови є в адресі сторінки (?lang=) і може зберігатися в браузері (localStorage). Цей запис не надсилається на сервер. Дані форми не зберігаються в localStorage."],
        ["Електронна пошта і телефон", "Лист на kontakt@nordkraft.pl залежить від поштової програми. Номер +48 XXX XXX XXX є демонстраційним. Якщо скриньку буде запущено, дані листа використовуватимуться для відповіді та опрацювання звернення."],
        ["Підстава і цілі", "Після підключення справжньої форми дані будуть потрібні для опрацювання заявки, контакту з кандидатом і підбору пропозиції. Підставою будуть згода та дії перед укладенням договору."],
        ["Права особи", "Особа, якої стосуються дані, має право на доступ, виправлення, видалення, обмеження обробки, перенесення, заперечення, відкликання згоди та скаргу до наглядового органу."],
        ["Строк і одержувачі", "Після запуску опрацювання заявок дані зберігатимуться стільки, скільки потрібно для рекрутингового контакту, а потім видалятимуться. Майбутній роботодавець може бути одержувачем лише після узгодження з кандидатом."],
        ["Зміни", "Перед підключенням форми потрібно додати справжні дані володільця. Відсутні реєстраційні дані тут не вигадуються."]
      ]
    };
    return (copy[lang] || copy.pl).map(function (pair) {
      return "<h2>" + escapeHtml(pair[0]) + "</h2><p>" + escapeHtml(pair[1]) + "</p>";
    }).join("");
  }

  function renderFilters() {
    var country = document.getElementById("filter-country");
    var category = document.getElementById("filter-category");
    var type = document.getElementById("filter-type");
    if (!country || !category) return;
    country.innerHTML = optionHtml("all", t("filterAll")) + usedValues("country").map(function (id) {
      return optionHtml(id, loc(window.NK_COUNTRIES[id]));
    }).join("");
    category.innerHTML = optionHtml("all", t("filterAll")) + usedValues("category").map(function (id) {
      return optionHtml(id, loc(window.NK_CATEGORIES[id]));
    }).join("");
    country.value = state.country;
    category.value = state.category;
    if (type) {
      type.innerHTML = optionHtml("all", t("filterAll")) + usedValues("employmentType").map(function (id) {
        return optionHtml(id, loc(window.NK_EMPLOYMENT_TYPES[id]));
      }).join("");
      type.value = state.employmentType;
    }
  }

  function optionHtml(value, label) {
    return '<option value="' + escapeHtml(value) + '">' + escapeHtml(label) + "</option>";
  }

  function usedValues(key) {
    var seen = [];
    window.NK_VACANCIES.forEach(function (job) {
      if (job[key] && seen.indexOf(job[key]) < 0) seen.push(job[key]);
    });
    return seen;
  }

  function filteredJobs() {
    return window.NK_VACANCIES.filter(function (job) {
      var countryOk = state.country === "all" || job.country === state.country;
      var catOk = state.category === "all" || job.category === state.category;
      var typeOk = state.employmentType === "all" || job.employmentType === state.employmentType;
      return countryOk && catOk && typeOk;
    });
  }

  function exampleBadge(job) {
    return job.example ? '<span class="badge">' + escapeHtml(t("exampleBadge")) + "</span>" : "";
  }

  function cardHtml(job) {
    var reqs = (job.requirements && (job.requirements[state.lang] || job.requirements.pl)) || [];
    return (
      '<article class="vacancy">' +
        '<img src="' + escapeHtml(job.image) + '" alt="' + escapeHtml(loc(job.title)) + '" width="1400" height="934" loading="lazy" decoding="async">' +
        '<div class="vacancy-body">' +
          '<div class="vacancy-meta">' +
            exampleBadge(job) +
            '<span class="badge">' + escapeHtml(loc(window.NK_COUNTRIES[job.country])) + "</span>" +
            '<span class="badge">' + escapeHtml(loc(window.NK_CATEGORIES[job.category])) + "</span>" +
            '<span class="badge">' + escapeHtml(loc(window.NK_EMPLOYMENT_TYPES[job.employmentType])) + "</span>" +
          "</div>" +
          "<h3>" + escapeHtml(loc(job.title)) + "</h3>" +
          "<p>" + escapeHtml(loc(job.description)) + "</p>" +
          '<ul class="vacancy-facts">' +
            "<li><strong>" + escapeHtml(t("salaryLabel")) + ":</strong> " + escapeHtml(loc(job.salary)) + "</li>" +
            "<li><strong>" + escapeHtml(t("employmentLabel")) + ":</strong> " + escapeHtml(loc(window.NK_EMPLOYMENT_TYPES[job.employmentType])) + "</li>" +
            "<li><strong>" + escapeHtml(t("requirements")) + ":</strong> " + escapeHtml(reqs[0] || "") + "</li>" +
          "</ul>" +
          '<button class="btn btn-outline" type="button" data-open="' + escapeHtml(job.id) + '">' + escapeHtml(t("details")) + "</button>" +
          '<a class="btn btn-primary" href="contact.html?vacancy=' + encodeURIComponent(job.id) + "&lang=" + encodeURIComponent(state.lang) + '">' + escapeHtml(t("apply")) + "</a>" +
        "</div>" +
      "</article>"
    );
  }

  function renderVacancies() {
    var full = document.getElementById("vacancy-list");
    var preview = document.getElementById("vacancy-preview");
    if (preview) {
      preview.innerHTML = window.NK_VACANCIES.slice(0, 3).map(cardHtml).join("");
    }
    if (full) {
      var jobs = filteredJobs();
      full.innerHTML = jobs.length ? jobs.map(cardHtml).join("") : '<p class="notice">' + escapeHtml(t("noResults")) + "</p>";
    }
  }

  function focusable(root) {
    return Array.prototype.slice.call(root.querySelectorAll('a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'));
  }

  function openModal(id) {
    var job = window.NK_VACANCIES.find(function (item) { return item.id === id; });
    var modal = document.getElementById("vacancy-modal");
    if (!job || !modal) return;
    lastFocus = document.activeElement;
    var reqs = (job.requirements && (job.requirements[state.lang] || job.requirements.pl)) || [];
    document.getElementById("modal-title").textContent = loc(job.title);
    document.getElementById("modal-body").innerHTML =
      "<p>" + exampleBadge(job) + "</p>" +
      "<p>" + escapeHtml(loc(job.description)) + "</p>" +
      "<p><strong>" + escapeHtml(loc(window.NK_COUNTRIES[job.country])) + "</strong> · " +
        escapeHtml(loc(window.NK_CATEGORIES[job.category])) + " · " +
        escapeHtml(loc(window.NK_EMPLOYMENT_TYPES[job.employmentType])) + "</p>" +
      "<p><strong>" + escapeHtml(t("salaryLabel")) + ":</strong> " + escapeHtml(loc(job.salary)) + "</p>" +
      "<h3>" + escapeHtml(t("requirements")) + "</h3><ul>" + reqs.map(function (item) {
        return "<li>" + escapeHtml(item) + "</li>";
      }).join("") + "</ul>" +
      "<h3>" + escapeHtml(t("conditions")) + "</h3><ul>" + locList(job.conditions) + "</ul>" +
      '<p><a class="btn btn-primary" href="contact.html?vacancy=' + encodeURIComponent(job.id) + "&lang=" + encodeURIComponent(state.lang) + '">' + escapeHtml(t("apply")) + "</a></p>";
    modal.hidden = false;
    document.getElementById("modal-close").focus();
  }

  function locList(map) {
    var items = (map && (map[state.lang] || map.pl)) || [];
    return items.map(function (item) { return "<li>" + escapeHtml(item) + "</li>"; }).join("");
  }

  function closeModal() {
    var modal = document.getElementById("vacancy-modal");
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function fillFormOptions() {
    var vacancy = document.getElementById("field-vacancy");
    var country = document.getElementById("field-country");
    var lang = document.getElementById("field-lang");
    if (!vacancy || !country || !lang) return;
    var selectedVacancy = vacancy.value || new URLSearchParams(location.search).get("vacancy") || "";
    var selectedCountry = country.value || "";
    var selectedLang = lang.value || state.lang;
    vacancy.innerHTML = window.NK_VACANCIES.map(function (job) {
      var label = loc(job.title) + (job.example ? " — " + t("exampleBadge") : "");
      return optionHtml(job.id, label);
    }).join("") + optionHtml("other", t("vacancyOther"));
    country.innerHTML = Object.keys(window.NK_COUNTRIES).map(function (id) {
      return optionHtml(id, loc(window.NK_COUNTRIES[id]));
    }).join("");
    lang.innerHTML = optionHtml("pl", t("langPl")) + optionHtml("de", t("langDe")) + optionHtml("ua", t("langUa"));
    if (selectedVacancy) vacancy.value = selectedVacancy;
    if (!vacancy.value) vacancy.value = "other";
    if (selectedCountry) country.value = selectedCountry;
    lang.value = selectedLang;
  }

  function showError(id, message) {
    var field = document.getElementById(id);
    var err = document.getElementById(id + "-error");
    if (!field || !err) return false;
    var invalid = Boolean(message);
    field.setAttribute("aria-invalid", invalid ? "true" : "false");
    err.textContent = message || "";
    return !invalid;
  }

  function validateForm() {
    var ok = true;
    var name = document.getElementById("field-name");
    var phone = document.getElementById("field-phone");
    var email = document.getElementById("field-email");
    var message = document.getElementById("field-message");
    var consent = document.getElementById("field-consent");
    ok = showError("field-name", name.value.trim() ? "" : t("errRequired")) && ok;
    var phoneValue = phone.value.trim();
    var phoneDigits = phoneValue.replace(/\D/g, "");
    var phoneOk = phoneDigits.length >= 7 && /^[+0-9 ()-]+$/.test(phoneValue);
    ok = showError("field-phone", !phoneValue ? t("errPhone") : phoneOk ? "" : t("errPhoneInvalid")) && ok;
    var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
    ok = showError("field-email", email.value.trim() ? (emailOk ? "" : t("errEmail")) : t("errRequired")) && ok;
    ok = showError("field-vacancy", document.getElementById("field-vacancy").value ? "" : t("errRequired")) && ok;
    ok = showError("field-country", document.getElementById("field-country").value ? "" : t("errRequired")) && ok;
    ok = showError("field-lang", document.getElementById("field-lang").value ? "" : t("errRequired")) && ok;
    ok = showError("field-message", message.value.trim() ? "" : t("errRequired")) && ok;
    ok = showError("field-consent", consent.checked ? "" : t("errConsent")) && ok;
    return ok;
  }

  function showNotice(message) {
    var notice = document.getElementById("form-notice");
    if (!notice) return;
    notice.hidden = false;
    notice.textContent = message;
    notice.focus();
  }

  function refreshErrors() {
    var form = document.getElementById("apply-form");
    if (!form || !form.dataset.tried) return;
    validateForm();
    var notice = document.getElementById("form-notice");
    if (notice && !notice.hidden && notice.dataset.kind === "demo") notice.textContent = t("demoSubmit");
  }

  function formPayload() {
    return {
      name: document.getElementById("field-name").value.trim(),
      phone: document.getElementById("field-phone").value.trim(),
      email: document.getElementById("field-email").value.trim(),
      vacancy: document.getElementById("field-vacancy").value,
      country: document.getElementById("field-country").value,
      language: document.getElementById("field-lang").value,
      message: document.getElementById("field-message").value.trim(),
      consent: true
    };
  }

  function submitForm(form) {
    var notice = document.getElementById("form-notice");
    var honeypot = document.getElementById("field-website");
    form.dataset.tried = "1";
    if (honeypot && honeypot.value.trim()) {
      if (notice) notice.dataset.kind = "spam";
      showNotice(t("errSpam"));
      return;
    }
    if (!validateForm()) {
      if (notice) {
        notice.hidden = true;
        notice.dataset.kind = "";
      }
      var firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }
    var minMs = (window.NK_CONFIG.formMinSeconds || 3) * 1000;
    if (Date.now() - formStarted < minMs) {
      if (notice) notice.dataset.kind = "spam";
      showNotice(t("errTooFast"));
      return;
    }
    var endpoint = (window.NK_CONFIG.formEndpoint || "").trim();
    if (!endpoint) {
      if (notice) notice.dataset.kind = "demo";
      showNotice(t("demoSubmit"));
      return;
    }
    if (notice) notice.dataset.kind = "pending";
    showNotice(t("formSending"));
    fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(formPayload())
    }).then(function (response) {
      if (!response.ok) throw new Error("send-failed");
      if (notice) notice.dataset.kind = "sent";
      showNotice(t("formSent"));
      form.reset();
      fillFormOptions();
      formStarted = Date.now();
    }).catch(function () {
      if (notice) notice.dataset.kind = "failed";
      showNotice(t("formSendFailed"));
    });
  }

  function setLang(lang) {
    if (LANGS.indexOf(lang) < 0) return;
    state.lang = lang;
    localStorage.setItem("nk-lang", lang);
    writeLangUrl(lang);
    applyText();
  }

  function bind() {
    document.querySelectorAll(".lang a, .lang button").forEach(function (el) {
      el.addEventListener("click", function (event) {
        event.preventDefault();
        setLang(el.getAttribute("data-lang"));
      });
    });
    var toggle = document.querySelector(".menu-toggle");
    var panel = document.querySelector(".nav-panel");
    if (toggle && panel) {
      toggle.addEventListener("click", function () {
        var open = panel.classList.toggle("open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
      panel.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
          panel.classList.remove("open");
          toggle.setAttribute("aria-expanded", "false");
        });
      });
    }
    var country = document.getElementById("filter-country");
    var category = document.getElementById("filter-category");
    var type = document.getElementById("filter-type");
    if (country) country.addEventListener("change", function () {
      state.country = country.value;
      renderVacancies();
    });
    if (category) category.addEventListener("change", function () {
      state.category = category.value;
      renderVacancies();
    });
    if (type) type.addEventListener("change", function () {
      state.employmentType = type.value;
      renderVacancies();
    });
    var reset = document.getElementById("filter-reset");
    if (reset) reset.addEventListener("click", function () {
      state.country = "all";
      state.category = "all";
      state.employmentType = "all";
      renderFilters();
      renderVacancies();
    });
    document.addEventListener("click", function (event) {
      var open = event.target.closest("[data-open]");
      if (open) openModal(open.getAttribute("data-open"));
      if (event.target.id === "modal-close" || event.target.id === "vacancy-modal") closeModal();
    });
    document.addEventListener("keydown", function (event) {
      var modal = document.getElementById("vacancy-modal");
      if (event.key === "Escape") closeModal();
      if (!modal || modal.hidden || event.key !== "Tab") return;
      var items = focusable(modal);
      if (!items.length) return;
      var first = items[0];
      var last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
    var wa = document.getElementById("whatsapp-btn");
    if (wa) wa.addEventListener("click", function () {
      var note = document.getElementById("whatsapp-note");
      if (note) {
        note.hidden = false;
        note.textContent = t("whatsappDemo");
      }
    });
    var form = document.getElementById("apply-form");
    if (form) {
      formStarted = Date.now();
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        submitForm(form);
      });
    }
    var skip = document.querySelector("a.skip");
    if (skip) {
      skip.addEventListener("click", function (event) {
        var main = document.getElementById("main");
        if (!main) return;
        event.preventDefault();
        main.setAttribute("tabindex", "-1");
        main.focus();
      });
    }
  }

  state.lang = readLang();
  if (langFromUrl()) localStorage.setItem("nk-lang", state.lang);
  bind();
  applyText();
  if (!langFromUrl()) writeLangUrl(state.lang);
})();
