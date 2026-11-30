# UI Spec (React + Vite)

## Screens
1. **Mock website**: clinic landing page (hero, services, timings, location) with a floating WhatsApp icon (bottom right).
2. **WhatsApp chat** (opens from the icon, fixed bottom-right panel; full-screen on mobile).
3. **Simulation panel** (fixed bottom-left card): 3 campaign trigger buttons + "Reset chat".

## Components
`App` > `MockWebsite`, `WhatsAppChat` (header, message list, bubbles, reply buttons, ticks, typing indicator, input bar), `SimPanel`.

## WhatsApp styling rules
- Header `#008069`, white text; back arrow, round avatar, name + verified tick, "online" / "typing...", video/call/menu icons.
- Wallpaper `#efeae2` with faint doodle pattern; date chip ("TODAY") centred.
- Outgoing bubble `#d9fdd3` right, incoming `#ffffff` left; radius 8px; tail on first bubble of a group; max width 80%; shadow `0 1px .5px rgba(11,20,26,.13)`.
- Timestamp 11px grey bottom-right inside bubble; ticks: sent (1 grey), delivered (2 grey), read (2 blue `#53bdeb`).
- Interactive reply buttons: separate white rounded cells under the bubble, blue text `#00a5f4`, reply-arrow icon, centred; selected one stays, buttons disabled after a tap.
- Typing indicator: incoming bubble with 3 bouncing dots; header shows "typing...".
- Input bar: `#f0f2f5`; emoji icon, white pill input, attach icon; green circular send button when text exists, mic otherwise.
- Font: Segoe UI / Helvetica Neue, 14.2px message text. `*bold*` rendered bold. Newlines preserved.
- Chat history and session id persist in localStorage.

## Behaviour
- Tapping a reply button adds the user's bubble (button title), disables that button group, shows typing, then the reply.
- Triggering a campaign opens the chat and appends the campaign message with its buttons.
