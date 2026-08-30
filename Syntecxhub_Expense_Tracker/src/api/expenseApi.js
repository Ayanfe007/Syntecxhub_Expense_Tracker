// ---------------------------------------------------------------------------
// API layer: the ONLY file that knows how to talk to the backend.
//
// Components just say "give me the expenses" - they never see URLs or
// fetch details. If the API moves or changes format, you edit ONE file.
// (Security analysts love this separation: it makes it easy to audit
//  exactly where data enters the app - "input & output paths".)
// ---------------------------------------------------------------------------

const API_URL = '/api/expenses' // relative URL -> same origin as the app

export async function fetchExpenses() {
  const response = await fetch(API_URL)

  // fetch() does NOT throw on HTTP errors like 404/500 - it just resolves
  // with response.ok === false. We must check it ourselves (this is the
  // kind of edge case that makes apps feel "buggy" if skipped).
  if (!response.ok) {
    throw new Error(`API request failed (HTTP ${response.status})`)
  }

  // response.json() parses the JSON body and resolves with the data.
  return response.json()
}
