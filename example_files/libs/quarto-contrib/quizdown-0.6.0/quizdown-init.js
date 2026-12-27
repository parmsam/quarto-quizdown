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
:host(.qd-dark) .qd-check-feedback.qd-incorrect { color: #ef9a9a; }
/* The last question has a fifth button: slim them so the row fits on phones. */
@media (max-width: 480px) {
  .card .container > .row button { padding-left: 0.7em !important; padding-right: 0.7em !important; }
}
:host(.qd-zoom) .card img { max-height: none; height: auto; cursor: zoom-in; }
.qd-progress { max-width: 900px; margin: 0.75em auto; padding: 0 5px; font-size: 0.92em; }
.qd-progress-head { display: flex; justify-content: space-between; align-items: baseline; gap: 1em; }
.qd-progress-actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 0 1em; }
.qd-progress ul { display: flex; flex-wrap: wrap; gap: 0.35em; margin: 0.5em 0; padding: 0; list-style: none; }
.qd-progress li { margin: 0; }
.qd-progress button { font: inherit; color: inherit; cursor: pointer; }
:host .qd-progress button { background: none !important; }
.qd-progress .qd-link { padding: 0; border: 0; text-decoration: underline; opacity: 0.8; }
.qd-progress .qd-dot { min-width: 2.9em; padding: 0.25em 0.4em; border: 1px solid currentColor; border-radius: 4px; opacity: 0.75; }
.qd-progress .qd-dot[aria-current] { box-shadow: 0 0 0 2px currentColor; font-weight: 700; opacity: 1; }
.qd-progress .qd-right { color: #2e7d32 !important; opacity: 1; }
.qd-progress .qd-wrong { color: #c62828 !important; opacity: 1; }
:host(.qd-dark) .qd-progress .qd-right { color: #81c784 !important; }
:host(.qd-dark) .qd-progress .qd-wrong { color: #ef9a9a !important; }`;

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

    // The same, for the progress tracker and image zoom.
    const progressStrings = {
        en: { progress: "Your progress: {right} of {total} right, {first} on the first try", none: "Your progress: nothing answered yet", best: "Best score {score}/{total}", above: "Move above quiz", below: "Move below quiz", clear: "Clear progress", confirm: "Click again to clear", go: "Go to question {n}", right: "right last time", wrong: "missed last time", new: "not answered yet", enlarge: "Enlarge image" },
        de: { progress: "Ihr Fortschritt: {right} von {total} richtig, {first} beim ersten Versuch", none: "Ihr Fortschritt: noch nichts beantwortet", best: "Bestes Ergebnis {score}/{total}", above: "Über das Quiz verschieben", below: "Unter das Quiz verschieben", clear: "Fortschritt löschen", confirm: "Zum Löschen erneut klicken", go: "Zu Frage {n}", right: "zuletzt richtig", wrong: "zuletzt falsch", new: "noch nicht beantwortet", enlarge: "Bild vergrößern" },
        fr: { progress: "Vos progrès : {right} sur {total} justes, {first} du premier coup", none: "Vos progrès : aucune réponse pour l'instant", best: "Meilleur score {score}/{total}", above: "Placer au-dessus du quiz", below: "Placer sous le quiz", clear: "Effacer les progrès", confirm: "Cliquer encore pour effacer", go: "Aller à la question {n}", right: "juste la dernière fois", wrong: "fausse la dernière fois", new: "pas encore de réponse", enlarge: "Agrandir l'image" },
        es: { progress: "Su progreso: {right} de {total} correctas, {first} al primer intento", none: "Su progreso: aún no hay respuestas", best: "Mejor puntuación {score}/{total}", above: "Mover encima del cuestionario", below: "Mover debajo del cuestionario", clear: "Borrar el progreso", confirm: "Haga clic otra vez para borrar", go: "Ir a la pregunta {n}", right: "correcta la última vez", wrong: "incorrecta la última vez", new: "sin responder", enlarge: "Ampliar la imagen" }
    };

    // Same rule as quizdown-js: the quiz's `locale`, else the browser language.
    function getStrings(quiz, table) {
        table = table || strings;
        const lang = String(quiz.config.locale || navigator.language || "en")
            .slice(0, 2).toLowerCase();
        return table[lang] || table.en;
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

    // Question headings are parsed HTML; events and saved progress use plain text.
    function plainText(html) {
        return new DOMParser().parseFromString(html || "", "text/html")
            .body.textContent.trim().replace(/\s+/g, " ");
    }

    // Tells the page about results, as events on the quiz element that bubble
    // to document:
    //   quizdown:answer    an answer was checked, or was in place at the finish
    //   quizdown:complete  the reader reached the results
    // The same choice counts once until the reader starts over.
    function announceResults(el, quiz, quizIndex) {
        const root = el.shadowRoot;
        let sent = new Map();
        let lastRun = "";

        function emit(name, detail) {
            el.dispatchEvent(new CustomEvent("quizdown:" + name, { bubbles: true, detail: detail }));
        }
        function answered(question) {
            return !!(question.selected && question.selected.length);
        }
        function describe(question) {
            return {
                index: quiz.questions.indexOf(question),
                question: plainText(question.text),
                type: question.questionType,
                correct: answered(question) && !!question.isCorrect()
            };
        }
        function announce(question) {
            const selection = JSON.stringify(question.selected);
            if (!answered(question) || sent.get(question) === selection) return;
            sent.set(question, selection);
            emit("answer", Object.assign({ quiz: quizIndex }, describe(question)));
        }

        root.addEventListener("click", function (event) {
            if (event.target.closest(".qd-check-button")) {
                let i = 0;
                quiz.index.subscribe(function (v) { i = v; })();
                if (quiz.questions[i]) announce(quiz.questions[i]);
            }
            // Starting over empties the answers, so they count again.
            setTimeout(function () {
                quiz.questions.forEach(function (question) {
                    if (!answered(question)) sent.delete(question);
                });
            }, 0);
        });
        quiz.onResults.subscribe(function (onResults) {
            if (!onResults) return;
            const run = JSON.stringify(quiz.questions.map(function (q) { return q.selected; }));
            if (run === lastRun) return;
            lastRun = run;
            quiz.questions.forEach(announce);
            const answers = quiz.questions.map(function (question) {
                return Object.assign({ answered: answered(question) }, describe(question));
            });
            emit("complete", {
                quiz: quizIndex,
                score: answers.filter(function (a) { return a.correct; }).length,
                total: answers.length,
                answers: answers
            });
        });
        quiz.isEvaluated.subscribe(function (evaluated) {
            if (!evaluated) {
                sent = new Map();
                lastRun = "";
            }
        });
    }

    // localStorage throws when the browser blocks it; progress then lasts
    // until the page closes.
    function readStore(key) {
        try { return localStorage.getItem(key); } catch (e) { return null; }
    }
    function writeStore(key, value) {
        try {
            if (value === null) localStorage.removeItem(key);
            else localStorage.setItem(key, value);
        } catch (e) { /* not saved */ }
    }

    // The progress tracker: a summary and one button per question, saved in
    // the reader's browser for this page and quiz.
    function addProgress(el, quiz, quizIndex, position) {
        const root = el.shadowRoot;
        const t = getStrings(quiz, progressStrings);
        const key = "quizdown-progress:" + location.pathname + ":" + quizIndex;
        const positionKey = "quizdown-progress-position";

        // Questions are saved under their heading; repeated headings are numbered.
        const seen = {};
        const names = quiz.questions.map(function (question) {
            const name = plainText(question.text);
            seen["$" + name] = (seen["$" + name] || 0) + 1;
            return seen["$" + name] > 1 ? name + " (" + seen["$" + name] + ")" : name;
        });
        let saved = null;
        try { saved = JSON.parse(readStore(key)); } catch (e) { /* damaged: start again */ }
        if (!saved || typeof saved.questions !== "object" || !saved.questions) saved = { questions: {}, best: null };

        function fill(text, values) {
            return text.replace(/\{(\w+)\}/g, function (_, name) { return values[name]; });
        }
        function add(parent, tag, className) {
            const node = document.createElement(tag);
            if (className) node.className = className;
            if (tag === "button") node.type = "button";
            parent.appendChild(node);
            return node;
        }
        const box = document.createElement("section");
        box.className = "qd-progress";
        const head = add(box, "div", "qd-progress-head");
        const summary = add(head, "span");
        const actions = add(head, "span", "qd-progress-actions");
        const move = add(actions, "button", "qd-link");
        const clear = add(actions, "button", "qd-link");
        const list = add(box, "ul");

        const chosen = readStore(positionKey);
        let below = (chosen || String(position || "").trim().toLowerCase()) === "below";
        function place() {
            if (below) root.appendChild(box);
            else root.insertBefore(box, root.firstChild);
            move.textContent = below ? t.above : t.below;
        }
        move.addEventListener("click", function () {
            below = !below;
            writeStore(positionKey, below ? "below" : "above");
            place();
            move.focus({ preventScroll: true });
            box.scrollIntoView({ block: "nearest" });
        });

        let index = 0;
        const dots = names.map(function (name, i) {
            const dot = add(add(list, "li"), "button", "qd-dot");
            dot.addEventListener("click", function () { quiz.jump(i); });
            return dot;
        });
        function draw() {
            let any = false, right = 0, first = 0;
            names.forEach(function (name, i) {
                const q = Object.prototype.hasOwnProperty.call(saved.questions, name) ? saved.questions[name] : null;
                if (q) {
                    any = true;
                    if (q.last) right += 1;
                    if (q.first) first += 1;
                }
                dots[i].className = "qd-dot" + (q ? (q.last ? " qd-right" : " qd-wrong") : "");
                dots[i].textContent = (i + 1) + (q ? (q.last ? " ✓" : " ✗") : "");
                const label = fill(t.go, { n: i + 1 }) + ": " + (q ? (q.last ? t.right : t.wrong) : t.new);
                dots[i].title = label;
                dots[i].setAttribute("aria-label", label);
                if (i === index) dots[i].setAttribute("aria-current", "true");
                else dots[i].removeAttribute("aria-current");
            });
            const values = { right: right, first: first, total: names.length };
            summary.textContent = (any ? fill(t.progress, values) : t.none) +
                (saved.best ? " · " + fill(t.best, saved.best) : "");
            clear.hidden = !any && !saved.best;
        }

        // Clearing takes two clicks; anything else in between cancels it.
        let armed = false;
        function arm(on) {
            armed = on;
            clear.textContent = on ? t.confirm : t.clear;
        }
        clear.addEventListener("click", function () {
            if (!armed) return arm(true);
            arm(false);
            saved = { questions: {}, best: null };
            writeStore(key, null);
            draw();
        });
        document.addEventListener("click", function (event) {
            if (armed && !event.composedPath().includes(clear)) arm(false);
        }, true);

        function save() {
            writeStore(key, JSON.stringify(saved));
            draw();
        }
        el.addEventListener("quizdown:answer", function (event) {
            const name = names[event.detail.index];
            const correct = event.detail.correct;
            const q = Object.prototype.hasOwnProperty.call(saved.questions, name) ? saved.questions[name] : { first: correct };
            q.last = correct;
            saved.questions[name] = q;
            save();
        });
        el.addEventListener("quizdown:complete", function (event) {
            const run = { score: event.detail.score, total: event.detail.total };
            if (!saved.best || run.score / run.total > saved.best.score / saved.best.total) saved.best = run;
            save();
        });

        arm(false);
        place();
        quiz.index.subscribe(function (i) { index = i; draw(); });
    }

    // Pictures show at full size, and open larger when clicked, tapped or
    // opened with Enter. Pictures inside links keep the link.
    function addImageZoom(el, quiz) {
        const root = el.shadowRoot;
        const t = getStrings(quiz, progressStrings);
        el.classList.add("qd-zoom");

        function zoomable(node) {
            return node && node.tagName === "IMG" && !node.closest("a") && node.closest(".card");
        }
        function prepare() {
            root.querySelectorAll(".card img").forEach(function (img) {
                if (!zoomable(img) || img.tabIndex === 0) return;
                img.tabIndex = 0;
                img.setAttribute("role", "button");
                img.setAttribute("aria-label", t.enlarge + (img.alt ? ": " + img.alt : ""));
            });
        }
        function open(img) {
            const dialog = document.createElement("dialog");
            dialog.setAttribute("aria-label", img.alt || t.enlarge);
            dialog.style.cssText = "padding:0;border:0;background:#fff;max-width:96vw;max-height:92vh;overflow:auto;cursor:zoom-out";
            const big = document.createElement("img");
            big.src = img.currentSrc || img.src;
            big.alt = img.alt;
            const width = img.naturalWidth || img.width;
            big.style.cssText = "display:block;max-width:none;height:auto;width:" +
                Math.max(width, Math.min(window.innerWidth * 0.9, width * 1.6)) + "px";
            dialog.appendChild(big);
            dialog.addEventListener("click", function () { dialog.close(); });
            dialog.addEventListener("close", function () { dialog.remove(); });
            // Keep the quiz's own shortcuts quiet while the picture is open.
            dialog.addEventListener("keydown", function (event) { event.stopPropagation(); });
            document.body.appendChild(dialog);
            dialog.showModal();
        }
        root.addEventListener("click", function (event) {
            if (zoomable(event.target)) open(event.target);
        });
        root.addEventListener("keydown", function (event) {
            if ((event.key !== "Enter" && event.key !== " ") || !zoomable(event.target)) return;
            event.preventDefault();
            event.stopPropagation();
            open(event.target);
        });
        prepare();
        new MutationObserver(prepare).observe(root, { childList: true, subtree: true });
    }

    window.addEventListener("load", function () {
        const quizzes = document.querySelectorAll(".quizdown");
        quizzes.forEach(function (el, quizIndex) {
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
            announceResults(el, quiz, quizIndex);
            if (isOn(firstDefined(config.progress, el.dataset.progress, false))) {
                addProgress(el, quiz, quizIndex, firstDefined(
                    config.progress_position, config.progressPosition,
                    el.dataset.progressPosition));
            }
            if (isOn(firstDefined(config.image_zoom, config.imageZoom,
                el.dataset.imageZoom))) {
                addImageZoom(el, quiz);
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
