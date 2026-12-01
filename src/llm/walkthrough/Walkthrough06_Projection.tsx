import React from "react";
import { Vec3 } from "@/src/utils/vector";
import { Phase } from "./Walkthrough";
import { commentary, DimStyle, IWalkthroughArgs, moveCameraTo, setInitialCamera } from "./WalkthroughTools";
import { lerp, lerpSmoothstep } from "@/src/utils/math";
import { processUpTo, startProcessBefore } from "./Walkthrough00_Intro";
import { aiCallout } from "../components/AiNote";

export function walkthrough06_Projection(args: IWalkthroughArgs) {
    let { walkthrough: wt, state, layout, tools: { breakAfter, afterTime, c_blockRef, c_dimRef, cleanup } } = args;

    if (wt.phase !== Phase.Input_Detail_Projection) {
        return;
    }

    setInitialCamera(state, new Vec3(-73.167, 0.000, -270.725), new Vec3(293.606, 2.613, 1.366));
    let block = layout.blocks[0];
    wt.dimHighlightBlocks = [...block.heads.map(h => h.vOutBlock), block.projBias, block.projWeight, block.attnOut];

    let outBlocks = block.heads.map(h => h.vOutBlock);

    commentary(wt, null, 0)`

跑完自注意力机制后，每个注意力头（Head）都各自交出了一份输出——它们是根据 Q 和 K 的匹配度加权融合后的 V 向量。

为了合并来自各个头的 ${c_blockRef('输出向量 Output Vectors', outBlocks)}，第一步非常直观：把它们**直接上下拼接（Concat / Stack）**在一起！比如对于时间步 ${c_dimRef('t = 4', DimStyle.T)}，我们把 3 个长度为 ${c_dimRef('A = 16', DimStyle.A)} 的短向量首尾相接，拼回 1 个长度为 ${c_dimRef('C = 48', DimStyle.C)} 的完整向量。`;

    breakAfter();

    let t_fadeOut = afterTime(null, 1.0, 0.5);
    // let t_zoomToStack = afterTime(null, 1.0);
    let t_stack = afterTime(null, 1.0);

    breakAfter();

    commentary(wt)`

值得一提的是，在 GPT 架构设计中，单个注意力头内部的向量长度（${c_dimRef('A = 16', DimStyle.A)}）恰好等于总通道数 ${c_dimRef('C', DimStyle.C)} 除以头数（num_heads = 3）。这样一来，当所有头拼回来时，总长度刚好无缝恢复成原本的 ${c_dimRef('C', DimStyle.C)}。

接下来，我们要对拼好的向量执行 **Projection（输出投影）**，算出自注意力层的最终输出：这依然是对每一列独立做一次「矩阵-向量乘法 + 加偏置」。
${aiCallout('Projection（投影矩阵 Wₒ）：多头专家汇报后的「跨部门综合整理」', <>
    <p>刚才 3 个注意力头是各查各的、彼此完全不见面：1 号头记下了语法线索，2 号头记下了字母数量，3 号头记下了位置关系。直接把三份报告上下装订（Concat）在一起，内容还是彼此孤立的。</p>
    <p><strong>Projection 矩阵</strong>就像会议主持人，把三份报告打通揉碎、重新提炼综合，让不同头发现的线索产生化学反应，整理成一份统一规格的 48 维「会议纪要」！</p>
</>, 'analogy')}`;

    breakAfter();

    let t_process = afterTime(null, 3.0);

    breakAfter();

    commentary(wt)`

现在拿到了自注意力层的输出，但我们**并不是**直接拿它覆盖掉旧数据往下传，而是把它与进入本层之前的原始输入嵌入**逐元素相加**！右侧 3D 视图中那条笔直向下的绿色箭头，就是深度学习里赫赫有名的 _Residual Connection（残差连接）_ 或 _Residual Pathway（残差通路）_。
`;

    breakAfter();

    let t_zoomOut = afterTime(null, 1.0, 0.5);
    let t_processResid = afterTime(null, 3.0);

    cleanup(t_zoomOut, [t_fadeOut, t_stack]);

    breakAfter();

    commentary(wt)`

就像 LayerNorm 一样，残差通路是让极深神经网络能够被成功训练出来的核心基石。

带着融合完上下文信息的残差结果，我们马上进入 Transformer 块的下半场：**Feed-Forward Network（前馈网络 / MLP）**！
${aiCallout('把 Residual Stream（残差流）想象成一条「信息高速公路」', <>
    <p>把从顶部贯穿到底部的绿色主干道想象成一条<strong>高速信息主干（Residual Stream）</strong>，公式简单到只有 <code>x_new = x_old + Δx</code>：</p>
    <ul>
        <li>每个 Self-Attention 或 MLP 模块只是路边的<strong>「匝道加工厂」</strong>：从主路复制一份数据进去加工，算出一份<strong>「增量补丁 Δx」</strong>，再加回主路，而绝不把原始词义抹掉！</li>
        <li><strong>为什么没有它就训不出 GPT-3 / GPT-4？</strong>试想一份情报要经过 96 层手抄，如果每层都重写一遍，信息早就面目全非、训练时的误差梯度也根本传不回第一层。有了残差加法高速公路，原始特征和反向传播梯度都能「一路绿灯」直通首尾！</li>
    </ul>
</>, 'insight')}`;

    breakAfter();

    if (t_fadeOut.active) {
        for (let head of block.heads) {
            for (let blk of head.cubes) {
                if (blk !== head.vOutBlock) {
                    blk.opacity = lerpSmoothstep(1, 0, t_fadeOut.t);
                }
            }
        }
    }

    if (t_stack.active) {
        let targetZ = block.attnOut.z;
        for (let headIdx = 0; headIdx < block.heads.length; headIdx++) {
            let head = block.heads[headIdx];
            let targetY = head.vOutBlock.y + head.vOutBlock.dy * (headIdx - block.heads.length + 1);
            head.vOutBlock.y = lerp(head.vOutBlock.y, targetY, t_stack.t);
            head.vOutBlock.z = lerp(head.vOutBlock.z, targetZ, t_stack.t);
        }
    }

    let processInfo = startProcessBefore(state, block.attnOut);

    if (t_process.active) {
        processUpTo(state, t_process, block.attnOut, processInfo);
    }

    moveCameraTo(state, t_zoomOut, new Vec3(-8.304, 0.000, -175.482), new Vec3(293.606, 2.623, 2.618));

    if (t_processResid.active) {
        processUpTo(state, t_processResid, block.attnResidual, processInfo);
    }
}
