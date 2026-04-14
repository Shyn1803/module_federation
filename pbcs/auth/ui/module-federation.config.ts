import { createModuleFederationConfig } from '@module-federation/rsbuild-plugin';

export default createModuleFederationConfig({
  name: 'auth_ui',
  exposes: {
    './LoginForm': './src/components/LoginForm.tsx',
    './RegisterForm': './src/components/RegisterForm.tsx',
    './UserListPanel': './src/components/UserListPanel.tsx',
  },
  shared: { react: { singleton: true }, 'react-dom': { singleton: true } },
});
