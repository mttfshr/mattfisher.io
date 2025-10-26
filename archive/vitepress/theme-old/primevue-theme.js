// PrimeVue theme configuration using existing design tokens
import { definePreset } from '@primevue/themes';
import Aura from '@primevue/themes/aura';

const MattFisherPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50: 'hsl(123, 38%, 95%)',
      100: 'hsl(123, 38%, 85%)',
      200: 'hsl(123, 38%, 75%)',
      300: 'hsl(123, 38%, 65%)',
      400: 'hsl(123, 38%, 55%)',
      500: '#4caf50', // matches var(--vp-c-brand)
      600: 'hsl(123, 38%, 35%)',
      700: 'hsl(123, 38%, 25%)',
      800: 'hsl(123, 38%, 15%)',
      900: 'hsl(123, 38%, 5%)'
    }
  },
  components: {
    datatable: {
      root: {
        fontSize: '0.875rem', // var(--text-sm)
        fontFamily: 'var(--font-mono)' // IBM Plex Mono
      },
      header: {
        background: 'var(--vp-c-bg-soft)',
        borderColor: 'var(--vp-c-divider)',
        color: 'var(--vp-c-text-1)'
      }
    }
  }
});

export default MattFisherPreset;
