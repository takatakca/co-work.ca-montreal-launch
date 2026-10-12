# CO-WORK office product facts — release validation sheet

**Owner decision:** office coworking replaces former commercial-kitchen site at co-work.ca.
**Status:** ALL PHYSICAL INVENTORY, PRICES, RATINGS AND COUNTS BELOW ARE UNVERIFIED.
The source code contains these figures; repository presence is not evidence of real locations or real customers.

## Locations displayed by the current app

| Location | Area label | Displayed rating | Displayed reviews | Displayed day pass | Displayed monthly membership | Owner verification |
|---|---|---:|---:|---|---|---|
| Downtown Sainte-Catherine | Sainte-Catherine corridor / Downtown | 4.8 | 126 | from C$54/day | from C$408/mo | [ ] |
| Old Montreal Saint-Antoine | Saint-Antoine Ouest / Old Montreal | 4.7 | 94 | from C$54/day | from C$408/mo | [ ] |
| Place Ville-Marie District | Place Ville-Marie district / Ville-Marie | 4.6 | 71 | from C$59/day | from C$448/mo | [ ] |

Source: `src/data/locations.ts`. Verify for **each**: exact physical address, legal right to advertise/offer the space, operational hours, capacity, amenities, photos/usage permission, availability, accurate ratings and independent review source.

**Do not publish invented customer ratings or review counts as genuine customer evidence.** If unverified, the release developer must remove those elements and associated structured data from public views until real evidence exists.

## Office products/prices currently displayed

| Product | Stated starting price / claim | Owner approved? |
|---|---|---|
| Day Pass | C$54/day | [ ] |
| Coworking Membership | C$408/month | [ ] |
| Dedicated Desk | C$625/month | [ ] |
| Private Office | Quote requested | [ ] |
| Meeting Rooms | C$45/hour | [ ] |
| Virtual Office | C$99/month | [ ] |
| Event Space | Quote requested | [ ] |
| Team Suite | Quote requested | [ ] |

Source: `src/data/products.ts`.

If a service or physical location is *planned but not operational*, its description must say so clearly, and checkout/reservation pathways must not imply guaranteed availability. If prices are illustrative, mark them clearly as estimates only if approved by the owner and consistent with applicable law; otherwise remove or replace with a neutral request-a-quote flow.

## Additional go-live sign-offs

- [ ] Correct legal entity and official business address.
- [ ] Verified public contact email and responsible recipient.
- [ ] Terms, privacy, Quebec language requirements and consent behavior.
- [ ] Correct list of accessible services and user role entitlements.
- [ ] Real inventory or clear not-yet-available indication for every location.
- [ ] No misleading testimonials, ratings, staff photographs or fabricated occupancy statistics.
- [ ] Confirm former restaurant brand sites and ordering histories are archived/independently accessible.
- [ ] Product owner approves reviewed version/commit before `co-work.ca` cutover.

Production release gate: https://github.com/takatakca/co-work.ca-montreal-launch/issues/3.
