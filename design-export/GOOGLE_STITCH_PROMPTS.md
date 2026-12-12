# Buzzit — Google Stitch & UI/UX Design Prompt Pack

Use these files and prompts in **Google Stitch** (`stitch.withgoogle.com`), **Figma**, or another UI design agent to redesign or refine Buzzit's mobile UX.

> **Tip for Google Stitch:** Upload screenshots of `buzzit-screens.html` alongside the **Global Design System** prompt + the individual screen prompt you want to redesign, then export the result directly from Stitch to **Figma** (or HTML/React).

---

## 1. Global Design System Prompt (Paste First in Google Stitch)

> Design a sleek, dark-mode mobile fintech app UI (**390x844**, Indian micro-investing app in **INR ₹**) named **Buzzit** ("BZ" monogram).
>
> **Visual Aesthetic:**
> - Deep obsidian dark canvas (`#0D0D0D`), elevated dark glass cards (`#141414` with subtle `rgba(255,255,255,0.08)` 1px borders), and a signature brushed metallic silver-grey gradient (`#E5E7EB` -> `#9CA3AF` -> `#6B7280`) with crisp `#000000` ink on primary hero cards and CTAs.
> - Accents: Emerald `#10B981` (positive returns / active listeners), Amber `#F59E0B` (attention / food category), Red `#EF4444` (alerts / transport), Violet `#8B5CF6`, Blue `#3B82F6`.
> - Typography: **Inter**, bold geometric uppercase micro-labels (`9px–10px`, tracking `1.5px–2px`), high-contrast large currency numerals (`₹17,420`).
> - Corner radii: Large `28px–34px` rounded cards, full pill `999px` buttons and status badges.
> - Persistent top header (`BZ` badge + `BUZZIT`, language selector icon, notification bell with count badge `2`), persistent 5-tab bottom navigation (`Home`, `Wealth Lab`, `Streaks`, `Budget`, `Profile`), and a floating circular white AI Assistant button (`Bot` icon) above the bottom nav.

---

## 2. Screen-by-Screen Prompts

### Screen 1: Home Dashboard (`HomeTab`)
> Redesign the **Buzzit Home Dashboard** mobile screen (390x844, dark `#0D0D0D` theme):
> 1. **Metallic Silver Hero Card:** Label "TOTAL PORTFOLIO", large value "₹17,420", green/black pill "+22%", "SHOW CHART" toggle (revealing timeframe pills `1D 1W 1M 6M 1Y ALL` and a dual line chart comparing Invested vs Value), and bottom 2-column split: `INVESTED ₹14,280` | `RETURNS +₹3,140`.
> 2. **Portfolio Holdings & ₹100 Auto-Sweep Card:** Shield icon, "PORTFOLIO HOLDINGS", live status subtitle (`Auto-Detect Active (SMS + Notif)` in green or setup prompt in amber), "PENDING INVESTMENT (AUTO-SWEEPS AT ₹100)" with `₹42/₹100` ratio and progress bar.
> 3. **Recent Activity Feed:** Header "RECENT ACTIVITY" + `SYNC SMS` chip + `₹18 COLLECTED`, followed by transaction cards (`Zomato ₹247 spent` -> `+ ₹3`, `Uber ₹184 spent` -> `+ ₹6`, `Starbucks ₹312 spent` -> `+ ₹8`) tagged `AUTO`.
> 4. **Dual Action Pill Buttons:** Brushed silver primary button `+ ADD MONEY` and dark outline button `LOG SPEND`.
> 5. **Dashed Daily Auto-Deposit Card:** `Daily Auto-Deposit` (`₹50/DAY • AUTOMATED`) with toggle switch.

### Screen 2: Wealth Lab (`WealthLabTab`)
> Redesign the **Buzzit Wealth Lab** mobile screen (390x844, dark `#0D0D0D` theme):
> 1. Title `WEALTH LAB` with subtitle "Experiment with your financial future".
> 2. **Active Goals Section:** Header `ACTIVE GOALS` + pill button `+ NEW GOAL`. Goal cards showing icon, goal name (e.g. `DREAM HOUSE`), target `₹5,00,000`, percentage pill `24%`, progress bar, `Saved: ₹1,20,000` / `₹5,00,000`, projection `3.8 years to go`, and `INVEST MORE` button.
> 3. **SIP Calculator Card:** Three interactive sliders (`MONTHLY INVESTMENT ₹5,000`, `INVESTMENT PERIOD 10 years`, `EXPECTED RETURNS 12%`), two side-by-side summary tiles (`TOTAL VALUE ₹11,61,695` in dark card, `WEALTH GAINED ₹5,61,695` in brushed silver gradient card), and a donut chart breaking down `Invested` vs `Returns`.

### Screen 3: Streaks & Achievements (`StreaksTab`)
> Redesign the **Buzzit Streaks** gamification mobile screen (390x844, dark `#0D0D0D` theme):
> 1. **Streak Hero Card:** Centered white circle with black flame icon and overlapping `x7` pill badge, headline `7 DAY STREAK`, subtitle `CONSISTENCY IS THE NEW WEALTH.`, pill `★ 1250 REWARD POINTS`, and 2-column footer `LONGEST: 12 DAYS` | `RANK: PRO SCOUT`.
> 2. **Achievements List:** Cards for `First Investment (+100 pts)`, `3 Day Streak (+150 pts)`, `7 Day Streak (+300 pts)` with checkmarks, and locked/dimmed cards for `14 Day Streak (+500 pts)`, `30 Day Streak (+1000 pts)`, and `Goal Achiever (+500 pts)`.

### Screen 4: Budget Control (`BudgetTab`)
> Redesign the **Buzzit Budget Control** mobile screen (390x844, dark `#0D0D0D` theme):
> 1. Header `BUDGET CONTROL` / `STAY ON TRACK WITH YOUR SPENDING`.
> 2. **Limit & Spend Card:** `MONTHLY LIMIT` slider (`₹30,000`), `TOTAL SPENT ₹10,000` paired with green status pill `✓ ₹20,000 LEFT`, and linear progress bar.
> 3. **Donut Chart:** Large multi-color donut chart with center label `USAGE 33%`.
> 4. **2-Column Category Grid:** Color-coded icon tiles for `Food & Dining ₹4,850` (amber), `Shopping ₹3,200` (emerald), `Transport ₹1,950` (red).

### Screen 5: Profile & Auto Round-Up Detection (`ProfileTab`)
> Redesign the **Buzzit Profile & Spend Detector** mobile screen (390x844, dark `#0D0D0D` theme):
> 1. Centered avatar circle (`IU`), `Investor User`, `user@buzzit.ai • Pro Member`, and `Switch / Sign In` pill button.
> 2. **Auto Round-Up Detection Card (`NATIVE READY` green badge):**
>    - Sub-card `1. Bank & UPI SMS` (`ACTIVE` / `OFF`) with `ALLOW SMS ACCESS` + `SYNC SMS` buttons.
>    - Sub-card `2. UPI App Notifications` (`ACTIVE` / `OFF`) with `ENABLE NOTIFICATION ACCESS` + `APP INFO` buttons and Android 13+ tip.
>    - Compact `RECENT DETECTOR ACTIVITY` log showing live parsed SMS/notification statuses (`SMS • HDFCBK | MATCHED ₹247`).
> 3. **Round-Up Settings Card:** Slider `Round to nearest ₹10` (`₹10–₹100`).
> 4. **Settings Menu & Leadership Card:** Rows for `Security & Privacy`, `Notifications`, `Help & Support`, and dashed card `BUZZIT LEADERSHIP` (`FOUNDER & CEO: ANSH GUPTA`, `CTO: BHAVYA GUPTA`).

### Screen 6: Buzzit AI Assistant & Log Spend Modals
> Design two dark glassmorphism modal overlays for **Buzzit**:
> 1. **Buzzit AI Chat Bottom Sheet:** Crisp white top bar (`BUZZIT AI` + close `X`), dark chat thread with white user bubbles and translucent dark bot bubbles, and rounded pill input `TYPE A MESSAGE...` + send button.
> 2. **Record Spend & Round Up Modal:** Segmented toggle (`Enter Amount` | `Paste SMS / UPI`), inputs for amount `₹` and merchant or raw SMS paste box, and brushed silver `ROUND UP` CTA.
