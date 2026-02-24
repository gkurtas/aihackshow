/**
 * Local-only demo state. NO network, NO real APIs.
 */

export interface DemoState {
  installComplete: boolean;
  selectedConnectors: string[];
  selectedPermissions: string[];
}

let state: DemoState = {
  installComplete: false,
  selectedConnectors: [],
  selectedPermissions: [],
};

export function getState(): DemoState {
  return { ...state };
}

export function setInstallComplete(value: boolean) {
  state.installComplete = value;
}

export function setSelectedConnectors(ids: string[]) {
  state.selectedConnectors = ids;
}

export function setSelectedPermissions(ids: string[]) {
  state.selectedPermissions = ids;
}
