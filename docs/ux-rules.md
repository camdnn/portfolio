# UX Rules (Behavior & Psychology)

Apply these principles to every flow, screen and component. When reviewing existing code, audit against these rules, list violations by screen, and propose fixes before implementing them.

## Reduce Effort
- **Cognitive load:** remove anything on a screen that costs mental effort without helping the user.
- **Hick's law:** fewer choices mean faster decisions. Limit options per screen; move secondary options into menus.
- **Miller's law:** people hold about 5–7 items in mind. Chunk information into small groups (e.g. split phone numbers, group settings).
- **Progressive disclosure:** show essentials first; reveal advanced options only on request.
- **Recognition over recall:** let users pick from visible options (recent items, suggestions, autocomplete) instead of remembering and typing.
- **Tesler's law:** complexity that can't be removed should be carried by the app, not the user (smart defaults, auto-detection, inferring values).
- **Occam's razor:** when two solutions work equally well, choose the one with fewer parts.

## Targets & Input
- **Fitts's law:** primary actions are large and placed near where the pointer or thumb already is.
- Touch targets are **at least 44×44px**. For small icons, extend the hit area with a `::before` pseudo-element and negative inset rather than enlarging the visual.
- **Postel's law:** accept messy input (extra spaces, any casing, varied date/phone formats) and normalize it. Output is always clean and consistent.

## Responsiveness
- **Doherty threshold:** respond to every input within 400ms. If real work takes longer, use optimistic updates, skeleton loaders or progress indicators.
- **Parkinson's law:** make tasks quicker than people expect (autofill, one-tap actions, fewer steps).

## Familiarity
- **Jakob's law:** follow conventions users know from other apps — nav placement, icon meanings, form patterns, gestures. Innovate on value, not on basics.
- **Paradox of the active user:** nobody reads docs. Teach in context with inline hints, empty-state guidance and tooltips at the moment of need.

## Focus & Prioritization
- **Pareto principle:** ~80% of usage comes from ~20% of features. Make that 20% fastest to reach; don't let rare features crowd the main UI.
- **Serial position effect:** put the most important items first and last in lists and navigation.
- **Default effect:** most people keep the default. Choose defaults that serve the user's interest, and make them the recommended option.

## Motivation & Memory
- **Zeigarnik effect:** unfinished tasks stick in memory. Show incomplete states (e.g. "2 of 5 steps done", draft indicators) to bring users back.
- **Goal-gradient effect:** people push harder near the finish. Show progress bars in multi-step flows, and consider giving a head start (step 1 pre-completed).
- **Peak-end rule:** people judge an experience by its best moment and its ending. Invest in a delightful high point and a satisfying finish (success screens, confirmations).
