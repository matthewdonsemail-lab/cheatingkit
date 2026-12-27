# How the windows work together

Every window a visitor can open runs on a state machine (XState). A move that isn't drawn here can't happen: an answer that comes after somebody went on is ignored. The drawings are made from the machines, `src/cyber/checkFlow.js` and `src/components/flows.js`, by `node scripts/maintenance/flow-drawing.mjs --write`.

```mermaid
flowchart LR
  breach["BreachKit's page"] -->|website typed there| cyber["CyberKit's page"]
  cyber -->|website typed| check["The check"]
  cyber -->|open your report| report["The report"]
  check -->|ready| report
  report -->|pay| stripe["Stripe's own page"]
  stripe -->|back| report
  check & report & breach -.->|talk to us, on top| meet["Booking a call"]
```

- **Closing** any window keeps where it was. The check goes on at node03 without the page.
- **Coming back:** the same website and a confirmed work email lead to the same check or report. With the code from the results, no new check is made.
- **The confirmation** lasts 30 minutes and is for one company's domain. When it runs out, the email step comes back and says why.
- **On your own computer** CyberKit's `scripts/localReport.py` runs all of it, with stand-ins for the email, for Stripe and for the reading.

<!-- flow:start -->
### Checking a website and reading the report

```mermaid
flowchart TD
  plan["Your check: every step"]
  email["Confirm your work email"]
  going["We’re reading it"]
  late["Takes longer than it should"]
  notRead["We couldn’t read it"]
  ready["Your results are ready"]
  enter["Open your report: website and code"]
  checking["Checking the code"]
  reading["Putting the report together"]
  stopped["We had to stop"]
  summary["How much we found"]
  full["The report, locked or whole"]
  pay["Pick a plan"]
  paying["Asking Stripe"]
  page -->|website typed on the front page| plan
  plan -->|confirm my email| email
  plan -->|we wrote to you| enter
  email -->|email confirmed| going
  node03 -->|the confirmation ran out| email
  node03 -->|open it| reading
  enter -->|send| checking
  enter -->|open it| reading
  enter -->|see the summary| summary
  enter -->|back from Stripe| paying
  checking -->|no match| enter
  checking -->|open it| reading
  reading -->|see the summary| summary
  reading -->|it broke| stopped
  stopped -->|open it| reading
  summary -->|see the report| full
  full -->|see the summary| summary
  full -->|open the whole report| pay
  pay -->|see the report| full
  pay -->|see the summary| summary
  paying -->|see the summary| summary
  paying -->|open it| reading
  page(["The front page"])
  subgraph node03["The check, as far as node03 is"]
    going --> late
    going --> notRead
    going --> ready
    late --> ready
    late --> notRead
    notRead -->|try again| going
  end
```

Closed, then opened with the button at the top: goes to “Open your report: website and code”.

Signed out, or “Finish and sign out”: goes to “Open your report: website and code”.

### BreachKit

```mermaid
flowchart TD
  enter["Open your report: website and code"]
  checking["Checking the code"]
  full["The breach report"]
  enter -->|send| checking
  enter -->|it opens| full
  checking -->|no match| enter
  checking -->|it opens| full
```

Signed out, or “Finish and sign out”: goes to “Open your report: website and code”.

### Booking a call

```mermaid
flowchart TD
  about["About you"]
  pick["Pick a time"]
  booked["Booked"]
  about -->|next| pick
  pick -->|back| about
  pick -->|the address is wrong| about
  pick -->|book| booked
  booked -->|done| about
```
<!-- flow:end -->
