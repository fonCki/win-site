// Small system dialogs (message boxes, About, Run). Any component can ask for
// one with showDialog(); the desktop renders it through DialogHost.

export type DialogRequest =
  | { kind: 'message'; title: string; text: string; icon?: 'error' | 'info' }
  | { kind: 'about' }
  | { kind: 'run' };

export const DIALOG_EVENT = 'win95-dialog';

export function showDialog(request: DialogRequest) {
  window.dispatchEvent(new CustomEvent<DialogRequest>(DIALOG_EVENT, { detail: request }));
}
