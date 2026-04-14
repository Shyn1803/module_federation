import { createModuleFederationConfig } from '@module-federation/rsbuild-plugin';

export default createModuleFederationConfig({
  name: 'inventory_ui',
  exposes: {
    './InventoryPanel': './src/components/InventoryPanel.tsx',
    './ProductGrid': './src/components/ProductGrid.tsx',
  },
  shared: { react: { singleton: true }, 'react-dom': { singleton: true } },
});
