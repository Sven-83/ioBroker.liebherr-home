/*
 * Return after inactivity: an open dialog reports itself to the page with the event 'zuhause-ebene', so a return
 * widget on the dashboard (ZuhauseRuecksprung of vis-2-widgets-zuhause) can close it after its idle time.
 * Without such a widget nobody listens and the dialog stays open until it is closed.
 */
const EBENE_EVENT = 'zuhause-ebene';

let zaehler = 0;

/** Unique id of one open dialog */
export function ebeneId(): string {
    zaehler += 1;
    return `liebherr-home-${zaehler}`;
}

/**
 * Reports a dialog as open (with its close function) or closed.
 *
 * @param id id from ebeneId()
 * @param offen dialog open
 * @param schliessen closes exactly this dialog
 */
export function meldeEbene(id: string, offen: boolean, schliessen?: () => void): void {
    window.dispatchEvent(new CustomEvent(EBENE_EVENT, { detail: { id, offen, schliessen }, cancelable: true }));
}
