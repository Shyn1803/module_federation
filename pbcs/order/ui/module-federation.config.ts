import { createModuleFederationConfig } from '@module-federation/rsbuild-plugin';

export default createModuleFederationConfig({
  name: 'order_ui',
  exposes: {
    './OrderPanel': './src/components/OrderPanel.tsx',
    './UserOrderHistory': './src/components/UserOrderHistory.tsx',
    './AdminOrderManager': './src/components/AdminOrderManager.tsx',
  },
  shared: { react: { singleton: true }, 'react-dom': { singleton: true } },
});
