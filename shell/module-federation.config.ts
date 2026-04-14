import { createModuleFederationConfig } from '@module-federation/rsbuild-plugin';

export default createModuleFederationConfig({
  name: 'shell',
  remotes: {
    order_ui: 'order_ui@http://localhost:3001/mf-manifest.json',
    inventory_ui: 'inventory_ui@http://localhost:3002/mf-manifest.json',
    payment_ui: 'payment_ui@http://localhost:3003/mf-manifest.json',
    auth_ui: 'auth_ui@http://localhost:3004/mf-manifest.json',
  },
  shared: {
    react: { singleton: true },
    'react-dom': { singleton: true },
  },
});
