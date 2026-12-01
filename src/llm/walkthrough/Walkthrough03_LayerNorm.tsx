import React from "react";
import { findSubBlocks, splitGrid } from "../Annotations";
import { drawDataFlow } from "../components/DataFlow";
import { drawDependences } from "../Interaction";
import { clamp } from "@/src/utils/data";
import { lerp } from "@/src/utils/math";
import { Dim, Vec3 } from "@/src/utils/vector";
import { Phase } from "./Walkthrough";
import { processUpTo, startProcessBefore } from "./Walkthrough00_Intro";
import { commentary, DimStyle, IWalkthroughArgs, moveCameraTo, setInitialCamera } from "./WalkthroughTools";
import { aiCallout } from "../components/AiNote";

export function walkthrough03_LayerNorm(args: IWalkthroughArgs) {
    let { walkthrough: wt, layout, state, tools: { afterTime, c_str, c_blockRef, c_dimRef, breakAfter, cleanup } } = args;
    let { C } = layout.shape;

    if (wt.phase !== Phase.Input_Detail_LayerNorm) {
        return;
    }

    let ln = layout.blocks[0].ln1;

    setInitialCamera(state, new Vec3(-6.680, 0.000, -65.256), new Vec3(281.000, 9.000, 2.576));
    wt.dimHighlightBlocks = [layout.residual0, ...ln.cubes];

    commentary(wt, null, 0)`

上一节得到的 ${c_blockRef('_Input Embedding（输入嵌入）_', state.layout.residual0)} 矩阵，现在正式进入我们的第一个 Transformer 模块。

进入 Transformer 模块的第一步，是对这个矩阵执行 _Layer Normalization（层归一化，简称 LayerNorm）_。这个操作会对矩阵中的**每一列独立进行标准化**（列与列之间互不干扰）。`;
    breakAfter();

    let t_moveCamera = afterTime(null, 1.0);
    let t_hideExtra = afterTime(null, 1.0, 1.0);
    let t_moveInputEmbed = afterTime(null, 1.0);
    let t_moveCameraClose = afterTime(null, 0.5);

    breakAfter();
    commentary(wt)`
归一化（Normalization）是深度神经网络训练中极其关键的一步，它能大幅提升深层模型训练时的数值稳定性。

因为每一列的处理方式完全独立，我们先聚焦到第 4 列（${c_dimRef('t = 3', DimStyle.T)}）来仔细观察。
${aiCallout('把 LayerNorm 想象成「录音棚的自动音量平衡器」', <>
    <p>深度大模型有几十甚至上百层，数值每穿过一层矩阵乘法，就可能像滚雪球一样越变越大（飙到几万导致溢出），或者越变越小（萎缩到接近 0 导致信号消失）。</p>
    <p><strong>LayerNorm</strong> 就像每个车间门口的<strong>自动音量平衡器</strong>：不管上一层送进来的 48 个特征值有多失衡，先统一拉平到「平均音量 0、动态范围 1」的标准线，确保下游每一层都在最舒适的数值区间里干活！</p>
</>, 'analogy')}`;

    breakAfter();
    let t_focusColumn = afterTime(null, 0.5);

    // mu ascii: \u03bc
    // sigma ascii: \u03c3
    breakAfter();
    commentary(wt)`
标准化的目标，是让这一列 48 个数字的**均值变为 0、标准差变为 1**。做法非常直接：先算出这一列的两个统计量——${c_blockRef('均值 Mean (μ)', ln.lnAgg1)} 与 ${c_blockRef('标准差 Std Dev (σ)', ln.lnAgg2)}，然后把列里每个数都「减去均值，再除以标准差」。`;

    breakAfter();

    let t_calcMuAgg = afterTime(null, 0.5);
    let t_calcVarAgg = afterTime(null, 0.5);

    // 1e-5 as 1x10^-5, but with superscript: 1x10<sup>-5</sup>

    breakAfter();
    commentary(wt)`
在右侧 3D 弹窗公式中，我们用 E[x] 表示这一列（长度为 ${c_dimRef('C', DimStyle.C)}）的均值，用 Var[x] 表示方差（方差就是标准差的平方）。公式里加上的极小值 ε（ε = ${<>1&times;10<sup>-5</sup></>}）是为了防止分母恰好等于 0 而发生除零崩溃。

因为均值和标准差要反复给整列 48 个元素共用，所以我们先把它们存进黄色的聚合统计块（Aggregation Layer）里复用，避免重复计算。

最后，拿到标准化的数值后，我们再把列里的每个元素乘以一个训练学出来的 ${c_blockRef('缩放权重 Weight (γ)', ln.lnSigma)}，再加上一个 ${c_blockRef('平移偏置 Bias (β)', ln.lnMu)}，就得到了最终的 ${c_blockRef('归一化结果 Normalized Values', ln.lnResid)}。
${aiCallout('为什么标准化完，又要乘 γ、加 β？这不是多此一举吗？', <>
    <p>完全不是！如果强行把每一层都锁死在「均值 0、方差 1」，可能会抹杀掉模型真正想表达的强弱差异。加上可学习的 <code>γ（缩放旋钮）</code> 和 <code>β（平移旋钮）</code>，相当于告诉模型：</p>
    <p><strong>「我先把你的音量归零校稳；如果训练发现某个特征通道确实需要放大 3 倍才好用，你可以自己拧 γ 旋钮调回来！」</strong>既稳住了训练，又保留了表达自由度。</p>
    <p><strong>Pre-Norm 细节：</strong>注意 GPT-2 把 LayerNorm 放在 Attention/MLP <em>之前</em>（Pre-Norm），就像先系安全带再踩油门，能让上百层的超深网络稳定收敛。</p>
</>, 'insight')}`;

    breakAfter();

    let t_clean_aggs = afterTime(null, 0.2);
    cleanup(t_clean_aggs, [t_calcMuAgg, t_calcVarAgg]);
    let t_colSequence = afterTime(null, 2.0);

    breakAfter();
    commentary(wt)`
对 ${c_blockRef('输入嵌入矩阵 Input Embedding', layout.residual0)} 的每一列都执行一遍同样的归一化，我们就得到了整齐稳定的 ${c_blockRef('归一化输入嵌入 Normalized Input Embedding', ln.lnResid)}，可以放心送入下一站——自注意力（Self-Attention）层了！
${aiCallout('LayerNorm → 现代大模型的 RMSNorm（均方根归一化）', <>
    <p>现代开源与闭源大模型（如 <strong>Llama、Qwen、DeepSeek、Mistral</strong>）几乎全部将 LayerNorm 替换为了更简洁的 <strong>RMSNorm</strong>。</p>
    <p>区别只有一点：RMSNorm <strong>省去了「算均值、减均值」</strong>，只按均方根（Root Mean Square）做缩放！研究证明减均值对大模型效果几乎没有影响，省掉后却能显著减少显存读写、让推理速度明显提速。</p>
</>, 'modern')}`;

    breakAfter();
    let t_cleanupSplits = afterTime(null, 0.5);
    cleanup(t_cleanupSplits, [t_focusColumn]);
    if (t_cleanupSplits.t > 0) {
        t_colSequence.t = 0;
    }
    let t_runAggFull = afterTime(null, 2.0);
    let t_runNormFull = afterTime(null, 6.0);

    moveCameraTo(state, t_moveCamera, new Vec3(21.2, 0, -102.9), new Vec3(281.5, 11, 1.7));

    let exampleIdx = 3;
    let ln1 = layout.blocks[0].ln1;
    let inputBlock = layout.residual0;

    inputBlock.highlight = lerp(0, 0.3, t_hideExtra.t);

    let relevantBlocks = new Set([
        layout.residual0,
        ...ln1.cubes,
    ]);

    for (let blk of layout.cubes) {
            if (!relevantBlocks.has(blk)) {
            blk.opacity = lerp(1.0, 0.0, t_hideExtra.t);
        }
    }

    for (let blk of relevantBlocks) {
        if (blk != layout.residual0 && blk.t !== 'w') {
            blk.access!.disable = true;
        }
    }

    let startResidualY = layout.residual0.y;
    let endResidulY = ln1.lnResid.y;
    layout.residual0.y = lerp(startResidualY, endResidulY, t_moveInputEmbed.t);

    if (t_moveInputEmbed.t >= 0.0) {
        inputBlock.highlight = lerp(0.3, 0.0, t_moveInputEmbed.t);
    }

    moveCameraTo(state, t_moveCameraClose, new Vec3(-14.1, 0, -187.1), new Vec3(270, 4, 0.7));

    let splitAmt = lerp(0.0, 2.0, t_focusColumn.t);
    let splitPos = exampleIdx + 0.5;

    let otherColOpacity = lerp(1.0, 0.3, t_focusColumn.t);
    ln1.lnAgg1.opacity = otherColOpacity;
    ln1.lnAgg2.opacity = otherColOpacity;
    ln1.lnResid.opacity = otherColOpacity;
    inputBlock.opacity = otherColOpacity;

    if (t_focusColumn.t > 0) {
        let aggMuCol = splitGrid(layout, ln1.lnAgg1, Dim.X, splitPos, splitAmt)!;
        let aggVarCol = splitGrid(layout, ln1.lnAgg2, Dim.X, splitPos, splitAmt)!;
        let residCol = splitGrid(layout, ln1.lnResid, Dim.X, splitPos, splitAmt)!;
        let inputCol = splitGrid(layout, inputBlock, Dim.X, splitPos, splitAmt)!;
        aggMuCol.opacity = 1.0;
        aggVarCol.opacity = 1.0;
        residCol.opacity = 1.0;
        inputCol.opacity = 1.0;

        let aggDestIdx = new Vec3(exampleIdx, 0, 0);
        if (t_calcMuAgg.t > 0.0) {
            let pinIdx = new Vec3(0, 10, 0);
            drawDependences(state, ln1.lnAgg1, aggDestIdx);
            drawDataFlow(state, ln1.lnAgg1, aggDestIdx, pinIdx);
            aggMuCol.access!.disable = false;
            inputCol.highlight = 0.3;
        }

        if (t_calcVarAgg.t > 0.0) {
            let pinIdx = new Vec3(9, 9, 0);
            drawDependences(state, ln1.lnAgg2, aggDestIdx);
            drawDataFlow(state, ln1.lnAgg2, aggDestIdx, pinIdx);
            aggVarCol.access!.disable = false;
        }

        if (t_colSequence.t > 0.0) {
            aggMuCol.access!.disable = false;
            aggVarCol.access!.disable = false;

            let pinIdx = new Vec3(-10, 0, 0);

            let cPos = t_colSequence.t * C;
            let cIdx = clamp(Math.floor(cPos), 0, C - 1);
            let destIdx = new Vec3(exampleIdx, cIdx, 0);
            drawDependences(state, ln1.lnResid, destIdx);
            drawDataFlow(state, ln1.lnResid, destIdx, pinIdx);

            let targetCell = splitGrid(layout, residCol, Dim.Y, cIdx + 0.5, 0.0)!;
            targetCell.highlight = 0.3;

            findSubBlocks(residCol, Dim.Y, 0, cIdx).forEach((blk) => {
                blk.access!.disable = false;
            });
        }
    }

    if (t_runAggFull.t > 0.0) {
        try {
            let processInfo = startProcessBefore(state, ln1.lnAgg1);
            processUpTo(state, t_runAggFull, ln1.lnAgg2, processInfo);
            processUpTo(state, t_runNormFull, ln1.lnResid, processInfo);
        } catch (e) {
            console.log(e);
        }
    }
}
