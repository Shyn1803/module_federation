import { createModuleFederationConfig } from '@module-federation/rsbuild-plugin';

export default createModuleFederationConfig({
  name: 'payment_ui',
  exposes: {
    './PaymentPanel': './src/components/PaymentPanel.tsx',
    './StripeCheckout': './src/components/StripeCheckout.tsx',
  },
  shared: { react: { singleton: true }, 'react-dom': { singleton: true } },
});
