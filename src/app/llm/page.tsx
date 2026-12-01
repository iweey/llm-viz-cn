import React from 'react';
import { LayerView } from '@/src/llm/LayerView';
import { InfoButton } from '@/src/llm/WelcomePopup';

export const metadata = {
  title: 'LLM 大语言模型 3D 交互式可视化指南',
  description: 'GPT 类大语言模型（LLM）的 3D 动画交互式可视化与中文深度原理解析（含形象比喻与 AI 讲解）。',
};

import { Header } from '@/src/homepage/Header';

export default function Page() {
    return <>
        <Header title="LLM 大语言模型 3D 可视化指南">
            <InfoButton />
        </Header>
        <LayerView />
        <div id="portal-container"></div>
    </>;
}
