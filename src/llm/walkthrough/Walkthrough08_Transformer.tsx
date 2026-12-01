import React from "react";
import { Vec3 } from "@/src/utils/vector";
import { Phase } from "./Walkthrough";
import { commentary, IWalkthroughArgs, setInitialCamera } from "./WalkthroughTools";
import { aiCallout } from "../components/AiNote";

export function walkthrough08_Transformer(args: IWalkthroughArgs) {
    let { walkthrough: wt, state } = args;

    if (wt.phase !== Phase.Input_Detail_Transformer) {
        return;
    }

    setInitialCamera(state, new Vec3(-135.531, 0.000, -353.905), new Vec3(291.100, 13.600, 5.706));

    let c0 = commentary(wt, null, 0)`

这就是一座完整的 **Transformer Block（变换器模块）**！

它构成了任何 GPT 大模型的绝对主体，并会被像乐高积木一样层层重复堆叠——上一层的输出直接喂给下一层，让「残差信息高速公路」一路畅通地贯穿始终。

在深度学习领域，我们很难用一句话精确规定「第 17 层具体负责哪条规则」，但通过大量可解释性研究，学界已经摸清了清晰的层次规律：**靠前的浅层**倾向于捕捉底层局部特征与基础模式，而**靠后的深层**则逐步学会抽象出更高阶的语义与逻辑关系。放在自然语言处理里，浅层往往负责词法、语法结构和近距离搭配，而深层则能够把握复杂的语义关联、篇章脉络以及高度依赖上下文的隐含意图。
${aiCallout('把多层 Transformer 堆叠想象成「从校对员到总编的接力审稿团」', <>
    <p>把每经过一层 Transformer 想象成一份文稿交给下一位更高级别的专家审阅并批注（残差相加）：</p>
    <ul>
        <li><strong>浅层（第 1～10 层 · 校对员）</strong>：识别字词拼写、词性搭配、局部短语结构；</li>
        <li><strong>中层（中段各层 · 逻辑编辑）</strong>：理清长距离指代（「他」是谁？）、因果关系、情感语气，甚至在内部完成多步隐式推理；</li>
        <li><strong>深层（最后几层 · 拍板总编）</strong>：把前面所有专家留下的批注融会贯通，把向量精准推向「下一个最该说出的词」的方向！</li>
    </ul>
</>, 'analogy')}
${aiCallout('Scaling Laws（缩放定律）：同样的乐高，为什么叠高之后就「涌现智能」？', <>
    <p>本演示里的 <code>nano-gpt</code> 只叠了 <strong>3 层</strong>（8.5 万参数）；<code>GPT-2 Small</code> 叠了 <strong>12 层</strong>（1.24 亿）；<code>GPT-3</code> 叠了 <strong>96 层</strong>（1750 亿）！</p>
    <p>你已经亲眼见证了最震撼的事实：大语言模型并没有藏着什么神秘的「意识代码」，它惊人的通用智能，正是源自这组<strong>极简优雅的「Attention（交流）+ MLP（思考）+ Residual（高速路）」循环积木</strong>，在海量数据与算力下大规模堆叠所激发出的质变！</p>
</>, 'insight')}
`;

}

