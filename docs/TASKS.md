# Buyyst tasks

The current task list, against `SIMPLIFICATION_SPECIFICATION.md` (§). It replaces `tasks.psv`, `admin-tasks.psv` and the
files generated from them, which are kept only as history.

**Status:** Ready, Not Started, In Progress, Blocked, Testing (built, not verified on a real database or service), Completed, Deferred, Removed.
"Real DB" blocker: there is no empty Supabase project to apply `supabase/setup.sql` to.

## Phase 1: audit and simplify
| ID | Task (§) | Depends | Status | Done when / evidence |
|---|---|---|---|---|
| S-01 | Audit and new task list (§2, §69–71) | | Completed | `SIMPLIFICATION_AUDIT.md`, this file |
| S-02 | Remove AliExpress sourcing (§3, §61) | | Completed | No sourcing code left; tests pass |
| S-03 | Remove homepage builder, promotions, pricing rules (§3) | S-01 | Completed | Pages gone; browser tests pass |
| S-04 | Remove suppliers, media, reviews, finance, analytics, system, flags pages (§3) | S-01 | Completed | Pages gone; tables and the registration flag kept |
| S-05 | New admin and super-admin sidebars (§37, §54) | S-03, S-04 | Testing | Regrouped; brands, collections, inventory, fulfilment and support kept for now |
| S-06 | Consolidate documentation (§70) | S-01 | Not Started | No duplicated information lost |

## Phase 2: foundation
| S-10 | Apply schema to an empty Supabase project (§66) | | Blocked | Real DB |
| S-11 | Sign-up, login, recovery, verification on a real project (§21) | S-10 | Testing | Each flow run once |
| S-12 | Roles and row-level security (§59, §67) | S-10 | Testing | `tests/db` pass; verify on real project |
| S-13 | Themes and brand (§7–10) | | Testing | Light, dark, mobile checked on every area |
| S-14 | Rate limiting and safe errors (§67) | | Not Started | Tests |

## Phase 3: storefront
| S-20 | Homepage sections: trending, ready stock, preorder, discounted, recently viewed (§13) | | In Progress | Real products only |
| S-21 | Carousel: configurable duration, mobile artwork (§14, §15) | | Testing | Swipe, pause, reduced motion |
| S-22 | Catalogue search, filters, sorting, pagination (§17) | | Testing | Server-side queries |
| S-23 | Product page: gallery, quantity, share, sticky buy bar, related (§18) | | In Progress | Out of stock cannot be bought |
| S-24 | Cart, guest and signed-in, revalidated on the server (§19) | S-10 | Testing | Survives sign-in |
| S-25 | Wishlist, merged after sign-in (§20) | S-10 | In Progress | |

## Phase 4: purchasing
| S-30 | Checkout collects contact and location details, confirms them (§21–23) | S-10 | Testing | Ghana phone validation; fees from settings |
| S-31 | Orders created on the server from the cart (§11, §46) | S-30 | Testing | Prices and stock recomputed |
| S-32 | Paystack initialise and verify, test mode (§24) | S-31 | Testing | Paid only after verification |
| S-33 | Paystack webhook: signature and duplicate protection (§24) | S-32 | Testing | Tests |
| S-34 | Display currency selector (§25) | | Not Started | Stored order currency unchanged |

## Phase 5: customer account
| S-40 | Overview and navigation (§26, §27) | S-31 | In Progress | |
| S-41 | Orders with filters and detail (§28) | S-31 | Testing | Own orders only |
| S-42 | Preorders with countdown (§29) | S-31 | In Progress | Never negative |
| S-43 | Details, phone numbers, locations (§31–33) | S-10 | In Progress | Order history unchanged by edits |
| S-44 | Notifications, sound, settings (§34, §35, §63) | S-10 | In Progress | No sound on load |

## Phase 6: admin
| S-50 | Data tables: search, filters, sort, pages, selection (§64) | | Testing | 172+ browser tests |
| S-51 | Forms: labels, errors, confirmation (§65) | | In Progress | React Hook Form and Zod where forms are complex |
| S-52 | Product list and actions (§39, §42) | | Testing | Archive keeps order history |
| S-53 | Product editor on one page (§40, §41) | | Testing | Images, variants, availability, stock together |
| S-54 | Multi-image upload and main image; optional description (§40) | | Testing | Upload not run against Cloudinary |
| S-55 | Image drag to reorder and replace (§40) | S-54 | Not Started | |
| S-56 | Categories with image upload and subcategories (§43) | S-54 | In Progress | |
| S-57 | Orders list and detail actions (§44, §45) | S-31 | Testing | No manual "paid" |
| S-58 | Customers list and detail (§50, §51) | S-10 | In Progress | |
| S-59 | Pickup locations (§52) | | Testing | Inactive ones hidden at checkout |
| S-60 | Banner upload, preview, order, schedule (§16, §78) | S-54 | Testing | Upload, preview, order and schedule exist; not run against Cloudinary |
| S-61 | Admin overview statistics (§36, §38) | S-31 | In Progress | Real numbers only |

## Phase 7: preorders and fulfilment
| S-70 | Preorder list (§47) | S-31 | Testing | |
| S-71 | Record arrivals and allocate, partial allowed (§48, §30) | S-31 | Testing | 12 of 20 case tested |
| S-72 | Change expected date with history and notice (§49) | S-31 | Testing | |
| S-73 | Availability notices: in-app, realtime, email (§30, §62) | S-71 | In Progress | Email needs approval to send |
| S-74 | Per-item fulfilment statuses (§46) | S-31 | In Progress | Mixed orders tested |

## Phase 8: super admin
| S-80 | Overview statistics (§55) | S-31 | In Progress | |
| S-81 | Users: list, detail, roles, suspend (§56) | S-10 | In Progress | |
| S-82 | Online users and guests (§57) | S-10 | Not Started | No external service |
| S-83 | Staff invite and removal; last Super Admin protected (§58) | S-10 | In Progress | |
| S-84 | Activity log with filters and detail (§60) | S-10 | In Progress | Cannot be edited |
| S-85 | Platform settings (§54) | | In Progress | |

## Phase 9 and 10
| S-90 | Product sourcing (§61) | | Removed | Owner asked for AliExpress removal |
| S-91 | Performance pass (§68) | | Not Started | Mobile measurements |
| S-92 | End-to-end tests (§75–79) | S-33, S-71 | Not Started | Run on a real test project |
| S-93 | Final verification (§80) | S-92 | Not Started | |

## Business information and policies (owner specification, `POLICY_SPECIFICATION.md`)
| ID | Task | Depends | Status | Done when / evidence |
|---|---|---|---|---|
| P-01 | Business settings form (§1, §9) | S-10 | Testing | `/super-admin/business`; not saved against a real database |
| P-02 | Delivery estimates and pickup hours, approval needed (§2, §3) | P-01 | Testing | Hidden until approved; browser test |
| P-03 | Pickup locations with hours and instructions (§3) | | In Progress | Admin page exists; per-location hours not yet a field |
| P-04 | Delivery, returns, preorder, FAQ, about pages (§2–7) | | Completed | Browser tests, both themes use tokens |
| P-05 | Contact page (§8) | S-10 | Testing | Message form needs a real database |
| P-06 | Footer links and redirects (§10) | | Completed | Browser test |
| P-07 | Super Admin only for business and policy changes; activity log (§9) | S-10 | Testing | RLS and audit trigger on `platform_settings` |
| P-08 | Keep policy version, delivery charge and terms on each order (§9) | S-31 | Testing | Needs order creation |
| P-09 | Owner approves fees, hours and periods; confirms email | P-01 | Blocked | Owner decision |
| P-10 | Privacy and Terms wording | | Blocked | No wording supplied |

## Support, pickup map and owner account (approved 2026-12-31)
| ID | Task | Depends | Status | Done when / evidence |
|---|---|---|---|---|
| H-01 | First Super Admin is the confirmed address in setting `owner_email` | S-10 | Testing | `tests/db/support.test.ts`; owner sets the address |
| H-02 | Pickup map, directions, hours on checkout, contact and order pages | S-10 | Testing | Browser test on preview data |
| H-03 | Help button: written answers, WhatsApp, call, chat for signed-in | | Completed | Browser test |
| H-04 | Live chat both ways, staff badge and sound | S-10 | Testing | Status rule tested; not run with two real accounts |

