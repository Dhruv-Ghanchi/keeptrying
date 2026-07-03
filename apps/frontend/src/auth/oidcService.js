import { UserManager, WebStorageStateStore } from 'oidc-client-ts';
import { oidcConfig } from './oidcConfig.js';

export const userManager = new UserManager({
  ...oidcConfig,
  userStore: new WebStorageStateStore({ store: window.localStorage }),
});

export const login = () => userManager.signinRedirect();
export const logout = () => userManager.signoutRedirect();
