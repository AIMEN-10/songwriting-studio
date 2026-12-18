# Assessment Answers

## 1. How did you find and select your free AI model/API? What are its limitations, and how would you replace it later?

I wanted something that was free without adding a credit card and was easy to call from the server, so I looked at the free options and checked the current conditions in Google AI Studio. I went with Gemini (`gemini-3.1-flash-lite`) because the free key was quick to set up and it writes lyrics well in different languages. The downsides are the rate limits, which are per project, and that Google can use free-tier prompts to improve its products, so I don't send any personal data. To switch providers later, I only need to change one function, `generateText()` in `lib/ai.ts`, plus the environment variables. The rest of the app doesn't know which provider is behind it.

## 2. Two generation requests arrive at the same time and the user only has credits for one. How do you stop both from using them?

I don't check the balance in my app code, because two requests could both read "5 credits" before either one deducts. Instead I do the check and the deduction in one SQL statement in the database: `UPDATE ... SET credits = credits - cost WHERE credits >= cost`. The database handles one update at a time on that row, so the second request finds no credits and gets rejected before the AI is called. If the AI call fails after the credits were taken, I give them back, so a failed request never costs the user anything. 

## 3. Which AI coding tools did you use? Give one example where an AI tool helped and one where its output was incorrect or needed fixing.

I mainly used Claude, and I used ChatGPT a little for quick fix as my Claude's limit was reached at end for the day so i used chatgpt to fix the bug that Total number of credits was not showing after Login and chatgpt resolved it by allowing read permissions. Claude helped most with the credits logic. It suggested doing the reserve and refund inside the database, which avoids the race condition I would probably have had if I'd done it in the app. Some of its output needed fixing too. The History page showed nothing even though the data was saved, because the database was missing read permission for logged-in users. I printed the real error to find that, added the permission, and then added it to my migration file so a fresh setup works. I also had a Vercel crash on my first deploy because I hadn't added the environment variables, which I fixed myself once I read the error.

## 4. How would you introduce a monthly subscription with recurring credits using Stripe?

I'd start by creating a product with a monthly price in Stripe, and I'd save the Stripe customer ID on the user's profile. A Subscribe button would call my server to create a Stripe Checkout session in subscription mode and send the user there to pay. Then I'd add a webhook route that checks Stripe's signature and listens for a few events: when checkout finishes, when an invoice is paid (this is where I add the monthly credits), and when a subscription is cancelled. I'd save each Stripe event ID so the same event can't add credits twice. For cancelling or changing plans I'd use Stripe's customer portal, and I'd test it all in Stripe's test mode first.

## 5. Your application is live but suddenly becomes slow. What would you investigate first?

First I'd find out whether the slowness is my app or the AI provider, since waiting on the AI is the slowest part of this app. I'd look at the Vercel logs to see how long the requests take and whether the AI calls are slow or returning rate-limit errors. Then I'd check the database for slow queries or a missing index, for example on the history query. I'd also check if there was a traffic spike or if the slowdown started right after a new deploy, in which case I'd roll back. After that I'd add timeouts and rate limiting so one slow part can't drag down the whole app.

## AI usage note

Tools: Claude (planning, code, debugging) and ChatGPT (a little, for quick questions and fixes).

Some important prompts I used:
1. "Go through this assessment and help me do the work": to plan the app and pick a free provider.
2. "Give me step by step procedure from setup to submission": to get the database setup, the credit functions and the Next.js routes.
3. "My history page shows nothing" and the Vercel "MIDDLEWARE_INVOCATION_FAILED" error (with screenshots): for debugging.
4. "Change the UI, it looks basic": to redesign the interface.

## Three things I would improve with two more hours

1. Add rate limiting per user, so nobody can burn through the free AI quota.
2. Stream the AI response so the lyrics show up as they are written instead of after a wait.
3. Add a credits history table that records every spend and refund, and a backup AI provider in case the first one fails.