# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

A team of colleagues in one room (or on a call with a shared screen): an offsite, a team meeting, the end of a week. 3 to 20 play at once. One person hosts from a laptop on a TV or projector and often plays the room more than the software. Everyone else joins on their own phone in seconds, with no account and no install. (Inferred from the README and the playtest protocol: ages and tech comfort are mixed, some players arrive late, some are shy.)

## Product Purpose

Get a group of people who work together to laugh about each other, in ten minutes, without preparation. Success is people looking up from their phones and at each other.

## Positioning

The content is the people in the room. Everyone answers or votes in secret, then the shared screen gives the answers back with names on them. Nothing on the shared screen gives a secret away before the reveal.

## Operating Context

- Shared screen: 1366x768 laptop to a 4K TV, seen from 2 to 6 metres, often in a bright meeting room, sometimes in the evening.
- Phone: held in one hand, looked at for seconds at a time, on flaky office wifi.
- A room is opened with a four-letter code. Late joiners watch until the next round.

## Capabilities and Constraints

- Guess Who Said It (3 to 12 players): everyone answers a prompt; the answers go up without names; each player guesses who wrote which; a point per right guess.
- Most Likely To (3 to 20 players): everyone votes for a person; the board shows the tally, never who voted for whom.
- Hosts can use the built-in questions, add themed packs, reorder, or write their own.
- All authors are revealed in one step, by the host. The game has no per-card reveal event.
- The host screen may show who has acted, never what. No accounts, no stored data, no photos of players: a name of up to 20 characters is all the app knows about a person.
- React, TypeScript, MUI. No new dependencies without asking.

## Brand Commitments

The name Klatchr. No other look, voice or asset is binding: the owner rejected both earlier looks (2026-12-27).

## Evidence on Hand

Built-in question packs in `packages/games`. There are no testimonials, customer names or usage figures, so none may be shown.

## Product Principles

1. The people are the show. Names and what they said outrank the software.
2. The reveal is the peak. Every other screen is quieter so that it can be loud.
3. The room looks up. Phones do one thing at a time and send eyes back to the shared screen.
4. A secret stays secret until the host reveals it.
5. Nobody is made small for losing or for skipping.

## Accessibility & Inclusion

WCAG AA contrast, 44px touch targets, full keyboard use on the host screen, reduced motion honoured. A player is never identified by colour alone.
