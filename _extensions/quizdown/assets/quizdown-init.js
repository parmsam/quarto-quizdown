document.addEventListener("DOMContentLoaded", function () {
    quizdown.register(quizdownHighlight).register(quizdownKatex).init();

    window.addEventListener("load", function () {
        const css = `
:host(.qd-dark) * {
  --quizdown-color-secondary: #2a3442 !important;
  --quizdown-color-text: #dde3ea !important;
}
:host(.qd-dark) { color: #dde3ea; }
:host(.qd-dark) button { background-color: #2a3442 !important; }
:host(.qd-dark) button:disabled { background-color: #1b222c !important; }
:host(.qd-dark) svg { fill: currentColor; }`;

        const quizzes = document.querySelectorAll(".quizdown");
        quizzes.forEach(function (el) {
            if (!el.shadowRoot) return;
            const style = document.createElement("style");
            style.textContent = css;
            el.shadowRoot.appendChild(style);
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
