/**
 * Tailwind configuration for the frontend.
 * Adds the tailwind-scrollbar plugin and configures content paths.
 */
import scrollbar from 'tailwind-scrollbar';

export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx,html}'
  ],
  theme: {
    extend: {},
  },
  plugins: [
    scrollbar
  ],
}
