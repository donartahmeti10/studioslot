# StudioSlot — Appointments demo

An independently built portfolio demo of a multi-location salon booking workflow. All studios, staff, prices, and schedules are fictional. It is **not** the original client project.

- Four studios, location-specific services and staff, and deterministic booking schedules
- Service-duration overlap checks and a closed-day/lunch-break availability model
- Summary price, simulated confirmation, cancellation and local persistence
- Keyboard-friendly controls and responsive layout
- No API, OAuth, backend, external assets, analytics, or real reservations
- The confirmation checks for a fictional guest name but never stores or transmits it

## Run

No install or build is required. From the project folder:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000. Deploy the directory as a static site (including GitHub Pages) if desired.

Bookings remain in the current browser profile. This is not a server-backed scheduling system; availability and cancellations do not synchronize across devices.

