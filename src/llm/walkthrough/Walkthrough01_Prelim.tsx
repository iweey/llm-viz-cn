import React from 'react';
import { Phase } from "./Walkthrough";
import { commentary, embed, IWalkthroughArgs, setInitialCamera } from "./WalkthroughTools";
import s from './Walkthrough.module.scss';
import { Vec3 } from '@/src/utils/vector';
import { aiCallout } from '../components/AiNote';

let minGptLink = 'https://github.com/karpathy/minGPT';
let pytorchLink = 'https://pytorch.org/';
let andrejLink = 'https://karpathy.ai/';
let zeroToHeroLink = 'https://karpathy.ai/zero-to-hero.html';

export function walkthrough01_Prelim(args: IWalkthroughArgs) {
    let { state, walkthrough: wt } = args;

    if (wt.phase !== Phase.Intro_Prelim) {
        return;
    }

    setInitialCamera(state, new Vec3(184.744, 0.000, -636.820), new Vec3(296.000, 16.000, 13.500));

    let c0 = commentary(wt, null, 0)`
在深入钻研算法的每一处数学细节之前，我们先退后一步，建立全局视野。

本指南聚焦于 _Inference（推理）_ 阶段，而非 Training（训练）阶段——推理只是整个机器学习全流程中的一部分。在我们的演示里，模型的蓝色权重（Weights）都已经提前预训练（Pre-trained）好了，我们只运行推理流程来生成输出，整个计算此时此刻正实时跑在你的浏览器本地（通过 WebAssembly）。
${aiCallout('十年寒窗（Training） vs 考场作答（Inference）', <>
    <ul>
        <li><strong>Training（训练）</strong>：好比学生闭关苦读整个互联网的教材与题库，做错题就不断反思修改脑中的神经连接（用反向传播更新所有蓝色权重），需要成千上万张 GPU 烧几个月。</li>
        <li><strong>Inference（推理）</strong>：好比走进考场闭卷答题——脑子里的知识（蓝色权重）<strong>完全冻结不变</strong>，只看着眼前的题目（Prompt 上下文）做一次从上到下的前向计算，算出下一个词！你现在看到的 3D 动画，就是一场透明的「开卷大脑 X 光片」。</li>
    </ul>
</>, 'analogy')}

这里展示的模型属于 **GPT（Generative Pre-trained Transformer，生成式预训练变换器）** 家族，一句话概括，它就是一个「基于上下文的词元预测器（Context-based Token Predictor）」。
OpenAI 于 2018 年开创了这一家族，著名成员包括 GPT-2、GPT-3 以及引爆全球的 ChatGPT（GPT-3.5 Turbo）和后续的 GPT-4 系列。

本可视化项目深受 ${embedLink('Andrej Karpathy', andrejLink)} 在 GitHub 上开源的 ${embedLink('minGPT', minGptLink)}（基于 ${embedLink('PyTorch', pytorchLink)} 的极简 GPT 实现）启发。他的经典 YouTube 教学系列 ${embedLink("Neural Networks: Zero to Hero", zeroToHeroLink)} 与 minGPT 都是极具价值的参考资料，本页面的排序小模型正是脱胎于 minGPT 中的教学示例。
${aiCallout('为什么看懂这个 8.5 万参数的「小玩具」，就能看懂千亿大模型？', <>
    <p>从 8.5 万参数的 <code>nano-gpt</code>，到 1.24 亿参数的 <code>GPT-2</code>，再到 1750 亿参数的 <code>GPT-3</code>，以及如今的 <strong>Llama / Qwen / DeepSeek</strong>，它们的主干积木几乎完全一致——本质上都是把「词嵌入 → 堆叠 N 层 Transformer（注意力 + MLP + 残差）→ 输出概率」按比例拉宽、叠高！</p>
    <p>接下来每个章节，我们都会用<strong>彩色 AI 卡片</strong>同步告诉你：GPT-2 的经典写法在现代最新大模型里又演变成了什么（如 <code>RoPE</code>、<code>RMSNorm</code>、<code>KV Cache</code>、<code>SwiGLU / MoE</code>）。</p>
</>, 'modern')}

准备好了吗？让我们正式出发，逐层拆解大模型的每一颗螺丝钉！
`;

}

export function embedLink(a: React.ReactNode, href: string) {
    return embedInline(<a className={s.externalLink} href={href} target="_blank" rel="noopener noreferrer">{a}</a>);
}

export function embedInline(a: React.ReactNode) {
    return { insertInline: a };
}


// Another similar model is BERT (bidirectional encoder representations from transformers), a "context-aware text encoder" commonly
// used for tasks like document classification and search.  Newer models like Facebook's LLaMA (large language model architecture), continue to use
// a similar transformer architecture, albeit with some minor differences.
