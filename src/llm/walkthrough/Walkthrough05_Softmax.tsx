import React from "react";
import { Vec3 } from "@/src/utils/vector";
import { Phase } from "./Walkthrough";
import { commentary, IWalkthroughArgs, setInitialCamera } from "./WalkthroughTools";
import { aiCallout } from "../components/AiNote";

export function walkthrough05_Softmax(args: IWalkthroughArgs) {
    let { walkthrough: wt, state } = args;

    if (wt.phase !== Phase.Input_Detail_Softmax) {
        return;
    }

    setInitialCamera(state, new Vec3(-24.350, 0.000, -1702.195), new Vec3(283.100, 0.600, 1.556));

    let c0 = commentary(wt, null, 0)`

**Softmax（归一化指数函数）**在模型里出场两次：一次在刚才看到的自注意力（Self-Attention）内部，另一次则出现在整个模型的最末尾（把打分变成选词概率）。

它的目标是：接收一串任意实数构成的向量，把它们归一化成**总和严格等于 1.0** 的概率分布。但做法并不是简单粗暴地「直接除以总和」，而是先对每一个输入值做**指数运算（Exponentiation）**：

  a = exp(x₁)

指数运算有两个神奇效果：首先，它把所有负数、零和正数统统变成**严格正数**；接着，我们再把每个指数值除以所有指数值的总和，就能保证结果全部落在 0.0 到 1.0 之间、且总和严丝合缝等于 1.0——这就构成了一个合法的概率分布！

Softmax 的公式核心就这么简单：**先全部取指数 eˣ，再除以总和。**
${aiCallout('把 Softmax 想象成「自带马太效应放大镜的蛋糕切分器」', <>
    <p>为什么不直接按比例除以总和？一是原始打分里有负数（不能分「负 30% 的蛋糕」）；二是直接除总和区分度太弱（比如 <code>3</code> 分和 <code>2</code> 分只差 1.5 倍）。</p>
    <p>加上指数 <code>eˣ</code> 后，<code>e³ ≈ 20.1</code>、<code>e² ≈ 7.4</code>，领先 1 分就会变成近 3 倍的占比！它就像一把<strong>「带放大镜的切蛋糕刀」</strong>：保证每个人都能分到正数份额、总和正好是一整块蛋糕（100%），同时让高分优胜者拿到明显更大的一块！</p>
</>, 'analogy')}

不过在实际计算机实现中，有一个小小的陷阱：如果输入里混进了一个挺大的数（比如 1000），指数运算 exp(1000) 会直接暴涨成天文数字，导致「大数除以超大数」时发生浮点数上溢（Overflow，变成 NaN）。

好在 Softmax 有一个极其优雅的数学性质：**给向量里的所有数同时加上（或减去）同一个常数，最终算出的概率分布分毫不差！**因此，工程上我们总是先找出这一行里的**最大值**，然后让所有元素都减去这个最大值。这样一来，最大的输入就变成了 0.0（exp(0) = 1），其余全是负数（指数落在 0 到 1 之间），彻底保证数值稳定、绝不溢出！
${aiCallout('数值稳定小魔术：Safe Softmax 为什么永远不会炸掉？', <>
    <p>证明其实只要一行：分子分母同乘 <code>e⁻ᵐ</code>（其中 <code>m = max(x)</code>），分式约分后数学值<strong>严格不变</strong>！</p>
    <p>但在计算机 <code>FP16 / BF16</code> 显存精度下，只要一个数超过 <code>88</code>，直接算 <code>exp(x)</code> 就会瞬间溢出变成 <code>Infinity</code>。先减最大值把上限锁死在 <code>0</code>，是所有深度学习框架（PyTorch / FlashAttention）必备的保命铁律。</p>
</>, 'insight')}

回到自注意力层来看 Softmax 的实景：每一次 Softmax 的输入，就是注意力矩阵的一行（注意：只截取到主对角线为止，右上角未来位置被掩码屏蔽）。

和 LayerNorm 一样，为了避免重复扫描，我们在中间放了一块黄色的**聚合统计层（Aggregation）**来存草稿：对每一行，先存下该行的「最大值 max」以及「平移取指数后的总和 sum」。有了这两个数，计算输出行的每个格子就只需要三步小算术：减最大值、取指数、除以总和。

最后，为什么它叫 **"Softmax（软最大值）"** 呢？它的「硬核兄弟」叫做 **argmax（硬最大值）**：只粗暴地把第一名设为 1.0，其余所有对手一刀切全归 0.0。相比之下，Softmax 是它的**「温和可导版」**——由于指数放大效应，第一名依然会被重点推向 1.0，但第二名、第三名也会按相对实力保留合理权重。这既保留了丰富的次优信息，又让整个函数处处平滑可导，神经网络才能通过反向传播顺畅学习！
`;

}

