document.addEventListener("DOMContentLoaded", function () {
    quizdown.register(quizdownHighlight).register(quizdownKatex);

    const css = `
:host(.qd-dark) * {
  --quizdown-color-secondary: #2a3442 !important;
  --quizdown-color-text: #dde3ea !important;
}
:host(.qd-dark) { color: #dde3ea; }
:host(.qd-dark) button { background-color: #2a3442 !important; }
:host(.qd-dark) button:disabled { background-color: #1b222c !important; }
:host(.qd-dark) svg { fill: currentColor; }
:host(.qd-dark) .item .buttons button { color: inherit; }
:host(.qd-dark) code {
  background-color: #2a3442 !important;
  color: #dde3ea !important;
}
:host(.qd-dark) .hljs,
:host(.qd-dark) pre code.hljs {
  background: #1b222c !important;
  color: #dde3ea !important;
}
:host(.qd-dark) .hljs-comment,
:host(.qd-dark) .hljs-quote,
:host(.qd-dark) .hljs-meta { color: #8b949e !important; }
:host(.qd-dark) .hljs-keyword,
:host(.qd-dark) .hljs-selector-tag,
:host(.qd-dark) .hljs-subst { color: #ff7b72 !important; }
:host(.qd-dark) .hljs-number,
:host(.qd-dark) .hljs-literal,
:host(.qd-dark) .hljs-variable,
:host(.qd-dark) .hljs-template-variable,
:host(.qd-dark) .hljs-tag .hljs-attr { color: #79c0ff !important; }
:host(.qd-dark) .hljs-string,
:host(.qd-dark) .hljs-doctag { color: #a5d6ff !important; }
:host(.qd-dark) .hljs-title,
:host(.qd-dark) .hljs-section,
:host(.qd-dark) .hljs-selector-id { color: #d2a8ff !important; }
:host(.qd-dark) .hljs-type,
:host(.qd-dark) .hljs-class .hljs-title,
:host(.qd-dark) .hljs-built_in,
:host(.qd-dark) .hljs-builtin-name { color: #ffa657 !important; }
:host(.qd-dark) .hljs-tag,
:host(.qd-dark) .hljs-name,
:host(.qd-dark) .hljs-attribute,
:host(.qd-dark) .hljs-regexp,
:host(.qd-dark) .hljs-link { color: #7ee787 !important; }
:host(.qd-dark) .hljs-symbol,
:host(.qd-dark) .hljs-bullet { color: #f2cc60 !important; }
:host(.qd-dark) .hljs-deletion { background: #490202 !important; }
:host(.qd-dark) .hljs-addition { background: #04260f !important; }
/* Letters follow the order on screen, so they stay A, B, C when shuffled. */
:host(.qd-letters) .card fieldset { counter-reset: qd-letter; }
:host(.qd-letters) .card fieldset label { counter-increment: qd-letter; }
:host(.qd-letters) .card fieldset label > span::before {
  content: counter(qd-letter, upper-alpha) ". ";
  font-weight: 600;
}
.qd-check {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75em;
  flex-wrap: wrap;
  margin: 0.5em 0 0.25em;
}
.qd-check[hidden] { display: none; }
.qd-check-button {
  cursor: pointer;
  border: none;
  border-radius: 4px;
  padding: 0.4em 1em;
  font: inherit;
  color: var(--qd-check-text, white);
  background-color: var(--quizdown-color-primary, steelblue);
}
.qd-check-button:hover { filter: brightness(1.1); }
:host(.qd-dark) .qd-check-button {
  background-color: var(--quizdown-color-primary, steelblue) !important;
}
.qd-check-feedback { font-weight: 600; }
.qd-check-feedback.qd-correct { color: #2e7d32; }
.qd-check-feedback.qd-incorrect { color: #c62828; }
:host(.qd-dark) .qd-check-feedback.qd-correct { color: #81c784; }
:host(.qd-dark) .qd-check-feedback.qd-incorrect { color: #ef9a9a; }`;

    // Truthy unless explicitly turned off ("false", "no", "off", "0", false).
    function isOn(value) {
        if (value === undefined || value === null || value === "") return true;
        if (typeof value === "boolean") return value;
        return !/^(false|no|off|0)$/i.test(String(value).trim());
    }

    function firstDefined() {
        return Array.prototype.find.call(arguments, function (value) {
            return value !== undefined;
        });
    }

    // UI text for the languages quizdown-js itself supports.
    const strings = {
        en: { check: "Check answer", correct: "✅ Correct!", incorrect: "❌ Not quite. Try again.", select: "Select an answer first." },
        de: { check: "Antwort prüfen", correct: "✅ Richtig!", incorrect: "❌ Leider falsch. Versuchen Sie es noch einmal.", select: "Bitte wählen Sie zuerst eine Antwort aus." },
        fr: { check: "Vérifier la réponse", correct: "✅ Correct !", incorrect: "❌ Pas tout à fait. Réessayez.", select: "Choisissez d'abord une réponse." },
        es: { check: "Comprobar respuesta", correct: "✅ ¡Correcto!", incorrect: "❌ No exactamente. Inténtelo de nuevo.", select: "Seleccione primero una respuesta." }
    };

    // Same rule as quizdown-js: the quiz's `locale`, else the browser language.
    function getStrings(quiz) {
        const lang = String(quiz.config.locale || navigator.language || "en")
            .slice(0, 2).toLowerCase();
        return strings[lang] || strings.en;
    }

    // Black or white text, whichever contrasts more with the button color.
    function readableTextColor(cssColor) {
        const m = String(cssColor).match(/rgba?\(([^)]+)\)/);
        if (!m) return "white";
        const [r, g, b] = m[1].split(",").slice(0, 3).map(function (v) {
            const c = parseFloat(v) / 255;
            return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
        });
        const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        // Contrast with white is 1.05/(lum+0.05); with black, (lum+0.05)/0.05.
        return 1.05 / (lum + 0.05) >= (lum + 0.05) / 0.05 ? "white" : "black";
    }

    // Footer under each quiz. By default it reads "quizdown" (the library's
    // own footer, minus its version number) and links to quizdown-js.
    // `footer: some text` replaces it; `footer: false` hides it. A per-quiz
    // value overrides the document-level `quizdown: footer:` setting.
    function applyFooter(el, quiz) {
        const perQuiz = quiz ? quiz.config.footer : undefined;
        const value = perQuiz !== undefined ? perQuiz : el.dataset.footer;
        const hide = value === false || /^(false|no|off)$/i.test(String(value).trim());
        const text = (value === undefined || value === null || value === true || hide)
            ? null : String(value).trim() || null;
        const root = el.shadowRoot;

        // quizdown-js renders the footer after the app mounts, so re-apply
        // whenever the shadow DOM changes.
        function apply() {
            const footer = root.querySelector(".credits");
            if (!footer) return;
            if (hide) {
                footer.style.display = "none";
            } else if (text) {
                if (footer.textContent !== text) footer.textContent = text;
            } else {
                const link = footer.querySelector("a");
                if (link && link.textContent !== "quizdown") link.textContent = "quizdown";
            }
        }
        apply();
        new MutationObserver(apply).observe(root, { childList: true, subtree: true });
    }

    // The Svelte app keeps the parsed Quiz object as its `quiz` prop.
    function getQuiz(app) {
        if (!app || !app.$$ || !app.$$.props || !app.$$.ctx) return null;
        const quiz = app.$$.ctx[app.$$.props.quiz];
        return quiz && quiz.questions && quiz.index ? quiz : null;
    }

    function addCheckButton(el, quiz) {
        const root = el.shadowRoot;
        const t = getStrings(quiz);

        const bar = document.createElement("div");
        bar.className = "qd-check";
        const button = document.createElement("button");
        button.type = "button";
        button.className = "qd-check-button";
        button.textContent = t.check;
        const feedback = document.createElement("span");
        feedback.className = "qd-check-feedback";
        feedback.setAttribute("aria-live", "polite");
        bar.append(button, feedback);

        // Sit inside the card, just below the navigation row. Svelte
        // re-creates that row when navigating, so re-place the bar each time.
        function place() {
            const navRow = root.querySelector(".card .container > .row");
            if (navRow) {
                if (navRow.nextSibling !== bar) navRow.after(bar);
            } else if (!bar.isConnected) {
                (root.querySelector(".card") || root.firstElementChild).appendChild(bar);
            }
        }
        place();
        button.style.setProperty("--qd-check-text",
            readableTextColor(getComputedStyle(button).backgroundColor));
        new MutationObserver(place).observe(root, { childList: true, subtree: true });

        let checkedQuestion = null;
        let checkedSelection = null;
        let prompting = false;

        function clearFeedback() {
            checkedQuestion = null;
            checkedSelection = null;
            prompting = false;
            feedback.textContent = "";
            feedback.className = "qd-check-feedback";
        }

        function current() {
            let i = 0;
            quiz.index.subscribe(function (v) { i = v; })();
            return quiz.questions[i];
        }

        button.addEventListener("click", function () {
            const question = current();
            if (!question) return;
            if (!question.selected || question.selected.length === 0) {
                clearFeedback();
                feedback.textContent = t.select;
                prompting = true;
                return;
            }
            const correct = question.isCorrect();
            checkedQuestion = question;
            checkedSelection = JSON.stringify(question.selected);
            feedback.textContent = correct ? t.correct : t.incorrect;
            feedback.className = "qd-check-feedback " + (correct ? "qd-correct" : "qd-incorrect");
        });

        // Drop stale feedback once the answer changes.
        function onInteraction(event) {
            if (bar.contains(event.target)) return;
            setTimeout(function () {
                if (prompting) {
                    const q = current();
                    if (q && q.selected && q.selected.length) clearFeedback();
                    return;
                }
                if (!checkedQuestion) return;
                const question = current();
                if (question !== checkedQuestion ||
                    JSON.stringify(question.selected) !== checkedSelection) {
                    clearFeedback();
                }
            }, 0);
        }
        ["click", "change", "drop", "dragend", "touchend"].forEach(function (type) {
            root.addEventListener(type, onInteraction, true);
        });

        quiz.index.subscribe(clearFeedback);
        quiz.onResults.subscribe(function (onResults) {
            bar.hidden = onResults;
            if (onResults) clearFeedback();
        });
    }

    window.addEventListener("load", function () {
        const quizzes = document.querySelectorAll(".quizdown");
        quizzes.forEach(function (el) {
            const app = quizdown.createApp(el.innerHTML, el, {});
            if (!el.shadowRoot) return;

            const style = document.createElement("style");
            style.textContent = css;
            el.shadowRoot.appendChild(style);

            const quiz = getQuiz(app);
            applyFooter(el, quiz);
            if (!quiz) return;
            // Per-quiz options override the document-level settings.
            const config = quiz.config;
            el.classList.toggle("qd-letters", isOn(firstDefined(
                config.answer_letters, config.answerLetters,
                el.dataset.answerLetters, false)));
            if (isOn(firstDefined(config.check_answers, config.checkAnswers,
                el.dataset.checkAnswers))) {
                addCheckButton(el, quiz);
            }
        });

        function syncTheme() {
            const dark = document.body.classList.contains("quarto-dark");
            quizzes.forEach(function (el) {
                el.classList.toggle("qd-dark", dark);
            });
        }

        syncTheme();
        new MutationObserver(syncTheme).observe(document.body, {
            attributes: true,
            attributeFilter: ["class"]
        });

        enableKeyboardShortcuts(quizzes);
    });

    // Keyboard shortcuts for the quiz the reader last clicked or tabbed
    // into. Clicking anywhere else turns them off, so the arrow keys still
    // scroll the page.
    function enableKeyboardShortcuts(quizzes) {
        let active = null;

        function quizFromEvent(event) {
            return event.composedPath().find(function (node) {
                return node.classList && node.classList.contains("quizdown") &&
                    Array.prototype.includes.call(quizzes, node);
            }) || null;
        }
        document.addEventListener("pointerdown", function (event) {
            active = quizFromEvent(event);
        }, true);
        document.addEventListener("focusin", function (event) {
            active = quizFromEvent(event);
        }, true);

        // Buttons are found by icon, since their titles are translated.
        function navButton(root, icon) {
            const svg = root.querySelector('.card .container > .row svg[data-icon="' + icon + '"]');
            return svg ? svg.closest("button") : null;
        }
        function press(button) {
            if (!button || button.disabled) return false;
            button.click();
            return true;
        }

        document.addEventListener("keydown", function (event) {
            if (!active || !active.shadowRoot || !active.isConnected) return;
            if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
            const target = event.composedPath()[0];
            if (target && (target.isContentEditable ||
                /^(TEXTAREA|SELECT)$/.test(target.tagName) ||
                (target.tagName === "INPUT" && !/^(checkbox|radio)$/.test(target.type)))) {
                return;
            }
            const root = active.shadowRoot;
            let handled = false;

            if (event.key === "ArrowLeft") {
                handled = press(navButton(root, "arrow-left"));
            } else if (event.key === "ArrowRight") {
                handled = press(navButton(root, "arrow-right"));
            } else if (event.key === "h" || event.key === "H") {
                handled = press(navButton(root, "lightbulb"));
            } else if (event.key === "Enter") {
                // A focused button keeps its own Enter behavior.
                if (target && target.tagName === "BUTTON") return;
                handled = press(root.querySelector(".qd-check:not([hidden]) .qd-check-button"));
            } else if (/^[1-9]$/.test(event.key)) {
                const labels = root.querySelectorAll(".card fieldset label");
                const label = labels[Number(event.key) - 1];
                if (label) {
                    label.click();
                    handled = true;
                }
            }
            if (handled) event.preventDefault();
        });
    }
});
