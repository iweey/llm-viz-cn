import React from "react";
import { Vec3 } from "@/src/utils/vector";
import { Phase } from "./Walkthrough";
import { commentary, IWalkthroughArgs, setInitialCamera } from "./WalkthroughTools";
import { aiCallout } from "../components/AiNote";

export function walkthrough09_Output(args: IWalkthroughArgs) {
    let { walkthrough: wt, state } = args;

    if (wt.phase !== Phase.Input_Detail_Output) {
        return;
    }

    setInitialCamera(state, new Vec3(-20.203, 0.000, -1642.819), new Vec3(281.600, -7.900, 2.298));

    let c0 = commentary(wt, null, 0)`

终于，我们走到了整座大模型的终点站！最后一个 Transformer 块的输出会先经过一次终极 **Layer Normalization（层归一化）**，随后进入最后一道线性变换——**LM Head（语言模型输出头，纯矩阵乘法，这一次不加偏置）**。

这最后一次线性投影，会把每一列向量从长度 C（48 维）映射到词表大小 nvocab（本模型为 3，GPT-2 为 50,257）。换句话说，它为每一列都算出了「词表里每一个候选词的原始得分」。这些未归一化的原始得分有一个专有名称：**Logits（对数几率）**。

"Logits" 源自 "log-odds"（赔率的对数）——之所以带个 "log"，正是因为下一步的 Softmax 会对它们做指数运算（exp），把「对数得分」重新还原成真正的概率！
${aiCallout('首尾呼应的冷知识：Weight Tying（输入输出权重共享）', <>
    <p>在 GPT-2 等经典模型里，顶部把「词变成向量」的 <strong>Token Embedding 矩阵</strong>，与底部把「向量变回词表打分」的 <strong>LM Head 矩阵</strong>，其实是<strong>共享同一份权重（互为转置）</strong>！</p>
    <p>你可以把它理解为一本双向词典：开头用它「由词查属性卡」，结尾反过来用它「拿最终想法向量和所有词的属性卡做点积，看和哪个词最像」！</p>
</>, 'insight')}

为了把这串有正有负的 Logits 分数转成优雅直观的概率，我们再让它穿过最后一道 **Softmax**。现在，每一列都给出了一张完整的概率清单，标明了模型认为词表里每个词有多大可能紧随其后。

在眼前的这个排序小模型里，它已经彻底学会了三个字母的排序规律，所以正确答案对应的概率几乎占满了 100%。

当我们让模型一步步向未来生成文本时，真正派上用场的是**最后一列**的概率分布。例如当前喂进去了 6 个字母，我们就读取第 6 列输出的概率分布，来决定第 7 个新字母是什么。

拿到这一列概率后，具体怎么拍板选出唯一的下一个词呢？最常用的做法叫 **「按分布采样（Sampling from the distribution）」**：像转动一个按概率切好扇区的幸运转盘一样随机抽签。比如某个词概率是 0.9，它就有 90% 的机会被抽中。当然也可以选择永远死选概率最高的第一名（**Greedy Decoding，贪心解码**）。

更有趣的是，我们还可以用一个叫 **Temperature（温度）** 的旋钮来控制概率分布的「平滑程度」：调高温度会让各候选词的概率变得更平均（更有随机性与发散感）；调低温度则会让概率更集中在最高分候选词上（更确定、更保守）。

温度的底层实现简单得令人拍案叫绝：**在送进 Softmax 之前，把所有 Logits 统一除以温度值 T**！因为 Softmax 里的指数运算会急剧放大数字间的差距，除以一个大于 1 的高温 T 会把所有分数拉近，削弱指数的马太效应；反之除以一个小于 1 的低温 T（如 0.2）则会把原本微小的领先差距无限拉大！
${aiCallout('Temperature（温度旋钮）：「严谨考霸」 vs 「狂野诗人」', <>
    <ul>
        <li><strong>低温（T → 0，如 0.1～0.3）= 一丝不苟的理科考霸</strong>：第一名优势被放大到极致，几乎每次都稳选最标准答案——最适合<strong>写代码、做数学、提取结构化 JSON</strong>。</li>
        <li><strong>中温（T = 0.7～1.0）= 平衡的对话伙伴</strong>：忠实按模型学到的语言节奏自然表达，既有灵气又不跑偏。</li>
        <li><strong>高温（T &gt; 1.2）= 天马行空的醉酒诗人</strong>：各候选词差距被抹平，冷门词也有机会出头——适合头脑风暴，但温度太高就会语无伦次、胡言乱语！</li>
    </ul>
</>, 'analogy')}
${aiCallout('真实 API 的防胡言乱语组合拳：Top-k 与 Top-p（核采样）', <>
    <p>当词表高达 10 万个词时，哪怕把温度设成 0.8，后面 99,900 个毫不相干的废词加起来也可能抢走 5% 的抽签概率，一不小心就会吐出莫名其妙的乱码。</p>
    <p>因此 ChatGPT / DeepSeek 等实际推理引擎都会把 Temperature 与 <strong>Top-k</strong>（只保留得分前 k 名候选词）或 <strong>Top-p（Nucleus Sampling，核采样：按概率从高到低累加到比如 90% 就一刀截断，砍掉所有长尾废词）</strong> 配合使用——既保留表达的多样性，又守住了逻辑底线！</p>
</>, 'modern')}
`;

}

