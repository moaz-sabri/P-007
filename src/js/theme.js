import { createTheme } from './foundation/theme.js';

// The lab was designed dark; "auto" follows the system, the light palette is in app.scss.
export const theme = createTheme({ storageKey: 'p007.theme', initial: 'dark' });
