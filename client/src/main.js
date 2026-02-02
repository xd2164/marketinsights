// Import the app
import './app.js';

// The app.js file exports createApp function and handles initialization
// For now, we'll initialize directly
document.addEventListener('DOMContentLoaded', () => {
  import('./app.js').then(module => {
    const app = module.createApp();
    app.mount('#app');
  });
});
