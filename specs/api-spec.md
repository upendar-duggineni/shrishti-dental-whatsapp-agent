# API Spec (FastAPI)

Base URL: `VITE_API_URL`. CORS allows origins in env `FRONTEND_ORIGINS` (comma separated).

## GET /health
`200 {"status":"ok"}`

## GET /campaigns
`200 [{"id":1,"title":"Free Dental Check-up Camp","buttons":[{"id":"c1:interested","title":"I'm Interested"},{"id":"c1:not_interested","title":"Not Interested"}]}, ...]`

## POST /campaigns/{id}/send
Request: `{"session_id":"string"}`
Effect: stores the campaign message in the session memory and marks `campaign_status="sent"`.
Response `200`:
```json
{"session_id":"s1","campaign_id":1,"campaign_status":"sent",
 "replies":[{"id":"uuid","type":"interactive","text":"...","buttons":[{"id":"c1:interested","title":"I'm Interested"},{"id":"c1:not_interested","title":"Not Interested"}],"timestamp":"ISO-8601"}]}
```
`404` unknown campaign.

## POST /chat
Request (exactly one of `message` / `button_id`):
```json
{"session_id":"s1","message":"What are your timings?"}
{"session_id":"s1","button_id":"c1:interested"}
```
Response `200`:
```json
{"session_id":"s1","campaign_id":1,"campaign_status":"interested","mode":"campaign",
 "replies":[{"id":"uuid","type":"text","text":"...","buttons":[],"timestamp":"ISO-8601"}]}
```
Errors: `422` invalid body; `400` bad button id. LLM failure returns `200` with a safe fallback reply pointing to the clinic phone.

## Button id format
`c{campaign_id}:{interested|not_interested}`

## Memory
Per `session_id` (LangGraph MemorySaver, in-process). Restarting the backend clears memory.
