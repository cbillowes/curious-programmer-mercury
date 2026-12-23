---
title: How to Run a Single Clojure Test From the Terminal Using Leiningen
devTo: https://dev.to/cbillowes/how-to-run-a-single-clojure-test-from-the-terminal-using-leiningen-e1l
date: 2022-08-08
cover: clojure.png
credit: ChatGPT
creditLink: https://chatgpt.com/
tags:
  - Clojure
  - Testing
  - Terminal
abstract: >
  You may want to target and run a specific test or set of tests when testing
  your code so that you don't keep executing the entire suite each time you
  make changes to specific tests. This creates a faster feedback loop for you
  to build and fix code. Here's a quick guide on how to do just that using Leiningen.
---

You may want to target and run a specific test or set of tests when testing
your code so that you don't keep executing the entire suite each time you
make changes to specific tests. This creates a faster feedback loop for you
to build and fix code. Usually tests are executed with Leiningen using `lein test`.
You can extend this command to meet the necessary objectives.

```bash
lein test :only my.namespace/my-test
```

Thanks to [this](https://stackoverflow.com/questions/41484746/clojure-test-and-leinigen-how-to-run-just-a-single-test-from-command-line) question and answer on Stack Overflow. :heart:
