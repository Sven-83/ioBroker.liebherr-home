/*
 * Modal dialog over the whole VIS page (portal into document.body, so no widget frame clips it).
 * Closes with the X, a click on the backdrop and Escape. Below 500 px it becomes a full-screen sheet.
 * After the idle time of the dashboard it closes by itself, if a return widget is there (../ebene.ts).
 * In the narrow mode of the iPhone app (../schmal.ts) the sheet sits in the part of the page that is on screen.
 */
import React from 'react';
import { createPortal } from 'react-dom';

import { ebeneId, meldeEbene } from '../ebene';
import { meldeFenster, schmalAbonnieren, schmalJetzt, type SchmalLage, schmalRahmen } from '../schmal';
import { colors, fonts } from '../theme';

export interface DialogProps {
    title: string;
    /** Sync line under the title */
    sync: string;
    syncColor: string;
    closeLabel: string;
    onClose: () => void;
    children: React.ReactNode;
}

export class Dialog extends React.Component<DialogProps, { narrow: boolean; schmal: SchmalLage | null }> {
    private closeButton = React.createRef<HTMLButtonElement>();
    private abmelden: (() => void) | null = null;
    private ebene = ebeneId();

    constructor(props: DialogProps) {
        super(props);
        this.state = { narrow: Dialog.isNarrow(), schmal: schmalJetzt() };
    }

    private static isNarrow(): boolean {
        return typeof window !== 'undefined' && window.innerWidth < 500;
    }

    componentDidMount(): void {
        document.addEventListener('keydown', this.onKeyDown);
        window.addEventListener('resize', this.onResize);
        this.abmelden = schmalAbonnieren(() => this.setState({ schmal: schmalJetzt() }));
        if (this.state.schmal) {
            meldeFenster(true);
        }
        meldeEbene(this.ebene, true, () => this.props.onClose());
        this.closeButton.current?.focus();
    }

    componentDidUpdate(_: DialogProps, prev: { schmal: SchmalLage | null }): void {
        if (!prev.schmal !== !this.state.schmal) {
            meldeFenster(!!this.state.schmal);
        }
    }

    componentWillUnmount(): void {
        document.removeEventListener('keydown', this.onKeyDown);
        window.removeEventListener('resize', this.onResize);
        this.abmelden?.();
        meldeEbene(this.ebene, false);
        if (this.state.schmal) {
            meldeFenster(false);
        }
    }

    private onKeyDown = (e: KeyboardEvent): void => {
        if (e.key === 'Escape') {
            e.stopPropagation();
            this.props.onClose();
        }
    };

    private onResize = (): void => {
        const narrow = Dialog.isNarrow();
        if (narrow !== this.state.narrow) {
            this.setState({ narrow });
        }
    };

    render(): React.ReactNode {
        const r = this.state.schmal ? schmalRahmen(this.state.schmal, [window.innerWidth, window.innerHeight]) : null;
        const narrow = this.state.narrow || !!r;
        return createPortal(
            <div
                style={{
                    position: 'fixed',
                    inset: 0,
                    zIndex: 10000,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: fonts.text,
                    color: colors.text,
                }}
                // the widget must not see these clicks (VIS-2 would act on its own mouse handlers)
                onMouseDown={e => e.stopPropagation()}
                onClick={e => e.stopPropagation()}
            >
                <button
                    type="button"
                    aria-label={this.props.closeLabel}
                    tabIndex={-1}
                    onClick={this.props.onClose}
                    style={{
                        position: 'absolute',
                        inset: 0,
                        border: 'none',
                        background: r ? 'rgba(10, 10, 12, 0.94)' : 'rgba(5, 10, 7, 0.72)',
                        cursor: 'pointer',
                    }}
                />
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={this.props.title}
                    style={{
                        ...(r
                            ? {
                                  position: 'absolute',
                                  left: r.left,
                                  top: r.top,
                                  width: r.width,
                                  height: r.height,
                                  transform: `scale(${r.zoom})`,
                                  transformOrigin: '0 0',
                                  borderRadius: 22,
                                  border: `1px solid ${colors.border}`,
                              }
                            : {
                                  position: 'relative',
                                  width: narrow ? '100%' : 'min(660px, calc(100vw - 32px))',
                                  height: narrow ? '100%' : undefined,
                                  maxHeight: narrow ? '100%' : 'calc(100vh - 32px)',
                                  border: narrow ? 'none' : `1px solid ${colors.border}`,
                                  borderRadius: narrow ? 0 : 22,
                              }),
                        boxSizing: 'border-box',
                        display: 'flex',
                        flexDirection: 'column',
                        background: colors.dialog,
                        overflow: 'hidden',
                    }}
                >
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: r ? 'flex-start' : 'center',
                            gap: 12,
                            // phone: title and close button beside the clock, the content below it in full width
                            padding: narrow ? `18px ${16 + (r?.ecke?.[0] ?? 0)}px 12px 16px` : '28px 28px 0',
                            minHeight: r?.ecke ? r.ecke[1] : undefined,
                            boxSizing: 'border-box',
                            flex: 'none',
                        }}
                    >
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
                            <h2
                                style={{
                                    margin: 0,
                                    fontFamily: fonts.numbers,
                                    fontSize: 32,
                                    fontWeight: 600,
                                    lineHeight: 1.1,
                                }}
                            >
                                {this.props.title}
                            </h2>
                            <span
                                aria-live="polite"
                                style={{ fontSize: 13, color: this.props.syncColor }}
                            >
                                {this.props.sync}
                            </span>
                        </div>
                        <button
                            ref={this.closeButton}
                            type="button"
                            aria-label={this.props.closeLabel}
                            onClick={this.props.onClose}
                            style={{
                                flex: 'none',
                                width: 48,
                                height: 48,
                                borderRadius: 24,
                                border: `1px solid ${colors.border}`,
                                background: colors.control,
                                color: colors.text,
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            <svg
                                width="18"
                                height="18"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                aria-hidden="true"
                            >
                                <line
                                    x1="5"
                                    y1="5"
                                    x2="19"
                                    y2="19"
                                />
                                <line
                                    x1="19"
                                    y1="5"
                                    x2="5"
                                    y2="19"
                                />
                            </svg>
                        </button>
                    </div>
                    <div
                        style={{
                            overflowY: 'auto',
                            padding: narrow ? '8px 16px 20px' : '22px 28px 28px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 22,
                        }}
                    >
                        {this.props.children}
                    </div>
                </div>
            </div>,
            document.body,
        );
    }
}
