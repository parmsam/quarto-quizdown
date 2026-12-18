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
  color: white;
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

    // The Svelte app keeps the parsed Quiz object as its `quiz` prop.
    function getQuiz(app) {
        if (!app || !app.$$ || !app.$$.props || !app.$$.ctx) return null;
        const quiz = app.$$.ctx[app.$$.props.quiz];
        return quiz && quiz.questions && quiz.index ? quiz : null;
    }

    function addCheckButton(el, quiz) {
        const root = el.shadowRoot;

        const bar = document.createElement("div");
        bar.className = "qd-check";
        const button = document.createElement("button");
        button.type = "button";
        button.className = "qd-check-button";
        button.textContent = "Check answer";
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
        new MutationObserver(place).observe(root, { childList: true, subtree: true });

        let checkedQuestion = null;
        let checkedSelection = null;

        function clearFeedback() {
            checkedQuestion = null;
            checkedSelection = null;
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
                feedback.textContent = "Select an answer first.";
                return;
            }
            const correct = question.isCorrect();
            checkedQuestion = question;
            checkedSelection = JSON.stringify(question.selected);
            feedback.textContent = correct ? "✅ Correct!" : "❌ Not quite. Try again.";
            feedback.className = "qd-check-feedback " + (correct ? "qd-correct" : "qd-incorrect");
        });

        // Drop stale feedback once the answer changes.
        function onInteraction(event) {
            if (bar.contains(event.target)) return;
            setTimeout(function () {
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
            if (!quiz) return;
            // Per-quiz `check_answers` overrides the document-level setting.
            const perQuiz = quiz.config.check_answers !== undefined
                ? quiz.config.check_answers
                : quiz.config.checkAnswers;
            const enabled = perQuiz !== undefined
                ? isOn(perQuiz)
                : isOn(el.dataset.checkAnswers);
            if (enabled) addCheckButton(el, quiz);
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
    });
});
