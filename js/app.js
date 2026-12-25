(function () {
  var LANGS = ["pl", "de", "ua"];
  var state = {
    lang: "pl",
    country: "all",
    category: "all"
  };

  function t(key) {
    return (window.NK_I18N[state.lang] && window.NK_I18N[state.lang][key]) || window.NK_I18N.pl[key] || key;
  }

  function loc(map) {
    if (!map) return "";
    return map[state.lang] || map.pl || "";
  }

  function readLang() {
    var saved = localStorage.getItem("nk-lang");
    return LANGS.indexOf(saved) >= 0 ? saved : "pl";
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
      privacy: "metaPrivacyDesc"
    }[page];
    return { title: title, desc: desc };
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
    var keys = metaKeys();
    document.title = t(keys.title);
    var desc = document.querySelector('meta[name="description"]');
    if (desc && keys.desc) desc.setAttribute("content", t(keys.desc));
    document.querySelectorAll(".lang button").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-lang") === state.lang ? "true" : "false");
    });
    fillConfig();
    fillPrivacy();
    renderFilters();
    renderVacancies();
    fillFormOptions();
    refreshErrors();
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
        ["Administrator", "Administratorem danych, które mogą być przekazane w przyszłości przez formularz lub e-mail, jest NORDKRAFT. Adres Warszawa, Polska jest adresem demonstracyjnym."],
        ["Stan obecny serwisu", "Formularz zgłoszeniowy nie jest połączony z serwerem. Po poprawnym wypełnieniu przeglądarka pokazuje komunikat demonstracyjny. Dane z formularza nie są wysyłane ani zapisywane przez NORDKRAFT w tej wersji strony."],
        ["Dane przechowywane lokalnie", "Wybór języka może zostać zapisany w pamięci przeglądarki (localStorage), aby zachować ustawienie przy kolejnej wizycie. Tego wpisu nie wysyłamy na serwer."],
        ["Kontakt e-mail i telefon", "Wiadomość wysłana na kontakt@nordkraft.pl lub połączenie pod numer demonstracyjny zależy od Twojego programu pocztowego lub telefonu. Jeśli skrzynka zostanie uruchomiona, dane z wiadomości będą przetwarzane wyłącznie w celu odpowiedzi na zapytanie."],
        ["Podstawa i cele", "Po uruchomieniu prawdziwego formularza dane będą potrzebne do obsługi zgłoszenia, kontaktu z kandydatem i dopasowania oferty. Podstawą będzie zgoda oraz działania przed zawarciem umowy."],
        ["Prawa osoby", "Osoba, której dane dotyczą, ma prawo dostępu, sprostowania, usunięcia, ograniczenia przetwarzania, przenoszenia, sprzeciwu oraz cofnięcia zgody, a także skargi do Prezesa UODO."],
        ["Okres i odbiorcy", "Po uruchomieniu obsługi zgłoszeń dane będą przechowywane tak długo, jak wymaga tego kontakt rekrutacyjny, a następnie usuwane lub archiwizowane zgodnie z przepisami. Odbiorcami mogą być wyłącznie podmioty niezbędne do obsługi zgłoszenia, w tym przyszły pracodawca — po uzgodnieniu z kandydatem."],
        ["Zmiany", "Ta polityka opisuje wersję demonstracyjną serwisu. Przed podłączeniem formularza treść zostanie uzupełniona o rzeczywiste dane administratora i procesora."]
      ],
      de: [
        ["Verantwortlicher", "Verantwortlich für Daten, die künftig über das Formular oder per E-Mail übermittelt werden können, ist NORDKRAFT. Die Adresse Warschau, Polen ist eine Demonstrationsadresse."],
        ["Aktueller Stand der Website", "Das Bewerbungsformular ist nicht mit einem Server verbunden. Nach korrektem Ausfüllen zeigt der Browser einen Demo-Hinweis. Formulardaten werden in dieser Version weder gesendet noch von NORDKRAFT gespeichert."],
        ["Lokal gespeicherte Daten", "Die Sprachwahl kann im Browser (localStorage) gespeichert werden, damit die Einstellung beim nächsten Besuch erhalten bleibt. Dieser Eintrag wird nicht an einen Server gesendet."],
        ["E-Mail und Telefon", "Eine Nachricht an kontakt@nordkraft.pl oder ein Anruf unter der Platzhalternummer hängt von Ihrem Mailprogramm oder Telefon ab. Wenn das Postfach in Betrieb geht, werden Nachrichtendaten nur zur Beantwortung der Anfrage verarbeitet."],
        ["Rechtsgrundlage und Zwecke", "Nach dem Anschluss eines echten Formulars werden Daten zur Bearbeitung der Anfrage, zum Kontakt mit dem Kandidaten und zur Passung einer Stelle benötigt. Grundlage sind die Einwilligung und vorvertragliche Maßnahmen."],
        ["Rechte der betroffenen Person", "Betroffene Personen haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung, Datenübertragbarkeit, Widerspruch und Widerruf der Einwilligung sowie auf Beschwerde bei einer Aufsichtsbehörde."],
        ["Dauer und Empfänger", "Nach dem Start der Bearbeitung werden Daten so lange gespeichert, wie es der Recruiting-Kontakt erfordert, und danach gelöscht oder nach den Vorschriften archiviert. Empfänger können nur Stellen sein, die für die Bearbeitung nötig sind, einschließlich eines künftigen Arbeitgebers — nach Abstimmung mit dem Kandidaten."],
        ["Änderungen", "Diese Erklärung beschreibt die Demoversion der Website. Vor dem Anschluss des Formulars wird der Text um die tatsächlichen Angaben zu Verantwortlichem und Auftragsverarbeiter ergänzt."]
      ],
      ua: [
        ["Володілець", "Володільцем даних, які в майбутньому можуть бути передані через форму або електронну пошту, є NORDKRAFT. Адреса Варшава, Польща є демонстраційною."],
        ["Поточний стан сайту", "Форма заявки не підключена до сервера. Після коректного заповнення браузер показує демонстраційне повідомлення. Дані форми в цій версії не надсилаються і не зберігаються NORDKRAFT."],
        ["Локально збережені дані", "Вибір мови може зберігатися в браузері (localStorage), щоб налаштування збереглося під час наступного візиту. Цей запис не надсилається на сервер."],
        ["Електронна пошта і телефон", "Лист на kontakt@nordkraft.pl або дзвінок на демонстраційний номер залежить від вашої поштової програми чи телефона. Якщо скриньку буде запущено, дані листа оброблятимуться лише для відповіді на запит."],
        ["Підстава і цілі", "Після підключення справжньої форми дані будуть потрібні для опрацювання заявки, контакту з кандидатом і підбору пропозиції. Підставою будуть згода та дії перед укладенням договору."],
        ["Права особи", "Особа, якої стосуються дані, має право на доступ, виправлення, видалення, обмеження обробки, перенесення, заперечення, відкликання згоди та скаргу до наглядового органу."],
        ["Строк і одержувачі", "Після запуску опрацювання заявок дані зберігатимуться стільки, скільки потрібно для рекрутингового контакту, а потім видалятимуться або архівуватимуться згідно з правилами. Одержувачами можуть бути лише суб’єкти, необхідні для опрацювання заявки, зокрема майбутній роботодавець — після узгодження з кандидатом."],
        ["Зміни", "Ця політика описує демонстраційну версію сайту. Перед підключенням форми текст буде доповнено справжніми даними володільця та обробника."]
      ]
    };
    return (copy[lang] || copy.pl).map(function (pair) {
      return "<h2>" + pair[0] + "</h2><p>" + pair[1] + "</p>";
    }).join("");
  }

  function renderFilters() {
    var country = document.getElementById("filter-country");
    var category = document.getElementById("filter-category");
    if (!country || !category) return;
    var countries = usedValues("country");
    var categories = usedValues("category");
    country.innerHTML = optionHtml("all", t("filterAll")) + countries.map(function (id) {
      return optionHtml(id, loc(window.NK_COUNTRIES[id]));
    }).join("");
    category.innerHTML = optionHtml("all", t("filterAll")) + categories.map(function (id) {
      return optionHtml(id, loc(window.NK_CATEGORIES[id]));
    }).join("");
    country.value = state.country;
    category.value = state.category;
  }

  function optionHtml(value, label) {
    return '<option value="' + value + '">' + label + "</option>";
  }

  function usedValues(key) {
    var seen = [];
    window.NK_VACANCIES.forEach(function (job) {
      if (seen.indexOf(job[key]) < 0) seen.push(job[key]);
    });
    return seen;
  }

  function filteredJobs() {
    return window.NK_VACANCIES.filter(function (job) {
      var countryOk = state.country === "all" || job.country === state.country;
      var catOk = state.category === "all" || job.category === state.category;
      return countryOk && catOk;
    });
  }

  function cardHtml(job) {
    return (
      '<article class="vacancy">' +
        '<img src="' + job.image + '" alt="">' +
        '<div class="vacancy-body">' +
          '<div class="vacancy-meta">' +
            '<span class="badge">' + t("exampleBadge") + "</span>" +
            '<span class="badge">' + loc(window.NK_COUNTRIES[job.country]) + "</span>" +
            '<span class="badge">' + loc(window.NK_CATEGORIES[job.category]) + "</span>" +
          "</div>" +
          "<h3>" + loc(job.title) + "</h3>" +
          "<p>" + loc(job.description) + "</p>" +
          '<button class="btn btn-outline" type="button" data-open="' + job.id + '">' + t("details") + "</button>" +
          '<a class="btn btn-primary" href="contact.html?vacancy=' + encodeURIComponent(job.id) + '">' + t("apply") + "</a>" +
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
      full.innerHTML = jobs.length ? jobs.map(cardHtml).join("") : '<p class="notice">' + t("noResults") + "</p>";
    }
  }

  function openModal(id) {
    var job = window.NK_VACANCIES.find(function (item) { return item.id === id; });
    var modal = document.getElementById("vacancy-modal");
    if (!job || !modal) return;
    document.getElementById("modal-title").textContent = loc(job.title);
    document.getElementById("modal-body").innerHTML =
      '<p><span class="badge">' + t("exampleBadge") + "</span></p>" +
      "<p>" + loc(job.description) + "</p>" +
      "<p><strong>" + loc(window.NK_COUNTRIES[job.country]) + "</strong> · " + loc(window.NK_CATEGORIES[job.category]) + "</p>" +
      "<h3>" + t("requirements") + "</h3><ul>" + locList(job.requirements) + "</ul>" +
      "<h3>" + t("conditions") + "</h3><ul>" + locList(job.conditions) + "</ul>" +
      '<p><a class="btn btn-primary" href="contact.html?vacancy=' + encodeURIComponent(job.id) + '">' + t("apply") + "</a></p>";
    modal.hidden = false;
    document.getElementById("modal-close").focus();
  }

  function locList(map) {
    var items = (map && (map[state.lang] || map.pl)) || [];
    return items.map(function (item) { return "<li>" + item + "</li>"; }).join("");
  }

  function closeModal() {
    var modal = document.getElementById("vacancy-modal");
    if (modal) modal.hidden = true;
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
      return optionHtml(job.id, loc(job.title) + " — " + t("exampleBadge"));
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

  function refreshErrors() {
    var form = document.getElementById("apply-form");
    if (!form || !form.dataset.tried) return;
    validateForm();
    var notice = document.getElementById("form-notice");
    if (notice && !notice.hidden) notice.textContent = t("demoSubmit");
  }

  function bind() {
    document.querySelectorAll(".lang button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.lang = btn.getAttribute("data-lang");
        localStorage.setItem("nk-lang", state.lang);
        applyText();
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
    if (country) country.addEventListener("change", function () {
      state.country = country.value;
      renderVacancies();
    });
    if (category) category.addEventListener("change", function () {
      state.category = category.value;
      renderVacancies();
    });
    var reset = document.getElementById("filter-reset");
    if (reset) reset.addEventListener("click", function () {
      state.country = "all";
      state.category = "all";
      renderFilters();
      renderVacancies();
    });
    document.addEventListener("click", function (event) {
      var open = event.target.closest("[data-open]");
      if (open) openModal(open.getAttribute("data-open"));
      if (event.target.id === "modal-close" || event.target.id === "vacancy-modal") closeModal();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeModal();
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
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        form.dataset.tried = "1";
        var notice = document.getElementById("form-notice");
        if (validateForm()) {
          notice.hidden = false;
          notice.textContent = t("demoSubmit");
          notice.focus();
        } else if (notice) {
          notice.hidden = true;
        }
      });
    }
  }

  state.lang = readLang();
  bind();
  applyText();
})();
