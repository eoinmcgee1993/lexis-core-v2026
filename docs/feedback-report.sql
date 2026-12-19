-- docs/feedback-report.sql
--
-- Answers to the one-question feedback prompt
-- (frontend/src/components/QuickFeedback.jsx), stored as `feedback_given`
-- analytics events. Paste into the Supabase SQL editor. Read-only.
--
-- `where` is which question: session_end ("How was that practice?") or
-- checkout_cancel ("What stopped you today?"). `reason` is the answer code
-- (FEEDBACK_REASONS in backend/app.mjs), the same in English and Thai.

-- 1. How often each answer was picked, last 90 days.
SELECT metadata->>'where'  AS question,
       metadata->>'reason' AS answer,
       count(*)            AS answers
FROM public.analytics_events
WHERE event_name = 'feedback_given'
  AND created_at > now() - interval '90 days'
GROUP BY 1, 2
ORDER BY 1, 3 DESC;

-- 2. Every comment, newest first, with the answer it came with and where
--    the visit came from.
SELECT created_at,
       lang,
       metadata->>'where'  AS question,
       metadata->>'reason' AS answer,
       metadata->>'note'   AS comment,
       metadata->>'src'    AS source
FROM public.analytics_events
WHERE event_name = 'feedback_given'
  AND metadata ? 'note'
ORDER BY created_at DESC
LIMIT 200;
