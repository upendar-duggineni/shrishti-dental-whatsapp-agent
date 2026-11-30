# Product Spec: Srishti Dental WhatsApp Agent (simulated)

## Context
Srishti Dental Clinic (Madhapur, Hyderabad) has no WhatsApp Business API access. We simulate the full
WhatsApp experience: a React chat UI that looks like WhatsApp, a FastAPI backend, and a LangGraph agent
(Claude Haiku 5.5) that answers from the clinic knowledge base and follows up on campaigns.

## Users
| User | Goal |
|---|---|
| Website visitor / prospective patient | Ask about services, timings, location, doctor, booking, pricing |
| Campaign recipient | See an offer, tap "I'm Interested" / "Not Interested", ask questions about the offer |
| Clinic staff (demo operator) | Trigger any of 3 campaigns from a simulation panel |

## Journey 1: Website to WhatsApp enquiry (Requirement 1)
1. Visitor opens the mock clinic website and sees a floating WhatsApp icon.
2. Click opens the WhatsApp-style chat with a welcome message.
3. Visitor asks a question (services, timings, location, doctor, pricing, booking, emergency).
4. Agent searches the knowledge base (the clinic PDF content) and answers only from it.
5. Unknown or unpublished facts -> agent says it is not sure and shares the clinic phone/WhatsApp.

## Journey 2: Campaign follow-up (Requirement 2)
1. Operator clicks one of 3 campaign buttons in the simulation panel.
2. The campaign message appears in chat "from the clinic" with two reply buttons: **I'm Interested**, **Not Interested**.
3. **I'm Interested** -> agent acknowledges, summarises key campaign details, guides toward booking.
4. **Not Interested** -> short polite reply, optionally asks for a reason once, never pushes.
5. Free-text after a campaign -> answered using that campaign's details plus the knowledge base.

## Acceptance criteria
- AC1: Chat UI is recognisably WhatsApp (header, wallpaper, bubbles with tails, ticks, typing indicator, input bar).
- AC2: Asking "where are you / timings / do you do Invisalign / root canal in one sitting" gives correct answers from the KB.
- AC3: Asking the price of a regular treatment never yields a number; agent offers a consultation + phone/WhatsApp.
- AC4: Each of the 3 campaigns renders with exactly two buttons.
- AC5: After "I'm Interested", "what is the validity?" returns the campaign's own validity.
- AC6: "Not Interested" gets a brief polite reply with no sales push; a later reason is thanked briefly.
- AC7: Off-topic or unknown questions do not produce invented facts.
- AC8: Conversation memory persists per session (agent remembers active campaign and earlier turns).
- AC9: Page refresh keeps the chat and the app still works against the live backend.
- AC10: `GET /health` returns 200 on the deployed backend.

## Out of scope
Real WhatsApp API, real booking calendar, payments, authentication, persistent database.
