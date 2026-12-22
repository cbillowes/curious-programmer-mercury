---
title: How to use a Clojure map as a function
date: 2026-12-22
cover: clojure.png
credit: ChatGPT
creditLink: https://chatgpt.com/
tags:
  - Clojure
abstract: >
  How to use a Clojure map as a function to look up values by key.
---

How to use a Clojure map as a function to look up values by key.

```clojure
({:a 1 :b 2} :a)
;; => 1
```

```clojure
(def ^:private my-map {:a 1 :b 2})

(my-map :a)
;; => 1
```
