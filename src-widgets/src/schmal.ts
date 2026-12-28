/*
 * Narrow mode for the dialog (iPhone web app that shows the VIS page zoomed in on one area): the app tells
 * the page by postMessage which part is on screen and the zoom. The dialog then sits inside that part in phone
 * size, as the narrow sheet. Without a message nothing changes. Only layout hints arrive; nothing is written.
 * Message: { typ: 'zuhause-schmal', an: boolean, sicht: [x, y, w, h] (page px), massstab: screen px per page px,
 *            ecke?: [w, h] (screen px) taken by clock and signal at the top right of the visible part }
 * While the dialog is open in narrow mode it answers { typ: 'zuhause-fenster', offen: true | false }.
 */

export interface SchmalLage {
    sicht: [number, number, number, number];
    massstab: number;
    ecke?: [number, number];
}

export interface SchmalRahmen {
    left: number;
    top: number;
    /** width and height in phone px, scaled by zoom from the top left corner */
    width: number;
    height: number;
    zoom: number;
    /** corner to keep clear, from the top right of the dialog; null = none */
    ecke: [number, number] | null;
}

const RAND = 10;

function zahl(x: unknown): x is number {
    return typeof x === 'number' && Number.isFinite(x);
}

/**
 * Reads a message of the app.
 *
 * @param data event data
 * @returns visible part, null = narrow mode off, undefined = other message
 */
export function leseSchmal(data: unknown): SchmalLage | null | undefined {
    if (!data || typeof data !== 'object') {
        return undefined;
    }
    const d = data as Record<string, unknown>;
    if (d.typ !== 'zuhause-schmal') {
        return undefined;
    }
    const s = d.sicht;
    if (d.an !== true || !Array.isArray(s) || s.length !== 4 || !s.every(zahl) || s[2] <= 0 || s[3] <= 0) {
        return null;
    }
    if (!zahl(d.massstab) || d.massstab < 0.2 || d.massstab > 4) {
        return null;
    }
    const lage: SchmalLage = { sicht: [s[0], s[1], s[2], s[3]], massstab: d.massstab };
    const e = d.ecke;
    if (Array.isArray(e) && e.length === 2 && e.every(zahl) && e[0] > RAND && e[1] > RAND) {
        lage.ecke = [e[0], e[1]];
    }
    return lage;
}

/**
 * Where the dialog goes: inside the visible part, zoomed back to phone size, with a small margin.
 *
 * @param lage visible part and zoom
 * @param seite page size (innerWidth, innerHeight)
 */
export function schmalRahmen(lage: SchmalLage, seite: [number, number]): SchmalRahmen {
    const s = lage.massstab;
    const x0 = Math.max(0, lage.sicht[0]);
    const y0 = Math.max(0, lage.sicht[1]);
    const x1 = Math.min(seite[0], lage.sicht[0] + lage.sicht[2]);
    const y1 = Math.min(seite[1], lage.sicht[1] + lage.sicht[3]);
    return {
        left: x0 + RAND / s,
        top: y0 + RAND / s,
        width: Math.max(0, (x1 - x0) * s - 2 * RAND),
        height: Math.max(0, (y1 - y0) * s - 2 * RAND),
        zoom: 1 / s,
        ecke: lage.ecke ? [lage.ecke[0] - RAND, lage.ecke[1] - RAND] : null,
    };
}

let aktuell: SchmalLage | null = null;
const hoerer = new Set<() => void>();

if (typeof window !== 'undefined') {
    window.addEventListener('message', e => {
        // only the page that embeds this one (the app) may switch the mode
        if (window.parent === window || e.source !== window.parent) {
            return;
        }
        const neu = leseSchmal(e.data);
        if (neu !== undefined) {
            aktuell = neu;
            hoerer.forEach(h => h());
        }
    });
}

/** Current visible part (null = not zoomed in by the app) */
export function schmalJetzt(): SchmalLage | null {
    return aktuell;
}

/**
 * Called on every change of the narrow mode.
 *
 * @param h listener
 * @returns function that removes the listener
 */
export function schmalAbonnieren(h: () => void): () => void {
    hoerer.add(h);
    return () => hoerer.delete(h);
}

/**
 * Tells the app whether a dialog is open in narrow mode.
 *
 * @param offen dialog open
 */
export function meldeFenster(offen: boolean): void {
    if (typeof window !== 'undefined' && window.parent !== window) {
        window.parent.postMessage({ typ: 'zuhause-fenster', offen }, '*');
    }
}
