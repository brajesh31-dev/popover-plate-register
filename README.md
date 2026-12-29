# Popover Plate Register

![Original floating proof collection](site/art/cover.svg)

Original fictional editorial mark archive and native HTML popover study. [Visit the site](https://brajesh31-dev.github.io/popover-plate-register/) after verified hosted deployment. Compare auto and manual popovers with actual declarative buttons and reversible local preview. No real goods, orders, accounts or private information.

## Contents

- [The plate archive](#the-plate-archive)
- [Two native popover modes](#two-native-popover-modes)
- [Preview and applied proof](#preview-and-applied-proof)
- [Transactions](#transactions)
- [Run and verify](#run-and-verify)
- [Accessibility privacy and provenance](#accessibility-privacy-and-provenance)

## The plate archive

Four canonical documents provide original editorial cover, illustrated plate archive, interactive register and explanatory notes. Custom404 is separate and excluded from sitemap. The navy, warm paper, amber, jade and original geometric plates construct a print-study identity. Five local original SVG art files document the collection.

| ID | Label | Shape |
|---|---|---|
| ink-bar | Ink bar | Bar |
| amber-bar | Amber bar | Bar |
| jade-ring | Jade ring | Ring |
| violet-ring | Violet ring | Ring |
| clay-cross | Clay cross | Cross |
| slate-cross | Slate cross | Cross |

The six symbolic choices are invented here, not real print processes or products. Initial applied Ink bar. All previews use the same pure finite choices and actual SVG geometry.

## Two native popover modes

The register contains two actual native HTML popovers: one popover=auto, one popover=manual. Declarative opener buttons set popovertarget and popovertargetaction=show. Explicit Close preview and Commit plate buttons set native hide targets. The browser establishes the top layer and native close behavior. No fake overlay, backdrop, modal focus trap or inert background is implemented.

Auto popovers respond to light dismiss (outside pointer action) and close requests such as Escape. Manual popovers are not light-dismissed and do not respond to those close requests; an explicit hide action closes them. In both cases the page remains nonmodal. The Outside probe button is a harmless local counter to demonstrate background access even while a popover is open. Outside clicking an auto popover closes it; outside clicking a manual popover leaves it open. Escape similarly closes auto while manual remains open.

The app observes actual native beforetoggle and toggle events. On beforetoggle opening, it captures an independent preview of the currently applied plate. On closing it discards that session. Native toggle event refreshes actual :popover-open receipts and raises count. Real browser events may coalesce rapid state changes, so counts reflect observed events rather than simulated transitions. The native browser owns the visibility of the element. Explicit Close or Commit restores focus to the corresponding opener after the native toggle event. No universal focus promise is made for implicit light dismiss and no modal containment is claimed.

## Preview and applied proof

Each open popover provides a labelled native select. Selecting another plate only changes its own preview, actual miniature SVG and name receipt. The applied proof remains fixed unless explicit Commit plate is clicked. If both popovers are open, their preview sessions are independent and a commit acts against the latest applied plate. Dismissal never commits. The native close event discards the session, including on light dismiss or Escape. The two preview positions are bottom-right/bottom-left on wide screens; on narrow screens Auto uses upper placement when both are open. The browser may light-dismiss Auto when interacting elsewhere; manual remains independently dismissible.

Applied and preview drawing use actual SVG values: consistent 280×140 viewBox; bar x75 y49 width130 height42 fill; ring center (140,70), radius38, stroke width12; cross path M96 70h88M140 26v88 and stroke width12. Every mark has actual plate identity attributes and exact color. The literal plate name accompanies the drawing.

## Transactions

```mermaid
flowchart TD
  Applied[Applied plate] --> Open[Native beforetoggle open copies applied]
  Open --> Preview[Native select changes independent preview]
  Preview --> Commit{Explicit commit?}
  Commit -->|No| Close[Native close discards session]
  Commit -->|Yes changed| Store[Record previous applied and render new plate]
  Commit -->|Yes unchanged| Close
  Store --> Close
  Close --> Toggle[Native toggle updates receipt]
  Toggle --> Applied
  Applied --> Undo[Undo or Reset when both closed]
  Undo --> Applied
```

Only changed explicit commit records previous applied plate. A no-op commit records nothing. Undo restores preceding applied plate. Reset returns to Ink bar, zero outside probe count and empty history. Undo and Reset are disabled while either preview is open. Event counters are observed session diagnostics, not reset by Reset. Opening always initializes new draft to current applied plate. No persistent application storage or external transaction.

## Run and verify

Use modern Node for source tests. Static runtime has no external dependencies. Serve site/ over local HTTP to allow modules and use the home link to enter the register.

```sh
npm test
```

Independent finite model tests cover all 6 applied ×6 preview ×2 modes ×2 outcomes =144 transitions, including 60 changed commits. A second test enumerates 216 two-preview combinations against sequential latest-applied semantics and verifies independent previews. Domain failures reject invalid plate ID, mode, session and outcome. Model does not simulate native focus/light-dismiss; the browser fixture tests that actual behavior.

The pinned Pages workflow runs source tests and a pinned Playwright native Chromium fixture. Eight browser journeys use viewport1280/768/390/320 and both motion preferences. Assertions inspect actual native :popover-open, target attributes, beforetoggle/toggle counts, keyboard Enter, outside pointer/touch light dismiss, Escape, manual persistence on outside/Escape, explicit close and commit focus, applied and preview SVG state, history/undo/reset, viewport bounds, all canonical pages, custom404, first-party GET requests and page errors. Actual hosted results require execution, not assumption. CodeQL scans JavaScript/TypeScript and Actions with full JavaScript extraction.

## Accessibility privacy and provenance

Native buttons, target actions, labelled popover sections and select controls retain browser semantics and keyboard activation. Explicit close is available in both modes. This is not a modal dialog or menu replacement. Actual state text and applied/preview receipts communicate changes beyond color. Visible focus indicators and bounded scrolling popovers support narrow displays. No automatic motion or audio. No personal values requested, no real inventory, user data, external network lookup, account, form submission, tracking or application storage. Ordinary static hosting logs may exist.

- [WHATWG native HTML popover](https://html.spec.whatwg.org/multipage/popover.html) primary semantics for auto/manual states, light dismiss and declarative attributes.
- [W3C WAI disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/) broad action/label keyboard familiarity; no custom ARIA widget implementation claimed.
- [Framer Halden official listing](https://www.framer.com/marketplace/templates/halden/) broad editorial hierarchy only; no copied assets, examples, layout or affiliation.

[Model](docs/MODEL.md) · [Design](docs/DESIGN.md) · [Accessibility](docs/ACCESSIBILITY.md) · [Testing](docs/TESTING.md) · [Security](SECURITY.md) · [Contributing](CONTRIBUTING.md) · [Support](SUPPORT.md) · [Notice](NOTICE.md)
