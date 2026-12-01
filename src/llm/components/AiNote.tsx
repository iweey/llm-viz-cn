'use client';

import React, { createContext, useContext } from 'react';
import clsx from 'clsx';
import s from './AiNote.module.scss';

export type AiNoteVariant = 'analogy' | 'insight' | 'modern';

export const AiNotesVisibilityContext = createContext<boolean>(true);

const VARIANT_META: Record<AiNoteVariant, { badge: string; cardCls: string; badgeCls: string }> = {
    analogy: {
        badge: '✦ AI 讲解 · 形象比喻',
        cardCls: s.variantAnalogy,
        badgeCls: s.badgeAnalogy,
    },
    insight: {
        badge: '✦ AI 讲解 · 核心直觉',
        cardCls: s.variantInsight,
        badgeCls: s.badgeInsight,
    },
    modern: {
        badge: '✦ AI 延伸 · 现代 LLM 演进',
        cardCls: s.variantModern,
        badgeCls: s.badgeModern,
    },
};

export interface IAiNoteProps {
    title: string;
    variant?: AiNoteVariant;
    badgeText?: string;
    children: React.ReactNode;
}

export const AiNote: React.FC<IAiNoteProps> = ({ title, variant = 'analogy', badgeText, children }) => {
    const visible = useContext(AiNotesVisibilityContext);
    if (!visible) {
        return null;
    }

    const meta = VARIANT_META[variant];

    return (
        <div className={clsx(s.aiNote, meta.cardCls)}>
            <div className={s.header}>
                <span className={clsx(s.badge, meta.badgeCls)}>{badgeText ?? meta.badge}</span>
                <span className={s.title}>{title}</span>
            </div>
            <div className={s.body}>{children}</div>
        </div>
    );
};

export function aiCallout(
    title: string,
    children: React.ReactNode,
    variant: AiNoteVariant = 'analogy',
    badgeText?: string,
) {
    return {
        insertBlock: (
            <AiNote title={title} variant={variant} badgeText={badgeText}>
                {children}
            </AiNote>
        ),
    };
}
