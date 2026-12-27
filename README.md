# Quizdown Extension For Quarto

This is a Quarto extension for creating short interactive quizzes in Quarto documents. This project ports the [hugo-quiz extension](https://github.com/bonartm/hugo-quiz/), originally developed by [bonartm](https://github.com/bonartm), over to Quarto. It is based on the [quizdown-js](https://github.com/bonartm/quizdown-js) library.

<p>
  <img src="example-light.png" alt="Quizdown quiz in light mode" width="49%"/>
  <img src="example-dark.png" alt="Quizdown quiz in dark mode" width="49%"/>
</p>

Live demo: <https://parmsam.github.io/quarto-quizdown/> (use the toggle in the top right to switch between light and dark mode).

## What this extension adds to quizdown-js

The original [quizdown-js](https://github.com/bonartm/quizdown-js) library was archived in November 2025 and is no longer maintained. This extension bundles its last release (v0.6.0) unchanged and adds these features on top of it:

- **Check answer button:** readers can grade each question as they go instead of waiting for the end. See [Checking answers as you go](#checking-answers-as-you-go).
- **Answer letters:** optionally label the answers A, B, C and so on, like a paper quiz. See [Answer letters](#answer-letters).
- **Progress tracker:** optionally show which questions a reader got right or missed, saved in their browser. See [Progress tracker](#progress-tracker).
- **Image zoom:** pictures show at full size, and readers can click to enlarge them. See [Image zoom](#image-zoom).
- **Events:** other scripts on the page can listen for answers and scores. See [Events](#events).
- **Keyboard shortcuts:** arrow keys, number keys, <kbd>Enter</kbd> and <kbd>H</kbd> control the active quiz. See [Keyboard shortcuts](#keyboard-shortcuts).
- **Dark mode:** quizzes, including their code blocks, follow Quarto's light/dark theme toggle. See [Light and dark mode](#light-and-dark-mode).
- **Customizable footer:** change or hide the footer under each quiz. See [Footer](#footer).

The Check answer button picks black or white text to stay readable on any `primary_color`, and it appears in the same languages as the rest of the quiz (English, German, French and Spanish).

Because quizdown-js is archived, features it never finished, such as per-question options and new question types, are not available. Ideas and fixes for this extension are welcome as [issues](https://github.com/parmsam/quarto-quizdown/issues).

## Installing


```bash
quarto add parmsam/quarto-quizdown
```

This will install the extension under the `_extensions` subdirectory.
If you're using version control, you will want to check in this directory.

## Using

You can use the `quizdown` extension in your Quarto documents by adding the following to the YAML header:

```yaml
filters: 
    - quizdown
```

Then write a quiz inside a `quizdown` (or `{quizdown}`) code block:

````markdown
```quizdown
# What is the capital of Germany?

> It's the largest city in Germany!

1. [ ] Frankfurt
1. [x] Berlin
1. [ ] Hamburg
```
````

Each code block becomes one quiz, and a document can have as many as you like.

## Writing questions

The syntax comes from [quizdown-js](https://github.com/bonartm/quizdown-js) and is the same one [hugo-quiz](https://github.com/bonartm/hugo-quiz/) uses. A quiz is ordinary markdown:

- Each question starts with a heading. The heading level (`#`, `##`, `###`) makes no difference to how it looks.
- Any text, code or images between the heading and the answers form the question body.
- The answer list sets the question type (see below).

### Question types

| Type | Answer list | Example |
|---|---|---|
| Multiple choice (one or more answers correct) | Unordered task list | `- [x] list` / `- [ ] tuple` |
| Single choice (exactly one answer correct) | Ordered task list | `1. [x] Berlin` / `1. [ ] Hamburg` |
| Sequence (put the items in order) | Ordered list without checkboxes | `1. Monday` / `2. Tuesday` |

**Multiple choice:** mark every correct answer with `[x]`.

```markdown
# Mutable Python types

Which of these Python types are mutable? Select all that apply.

- [x] `list`
- [x] `dict`
- [x] `set`
- [ ] `tuple`
- [ ] `str`
```

<img src="example-multiple-choice.png" alt="Multiple choice question about mutable Python types, with five answers" width="60%"/>

**Single choice:** use a numbered list and mark the one correct answer with `[x]`. Every item can be numbered `1.`.

```markdown
# What is the capital of Germany?

1. [ ] Frankfurt
1. [x] Berlin
1. [ ] Hamburg
1. [ ] Munich
```

<img src="example-single-choice.png" alt="Single choice question about the capital of Germany, with four answers" width="60%"/>

**Sequence:** write the items in the correct order with no checkboxes. Readers see them shuffled and drag them into order. Sequence answers are always shuffled, whatever the `shuffle_answers` setting says.

```markdown
# Put the days in order!

1. Monday
2. Tuesday
3. Wednesday
4. Friday
5. Saturday
```

<img src="example-sequence.png" alt="Sequence question with shuffled days and up and down arrows to reorder them" width="60%"/>

### Hints and answer comments

- **Hint:** a blockquote between the question and the answers. Readers reveal it with the 💡 button, which is greyed out when a question has no hint.
- **Answer comment:** a blockquote indented four spaces under an answer. It appears on the results page only if the reader chose that answer.

```markdown
## The sound of dog

What do dogs sound like?

> Some hint

1. [ ] `self.sound = "meow"`
    > That's a cat!
1. [x] wuff
```

### Formatting, code, images and math

Questions, answers and hints can use normal markdown: **bold**, *italics*, `inline code`, [links](https://quarto.org) and images (`![](https://...)`). Code blocks get syntax highlighting, and `$...$` and `$$...$$` render as math with KaTeX.

A code block inside a quiz needs a different fence from the `quizdown` block around it, or Quarto ends the quiz early. Use `~~~` for the inner block:

````markdown
```quizdown
# Python Lists

What is the value of `x[2]`?

~~~python
x = [2, 3, 4]
x[2] = 4
print(x[2])
~~~

1. [ ] 1
1. [ ] 3
1. [x] 4
```
````

Alternatively, give the outer block a longer fence (four backticks) and keep three backticks inside.

### Options

To set options for a quiz, put a YAML block between `---` lines at the very top of the `quizdown` block, before the first question:

```markdown
---
primary_color: orange
secondary_color: lightgray
text_color: black
shuffle_questions: false
shuffle_answers: true
---

# First question...
```

| Option | Default | What it does |
|---|---|---|
| `primary_color` | `steelblue` | Accent color for the progress bar, selected answers and buttons. |
| `secondary_color` | `#f2f2f2` | Background color of the answers. |
| `text_color` | `black` | Text color of the answers. |
| `shuffle_answers` | `true` | Shuffle the answers of each question. |
| `shuffle_questions` | `false` | Shuffle the order of the questions. They are reshuffled on each page load, not when the reader presses the reset button. |
| `nQuestions` | all | Show this many randomly chosen questions. Only applies when `shuffle_questions` is `true`. |
| `locale` | browser language | Language of the quiz buttons and results: `en`, `de`, `fr` or `es`. |
| `check_answers` | `true` | Show the **Check answer** button. Added by this extension; see [Checking answers as you go](#checking-answers-as-you-go). |
| `answer_letters` | `false` | Label the answers A, B, C and so on. Added by this extension; see [Answer letters](#answer-letters). |
| `progress` | `false` | Show the progress tracker. Added by this extension; see [Progress tracker](#progress-tracker). |
| `progress_position` | `above` | Put the tracker `above` or `below` the quiz. Added by this extension. |
| `image_zoom` | `true` | Show pictures at full size and let readers enlarge them. Added by this extension; see [Image zoom](#image-zoom). |
| `footer` | `quizdown` | Text under the quiz, or `false` to hide it. Added by this extension; see [Footer](#footer). |

The color, shuffle, answer letter, progress and image zoom options also accept camelCase (`primaryColor`, `shuffleAnswers`, `answerLetters` and so on). `nQuestions` and `locale` work only in the spelling shown.

> **Per-question options are not supported.** The quizdown-js docs also describe an options block placed after a question heading, for example to turn off `shuffle_answers` for one question. The version bundled here (quizdown-js 0.6.0) ignores those blocks; only the block at the top of the quiz takes effect. To give one question different settings, put it in its own `quizdown` block.

For more detail, see the [quizdown-js syntax](https://github.com/bonartm/quizdown-js/blob/main/docs/syntax.md) and [options](https://github.com/bonartm/quizdown-js/blob/main/docs/options.md) docs. You can try quizzes out in the [quizdown live editor](https://bonartm.github.io/quizdown-live-editor/).

## Checking answers as you go

Each quiz shows a **Check answer** button under the navigation buttons, so a reader can grade the current question right away instead of waiting for the end. The feedback clears when they change their answer or move to another question. The end-of-quiz results still work as before.

It is on by default. To turn it off for every quiz in a document, add this to the YAML header:

```yaml
quizdown:
  check-answers: false
```

To turn it off (or back on) for one quiz, set `check_answers` in that quiz's options block. This overrides the document setting:

````markdown
```quizdown
---
check_answers: false
---

# Question goes here...
```
````

The button uses the quiz's `primary_color`, with black or white text, whichever is easier to read on it. The button and its messages appear in the quiz's language: English, German, French or Spanish, set by `locale` or taken from the reader's browser, as for the rest of the quiz.

## Answer letters

Answers can be labeled A, B, C and so on, like a paper quiz. This is off by default. To turn it on for every quiz in a document, add this to the YAML header:

```yaml
quizdown:
  answer-letters: true
```

To turn it on (or back off) for one quiz, set `answer_letters` in that quiz's options block. This overrides the document setting:

````markdown
```quizdown
---
answer_letters: true
---

# What is the capital of Germany?

1. [ ] Frankfurt
1. [x] Berlin
1. [ ] Hamburg
1. [ ] Munich
```
````

Letters follow the order on screen, so shuffled answers still read A, B, C from top to bottom, and the same answer can have a different letter for each reader. If your question refers to answers by letter, also set `shuffle_answers: false`. Sequence questions don't get letters, because their items move.

## Progress tracker

The tracker shows how many questions the reader has right, how many they got on the first try, their best score, and a numbered button for each question. Buttons are marked ✓ or ✗ for the latest answer, the question on screen is outlined, and clicking a button jumps to that question.

<p>
  <img src="example-progress.png" alt="Progress tracker above a quiz in light mode: questions 1 and 4 right, question 2 missed and on screen" width="49%"/>
  <img src="example-progress-dark.png" alt="The same progress tracker in dark mode" width="49%"/>
</p>

It is off by default. To turn it on for every quiz in a document, add this to the YAML header:

```yaml
quizdown:
  progress: true
  progress-position: below   # optional; the default is above
```

For one quiz, set `progress` and `progress_position` in that quiz's options block. These override the document settings:

````markdown
```quizdown
---
progress: true
progress_position: below
---

# Question goes here...
```
````

An answer counts when the reader presses **Check answer** or finishes the quiz. Readers can move the tracker above or below the quiz, and clear their progress; a position they choose applies to every quiz on the site and overrides yours.

Progress is saved in the reader's own browser (`localStorage`) and is never sent anywhere, so it doesn't follow them to another browser or device. It is stored by page address, the quiz's place on the page and each question's heading. Moving a page, reordering its quizzes or rewording a heading starts that progress afresh.

## Image zoom

Pictures in a quiz show at full size (up to the width of the quiz), and readers can click or tap one, or press <kbd>Enter</kbd> on it, to enlarge it. Pictures inside links keep their link.

<img src="example-image-zoom.png" alt="A diagram from a quiz question enlarged over the page" width="60%"/>

It is on by default. Turning it off goes back to the quizdown-js behavior: pictures are shrunk to at most 400 pixels tall and can't be enlarged. To turn it off for every quiz in a document, add this to the YAML header:

```yaml
quizdown:
  image-zoom: false
```

For one quiz, set `image_zoom: false` in that quiz's options block.

## Events

Each quiz tells the page about its results, so your own scripts can record or react to them. Both events bubble, so you can listen on `document`:

| Event | When | `event.detail` |
|---|---|---|
| `quizdown:answer` | The reader checks an answer. Answers they didn't check are reported when they finish. | `quiz`, `index`, `question`, `type`, `correct` |
| `quizdown:complete` | The reader reaches the results. | `quiz`, `score`, `total`, `answers` |

`quiz` and `index` are the positions of the quiz on the page and the question in the quiz, counted from 0. `question` is the question's heading as plain text, and `type` is `SingleChoice`, `MultipleChoice` or `Sequence`. `answers` lists every question with the same fields plus `answered`. The same choice is reported once until the reader starts over. `event.target` is the quiz element.

```html
<script>
document.addEventListener("quizdown:complete", function (event) {
  console.log(event.detail.score + " of " + event.detail.total);
});
</script>
```

Grading happens in the reader's browser, so don't rely on these events for graded tests.

## Keyboard shortcuts

Once a reader clicks into a quiz or reaches it with <kbd>Tab</kbd>, these keys control it:

| Key | Action |
|---|---|
| <kbd>←</kbd> / <kbd>→</kbd> | Previous / next question |
| <kbd>1</kbd>–<kbd>9</kbd> | Select or unselect that answer (multiple and single choice) |
| <kbd>Enter</kbd> | Check answer |
| <kbd>H</kbd> | Show the hint |

Shortcuts apply only to the quiz the reader is using, and clicking anywhere outside it turns them off, so the arrow keys scroll the page as usual. They are ignored while <kbd>Ctrl</kbd>, <kbd>Cmd</kbd> or <kbd>Alt</kbd> is held, and <kbd>Enter</kbd> on a focused button still presses that button.

## Footer

Each quiz has a small footer that reads **quizdown** and links to [quizdown-js](https://github.com/bonartm/quizdown-js). To change the text for every quiz in a document, or hide it with `false`, add this to the YAML header:

```yaml
quizdown:
  footer: "Chapter 3 review"
```

To change it for one quiz, set `footer` in that quiz's options block. This overrides the document setting:

````markdown
```quizdown
---
footer: false
---

# Question goes here...
```
````

Custom footer text is shown as plain text, without a link.

## Light and dark mode

Quizzes follow Quarto's light/dark theme toggle. In dark mode, the secondary and text colors are overridden for readability; the configured primary color is retained. Code blocks and inline code switch to dark colors too.

## Example

Here is the source code for a minimal example: [example.qmd](example.qmd). It sets both a light and a dark theme, so the rendered page has a light/dark toggle:

```yaml
format:
  html:
    theme:
      light: cosmo
      dark: darkly
```

