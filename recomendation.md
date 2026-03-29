
---

## DocFlow Code Review

### 🔴 Real Problems (Fix These)

**1. Race condition with `bankInfo` across parallel chunks**
In [page.tsx](cci:7://file:///Users/user/Documents/Code/ken/docflow-web/src/app/page.tsx:0:0-0:0), `bankInfo` is a plain `let` variable that multiple chunks update simultaneously (it's the first chunk's job to set `bank` and `period`). Since chunks run in parallel, chunk 2 might send `bank: ''` to the API before chunk 0 has finished and written `bankInfo.bank`. This can cause incorrect bank context being sent to the AI.

**2. No file size / page limit**
There's zero guard on how big a PDF can be. A 500-page statement would spawn ~167 API calls. The user will see no error — it'll just silently burn through money and potentially hit rate limits.

**3. The API key check is in the wrong place** ([route.ts](cci:7://file:///Users/user/Documents/Code/ken/docflow-web/src/app/api/extract/route.ts:0:0-0:0) line 26)
The key is used to create the `anthropic` client at line 4 (module level), *before* the check at line 26. If the key is missing, the client is already constructed with an empty string and will just fail with a different error. The check should happen before the client is created — or better, at startup.

**4. Using array index as React key** ([TransactionTable.tsx](cci:7://file:///Users/user/Documents/Code/ken/docflow-web/src/components/TransactionTable.tsx:0:0-0:0) line 36)
```tsx
key={idx}  // ❌ unstable — causes rendering bugs when list updates during streaming
```
Since results stream in incrementally, using the index as a key means React can't tell which rows are new vs old. It should use something like `${t.date}-${t.description}-${idx}`.

**5. [BankInfo](cci:2://file:///Users/user/Documents/Code/ken/docflow-web/src/app/page.tsx:14:0-18:1) interface is duplicated**
The same [BankInfo](cci:2://file:///Users/user/Documents/Code/ken/docflow-web/src/app/page.tsx:14:0-18:1) interface is defined separately in [page.tsx](cci:7://file:///Users/user/Documents/Code/ken/docflow-web/src/app/page.tsx:0:0-0:0), [excel-generator.ts](cci:7://file:///Users/user/Documents/Code/ken/docflow-web/src/lib/excel-generator.ts:0:0-0:0), and [ResultsPanel.tsx](cci:7://file:///Users/user/Documents/Code/ken/docflow-web/src/components/ResultsPanel.tsx:0:0-0:0). If you add a field (like `accountNumber`), you have to remember to update all 3 places. It should live in one shared file.

---

### 🟡 Things That Could Be Better

**6. The whole page is one giant component**
[page.tsx](cci:7://file:///Users/user/Documents/Code/ken/docflow-web/src/app/page.tsx:0:0-0:0) handles file selection, PDF extraction, chunking, concurrency, API calls, and state — all in one 260-line function. This makes it hard to test or modify. The [processFile](cci:1://file:///Users/user/Documents/Code/ken/docflow-web/src/app/page.tsx:51:2-194:4) logic should be extracted into a custom hook like `useDocumentProcessor`.

**7. No loading state for images**
Image uploads go through one API call with no progress at all — `progress` jumps straight from 0 to 100. The user sees a blank screen with no feedback.

**8. No way to edit transactions before downloading**
The extracted transactions go straight to Excel. If the AI miscategorises something (which happens often), there's no way to fix it in the UI — the user has to manually edit the Excel file after downloading.

**9. Category colours have a bug** — [CategorySummary.tsx](cci:7://file:///Users/user/Documents/Code/ken/docflow-web/src/components/CategorySummary.tsx:0:0-0:0) line 4 and 12:
```ts
'Travel & Transportation': '#3df5a0',
'Income / Credit': '#3df5a0',  // same colour!
```
Both share the exact same green, which is confusing in the category summary grid.

**10. PDF pages processed sequentially inside [extractTextFromPdf](cci:1://file:///Users/user/Documents/Code/ken/docflow-web/src/lib/pdf-processor.ts:0:0-30:1)**
The PDF text extraction loop (`for let i = 1; i <= pdf.numPages`) runs page by page. For a 100-page PDF you could parallelise this with `Promise.all` and get much faster extraction.

**11. No currency flexibility**
Everything is hardcoded to `£`. If someone uploads a USD or EUR statement, amounts still show as `£`. The AI already extracts the bank name — you could infer the currency from it or let the user select it.

**12. The `xlsx` package version is outdated and has a known vulnerability**
`xlsx: ^0.18.5` — SheetJS's npm package hasn't been maintained since 2023. Consider using the community fork `@sheet/core` or `exceljs` instead.

---

### 🟢 What's Actually Done Well
- The parallel chunk processing with concurrency limiting is solid
- Incremental results rendering (showing results as they come in) is a great UX touch
- Clean component separation
- The prompt engineering is well structured

Want me to fix any of these? I can prioritise whichever ones matter most to you.