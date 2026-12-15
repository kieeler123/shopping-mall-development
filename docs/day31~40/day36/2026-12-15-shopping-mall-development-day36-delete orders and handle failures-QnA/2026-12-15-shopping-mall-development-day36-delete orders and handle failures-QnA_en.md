# Day 36 · delete orders and handle failures / Q&A

2026-12-15 · Next.js / React / TypeScript

## Q01 · Why can a POST returning 400 print a success message?

<details>
<summary>Answer and explanation</summary>

Q1 B → B. A 400 can fulfill fetch. Without an ok check, a successful refetch lets execution reach the log.

</details>

## Q02 · How do you stop a 500 from hiding an order?

<details>
<summary>Answer and explanation</summary>

Q2 C → C. Moving setOrders immediately after fetch still allows a 500 through. Put filter after the guard that throws on !response.ok.

</details>

## Q03 · Why might parsing a 204 leave the lock set?

<details>
<summary>Answer and explanation</summary>

Q3 D → C. An empty body is not {}. Parsing skips the list update and unlock at the end of try. Skip parsing and release in finally.

</details>

## Q04 · What prints when parsing follows B?

<details>
<summary>Answer and explanation</summary>

Q3-R A → B. A B D E F. The exception skips C. D handles it, E cleans up, and F follows. Without parsing the trace is A B C E F.

</details>

## Q05 · Why do both outer promises fulfill?

<details>
<summary>Answer and explanation</summary>

The catch handles the inner rejection without rethrowing. Falling through the function returns undefined.

</details>

## Q06 · Where do an empty POST and {} fail?

<details>
<summary>Answer and explanation</summary>

The empty body produced 400 during request.json(). An empty object should parse and then fail required-field validation.

</details>

## Q07 · Why do abc and 999 differ?

<details>
<summary>Answer and explanation</summary>

abc becomes NaN and exits with 400 before lookup. 999 passes validation but yields index -1 and 404.

</details>

## Q08 · Why is if (!index) unsafe?

<details>
<summary>Answer and explanation</summary>

Zero is falsy and -1 is truthy. This guard rejects the first item but can let a missing ID delete the last. Compare with -1 explicitly.

</details>

## Q09 · What should you check after canceling?

<details>
<summary>Answer and explanation</summary>

Check both the card and Network. Order 3 remaining with no Fetch/XHR entry verifies the early return.

</details>

## Q10 · Can 204 followed by 404 be idempotent?

<details>
<summary>Answer and explanation</summary>

Without an intervening creation the target remains absent after either call. Reusing the ID can change the target.

</details>

## Q11 · Where do Offline and 500 diverge?

<details>
<summary>Answer and explanation</summary>

Offline rejects fetch. A 500 needs an explicit throw after receipt. Both reach catch and release the lock in finally.

</details>

## Q12 · Does the 3G screenshot prove duplicate prevention?

<details>
<summary>Answer and explanation</summary>

It shows disabled controls and one pending request. Clear the log, retry the click while pending on a fresh test order, and count DELETEs through completion.

</details>

## Q13 · Does one canceled GET indicate failure?

<details>
<summary>Answer and explanation</summary>

A later 200 rendered the list. Cleanup aborting a request during a development Effect rerun is plausible but unconfirmed.

</details>

## Q14 · What if an old GET brings a card back?

<details>
<summary>Answer and explanation</summary>

Select the latest requestId and retry if the mutation version changed. Disabling caching cannot enforce response order.

</details>
