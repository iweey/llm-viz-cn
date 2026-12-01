'use client';

import React from 'react';
import { faCircleQuestion } from '@fortawesome/free-regular-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { createContext, useContext, useEffect } from 'react';
import { assignImm } from '@/src/utils/data';
import { KeyboardOrder, useGlobalKeyboard } from '@/src/utils/keyboard';
import { useLocalStorageState } from '@/src/utils/localstorage';
import { ModalWindow } from '@/src/utils/Portal';
import s from './WelcomePopup.module.scss';
import { TocDiagram } from './components/TocDiagram';
import { Subscriptions, useSubscriptions } from '../utils/hooks';

interface IWelcomePopupLS {
    visible: boolean;
}

function hydrateWelcomePopupLS(a?: Partial<IWelcomePopupLS>) {
    return {
        visible: a?.visible ?? false,
    };
}

export const WelcomePopup: React.FC<{}> = () => {
    let ctx = useContext(WelcomeContext);
    useSubscriptions(ctx.subscriptions);
    let [welcomeState, setWelcomeState] = useLocalStorageState('welcome-popup-cn', hydrateWelcomePopupLS);

    useGlobalKeyboard(KeyboardOrder.Modal, ev => {

        if (ev.key === 'Escape') {
            hide();
        }

        ev.stopPropagation();
    });

    useEffect(() => {
        if (ctx.forceVisible) {
            ctx.forceVisible = false;
            setWelcomeState(a => assignImm(a, { visible: true }));
        }
    }, [ctx, setWelcomeState, ctx.forceVisible]);

    function hide() {
        setWelcomeState(a => assignImm(a, { visible: false }));
    }

    if (!welcomeState.visible) {
        return null;
    }

    return <ModalWindow className={s.modalWindow} backdropClassName={s.modalWindowBackdrop} onBackdropClick={hide}>
        <div className={s.header}>
            <div className={s.title}>欢迎来到 LLM 大语言模型 3D 可视化指南！</div>
        </div>
        <div className={s.body}>
            <div style={{ width: 560, flex: '0 0 auto' }}>
                <TocDiagram activePhase={null} onEnterPhase={hide} />
            </div>
            <div className={s.text}>
                <p>这是一个交互式 <strong>3D 大语言模型（LLM, Large Language Model）可视化工具</strong>，直观展示驱动 GPT-3、ChatGPT 与现代大模型的 Transformer 核心推理过程。</p>
                <p>我们将以一个极小的同架构教学模型 <code>nano-gpt</code>（8.5 万参数）为例，带你从头到尾拆解每一次加法、乘法与矩阵运算。</p>
                <p><strong>中文增强版特色：</strong></p>
                <p>① 全面中文翻译，保留核心英文专业术语并附中文注释；</p>
                <p>② 专属彩色 <strong>✦ AI 讲解卡片</strong>，用形象比喻和设计直觉帮你彻底记住每个模块；</p>
                <p>③ 鼠标悬停右侧任意 3D 方块，右下角实时显示中文原理解析。按 <code>Space（空格键）</code> 即可步进播放动画！</p>
            </div>
        </div>
        <div className={s.footer}>
            <button className={s.button} onClick={hide}>开始探索</button>
        </div>
    </ModalWindow>;
};

class WelcomeManager {
    subscriptions = new Subscriptions();
    forceVisible = false;
    showWelcomeDialog() {
        this.forceVisible = true;
        this.subscriptions.notify();
    }
}

let WelcomeContext = createContext(new WelcomeManager());

export const InfoButton: React.FC<{}> = () => {
    let ctx = useContext(WelcomeContext);

    return <div onClick={() => ctx.showWelcomeDialog()} className={s.infoBtn}>
        <FontAwesomeIcon icon={faCircleQuestion} />
    </div>;
};
