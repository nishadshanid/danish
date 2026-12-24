---
name: pgrep-wait-loops
description: "Wait for another session's job" loops with pgrep -f deadlock because they match their own command line
metadata:
  type: feedback
---

A `while pgrep -f "<pattern>"; do sleep; done` waiter matches **its own** bash command line, because the pattern text is in that command line. It never exits. On 2026-11-21 the dd-captain-america-2011 waiter, the dd-theories-1 waiter and a third "idle" waiter all hung for 3+ hours after dd-mcn had finished.

**Why:** the user asked for jobs to run "after the other sessions", and silent hangs waste hours.

**How to apply:** wait on a PID (`while kill -0 <pid>`), or use `pgrep -f '[c]lean_take.py'` (the bracket trick stops the self-match). Also exclude `$$`. Check a waiter's first loop before walking away.
