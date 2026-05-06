# TODO

## What was fixed
- Updated `src/web/pages/Requests.tsx` to load requests from the MCP/HTTP API (`requestsAPI.getAllRequests`) and create new requests via the API (`requestsAPI.createRequest`), then reload the list.

## Remaining issues
- Ensure `src/apiServer.ts` is running. Right now `package.json` does not contain an `api:dev` script, so `/api/requests` may be unavailable.

## Next steps
- [ ] Add `api:dev` script to `package.json` (run `tsx src/apiServer.ts`).
- [ ] Update `DEVELOPMENT.md`/`README.md` with correct start commands.
- [ ] Verify end-to-end: create request -> check `src/data/requests.json` updated -> UI refreshes.

