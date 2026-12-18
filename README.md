# Quizdown Extension For Quarto

This is a Quarto extension for creating short interactive quizzes in Quarto documents. This project ports the [hugo-quiz extension](https://github.com/bonartm/hugo-quiz/), originally developed by [bonartm](https://github.com/bonartm), over to Quarto. It is based on the [quizdown-js](https://github.com/bonartm/quizdown-js) library.

<p>
  <img src="example-light.png" alt="Quizdown quiz in light mode" width="49%"/>
  <img src="example-dark.png" alt="Quizdown quiz in dark mode" width="49%"/>
</p>

Live demo: <https://parmsam.github.io/quarto-quizdown/> (use the toggle in the top right to switch between light and dark mode).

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

Then, you can create a quiz using the `quizdown` codeblock:

```markdown
```quizdown
# Python Lists (multiple choice)

What is the value of `x[2]`?

> Python lists are mutable!

~~~python
x = [2, 3, 4]
x[2] = 4
print(x[2])
~~~

- [ ] 1
- [ ] 2
- [ ] 3
- [x] 4

# What is the capital of Germany (single choice)? 

![](https://upload.wikimedia.org/wikipedia/commons/thumb/3/3b/Siegessaeule_Aussicht_10-13_img4_Tiergarten.jpg/405px-Siegessaeule_Aussicht_10-13_img4_Tiergarten.jpg)

> It's the largest city in Germany!         

1. [ ] Frankfurt
1. [x] Berlin
1. [ ] Hamburg
1. [ ] Munich


# Put the [days](https://en.wikipedia.org/wiki/Day) in order (sequence)!

Quizdown also renders formulas:

$$
x = \frac{a+b^2}{\sqrt{b+c}}
$$

> Monday is the *first* day of the week.

1. Monday
2. Tuesday
3. Wednesday
4. Friday
5. Saturday
```

See the [quizdown documentation](https://github.com/bonartm/quizdown-js) for more information on how to use the quizdown library. The online editor is available at [https://bonartm.github.io/quizdown-js/](https://bonartm.github.io/quizdown-js/).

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

Quizzes follow Quarto's light/dark theme toggle. In dark mode, the secondary and text colors are overridden for readability; the configured primary color is retained.

## Example

Here is the source code for a minimal example: [example.qmd](example.qmd). It sets both a light and a dark theme, so the rendered page has a light/dark toggle:

```yaml
format:
  html:
    theme:
      light: cosmo
      dark: darkly
```

