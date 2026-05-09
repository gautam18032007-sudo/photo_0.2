# Glass Dark Mode Clock UI + Network Fix Changelog

## Frontend UI/UX
- Replaced the previous green/orange Aura look with a monochrome Glass Dark Mode Clock design direction.
- Added a full dark instrument-panel background with subtle grids, beam guides, crosshair lines, wisps and vignette.
- Added `CalibrationDial.jsx` with layered circular dial, rings, ticks, rotating labels, readouts and central core.
- Redesigned the landing page into a split hero layout with a large clock/calibration dial centerpiece.
- Redesigned navigation as a floating frosted-dark pill with thin highlight edges.
- Redesigned login/register screens with premium smoky glass, monochrome controls and calibration styling.
- Updated global dashboard/editor styling to use black, white, zinc and smoky gray instead of saturated accent colors.

## Network Error Fix
- Updated frontend API base URL to `http://127.0.0.1:8000/api` in `.env` and `.env.example`.
- Improved Axios network-error message so it tells the user to keep backend running with `uvicorn main:app --reload`.
- Added extra local CORS origins for `127.0.0.1` and Vite fallback ports.

## Validation
- Frontend production build passed with `npm run build`.
- Backend Python compile check passed with `python -m compileall`.

## Important Run Note
- Keep backend running in one terminal.
- Run frontend in a second terminal.
- If backend is stopped, register/login will show a connection/network error.
