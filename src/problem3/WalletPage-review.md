# WalletPage Code Review

File reviewed: `src/problem3/WalletPage.tsx`

## Findings (ordered by severity)

### 1. Broken filter condition due to wrong variable name

- Location: `src/problem3/WalletPage.tsx:38`
- Issue: The code checks `lhsPriority > -99`, but `lhsPriority` is not defined in this scope.
- Suggested fix: Replace `lhsPriority` with `balancePriority`.

### 2. Filter logic keeps zero/negative balances instead of positive balances

- Location: `src/problem3/WalletPage.tsx:39`
- Issue: Current condition returns `true` when `balance.amount <= 0`.
- Impact: The UI includes empty/invalid balances and drops valid positive balances.
- Suggested fix: Invert condition to keep positive balances (e.g. `balance.amount > 0`) while still checking priority validity.

### 3. Incorrect variable use when rendering wallet row

- Location: `src/problem3/WalletPage.tsx:56`
- Issue: Rows are built from `sortedBalances`, but `formattedAmount` expects a formatted field from `formattedBalances`.
- Suggested fix: Build rows from `formattedBalances` instead of `sortedBalances`.

### 4. Sort comparator can return `undefined`

- Location: `src/problem3/WalletPage.tsx:45-53`
- Issue: Comparator has no explicit return when priorities are equal.
- Suggested fix: Add `return 0` in the equality path.

### 5. Incorrect `useMemo` dependencies

- Location: `src/problem3/WalletPage.tsx:54`
- Issue: `sortedBalances` memo depends on `[balances, prices]`, but `prices` is not used.
- Suggested fix: Change dependency list to `[balances]` or add a comment to explain why prices variable is included.

### 6. `any` type in `getPriority`

- Location: `src/problem3/WalletPage.tsx:17`
- Issue: `blockchain: any` disables type safety.
- Suggested fix: Narrow to a string-based union, enum or at least `string`.

### 8. `WalletBalance` interface is missing `blockchain` field used by logic

- Location: `src/problem3/WalletPage.tsx:1-4`, usage at `src/problem3/WalletPage.tsx:35,44,45`
- Issue: The code reads `balance.blockchain`, but `WalletBalance` does not define it.
- Suggested fix: Add `blockchain` to the balance type or use the hook’s exported type directly if available.

### 9. Using array index as React key

- Location: `src/problem3/WalletPage.tsx:71`
- Issue: `key={index}` is unstable under list reorder/insert/remove.
- Suggested fix: Use a stable key (e.g. blockchain+currency or a unique id from the balance object).

### 10. Unused `children` from props

- Location: `src/problem3/WalletPage.tsx:13`
- Issue: `children` is destructured but never rendered.
- Suggested fix: Either render `{children}` intentionally or remove from destructuring.
