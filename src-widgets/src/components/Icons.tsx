import React from 'react';

import { colors } from '../theme';

interface Props {
    size?: number;
    /** the drawing has its own colours; any other colour than the cold accent means offline and greys it out */
    color?: string;
}

/* Symbols instead of appliances. Fixed markup only. */
const FRESH =
    '<defs><linearGradient id="IDd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#33485c"/><stop offset="1" stop-color="#121b25"/></linearGradient><linearGradient id="IDr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9f0ff"/><stop offset="1" stop-color="#3f97e0"/></linearGradient></defs><rect x="18" y="4" width="64" height="92" rx="13" fill="url(#IDd)" stroke="url(#IDr)" stroke-width="5"/><path d="M20 37H80" stroke="#6fbdf5" stroke-width="3.5"/><path d="M31 16V26M31 48V65" stroke="#e8f6ff" stroke-width="6" stroke-linecap="round"/><path d="M58 8L46 34M74 8L62 34" stroke="#fff" stroke-width="5" opacity=".1"/>';
const ICE =
    '<defs><linearGradient id="IDr" gradientUnits="userSpaceOnUse" x1="15" y1="5" x2="85" y2="95"><stop offset="0" stop-color="#d9f0ff"/><stop offset="1" stop-color="#3f97e0"/></linearGradient></defs><path d="M50 50L50 8M39 13L50 24L61 13M50 50L86.4 29M76.5 22L72.5 37L87.5 41M50 50L86.4 71M87.5 59L72.5 63L76.5 78M50 50L50 92M61 87L50 76L39 87M50 50L13.6 71M23.5 78L27.5 63L12.5 59M50 50L13.6 29M12.5 41L27.5 37L23.5 22" fill="none" stroke="url(#IDr)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>';

function Bild({ size, color, bild }: { size: number; color?: string; bild: string }): React.JSX.Element {
    const id = React.useId().replace(/[^\w-]/g, '');
    const grey = color !== undefined && color.includes('text-2') && color !== colors.cold;
    return (
        <svg
            width={Math.round(size * 1.5)}
            height={Math.round(size * 1.5)}
            viewBox="0 0 100 100"
            aria-hidden="true"
            style={{
                margin: -Math.round(size * 0.2),
                flex: 'none',
                filter: grey ? 'grayscale(1)' : undefined,
                opacity: grey ? 0.6 : 1,
            }}
            dangerouslySetInnerHTML={{ __html: bild.replace(/ID/g, id) }}
        />
    );
}

/** Fridge */
export function FridgeIcon({ size = 22, color }: Props): React.JSX.Element {
    return (
        <Bild
            size={size}
            color={color}
            bild={FRESH}
        />
    );
}

/** Freezer: ice */
export function FreezerIcon({ size = 22, color }: Props): React.JSX.Element {
    return (
        <Bild
            size={size}
            color={color}
            bild={ICE}
        />
    );
}
