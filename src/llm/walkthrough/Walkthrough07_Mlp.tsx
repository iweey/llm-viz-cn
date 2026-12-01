import React from "react";
import { Dim, Vec3 } from "@/src/utils/vector";
import { Phase } from "./Walkthrough";
import { commentary, DimStyle, dimStyleColor, IWalkthroughArgs, setInitialCamera } from "./WalkthroughTools";
import { dimProps, findSubBlocks, splitGrid } from "../Annotations";
import { lerp } from "@/src/utils/math";
import { IBlkDef, getBlkDimensions } from "../GptModelLayout";
import { processUpTo, startProcessBefore } from "./Walkthrough00_Intro";
import { drawDataFlow } from "../components/DataFlow";
import { drawDependences } from "../Interaction";
import { makeArray, makeArrayRange } from "@/src/utils/data";
import { aiCallout } from "../components/AiNote";

export function walkthrough07_Mlp(args: IWalkthroughArgs) {
    let { walkthrough: wt, state, layout, tools: { afterTime, c_blockRef, c_dimRef, breakAfter, cleanup } } = args;

    if (wt.phase !== Phase.Input_Detail_Mlp) {
        return;
    }

    let block = layout.blocks[0];

    setInitialCamera(state, new Vec3(-154.755, 0.000, -460.042), new Vec3(289.100, -8.900, 2.298));
    wt.dimHighlightBlocks = [block.ln2.lnResid, block.mlpAct, block.mlpFc, block.mlpFcBias, block.mlpFcWeight, block.mlpProjBias, block.mlpProjWeight, block.mlpResult, block.mlpResidual];

    commentary(wt)`

Transformer 块的下半场——紧跟在自注意力之后——是 **MLP（Multi-Layer Perceptron，多层感知机，又称 FFN 前馈神经网络）**。名字听着拗口，其实就是一座经典的两层全连接神经网络。

与进入自注意力之前一样，向量在进入 MLP 之前也要先做一次 ${c_blockRef('层归一化 Layer Normalization', block.ln2.lnResid)}。

在 MLP 内部，每一条长度为 ${c_dimRef('C = 48', DimStyle.C)} 的列向量都会**各自独立地**（Token 之间不再对话）依次经过三步加工：

1. 第一次 ${c_blockRef('线性升维变换', block.mlpFcWeight)} + ${c_blockRef('偏置 Bias', block.mlpFcBias)}：把向量拉宽 4 倍，变成长度 ${c_dimRef('4 * C', DimStyle.C4)}（192 维）。

2. 逐元素通过 **GELU** 非线性激活函数（Activation Function）。

3. 第二次 ${c_blockRef('线性降维投影', block.mlpProjWeight)} + ${c_blockRef('偏置 Bias', block.mlpProjBias)}：把向量重新压缩回原始长度 ${c_dimRef('C', DimStyle.C)}（48 维）。
${aiCallout('黄金分工：Attention 是「开会交流」，MLP 是「回工位独立思考 + 记忆知识库」', <>
    <p>把一个 Transformer 层想象成团队协作：</p>
    <ul>
        <li><strong>Self-Attention（上半场）</strong>：大家围坐开会，横向交换上下文信息；</li>
        <li><strong>MLP（下半场）</strong>：散会后各自回到工位，纵向消化刚刚收集来的情报，结合自己脑子里的长期知识做深度推理！</li>
    </ul>
    <p><strong>为什么要先「扩宽 4 倍（48 → 192）」再「缩回 48」？</strong>就像整理一团缠绕的毛线球，在狭小的 48 维小桌子上根本施展不开；先摊开到 <strong>4 倍宽的大工作台（192 维）</strong>，把复杂的特征组合拆解清楚，再把提炼出的结论打包带回 48 维！事实上，大模型占三分之二的参数都住在 MLP 里——大量世界事实知识（比如「法国首都是巴黎」）就存储在这里。</p>
</>, 'analogy')}

让我们挑出其中一列向量，全程追踪它的变身过程：
`;
    breakAfter();

    let t0_fadeOut = afterTime(null, 1.0);

    breakAfter();

commentary(wt)`
第一步，执行矩阵-向量乘法并加上偏置，把 48 维向量膨胀到 4 倍宽的 ${c_dimRef('4 * C', DimStyle.C4)}（192 维）。（注：为了 3D 空间排布更紧凑美观，这里的输出矩阵特意做了转置摆放，纯属可视化排版需要。）
`;
    breakAfter();

    let t1_process = afterTime(null, 3.0);

    breakAfter();

commentary(wt)`
第二步，对这 192 个数值逐一施加 **GELU（Gaussian Error Linear Unit）** 激活函数。这是任何神经网络的灵魂所在——它负责给模型注入**非线性（Non-linearity）**。GELU 的曲线长得很像经典的 ReLU（即 ${<code>max(0, x)</code>}，负数直接归零、正数原样通过），但在 0 附近用了一条丝滑的过渡曲线代替了生硬的折角：

${<ReluGraph />}
${aiCallout('为什么没有非线性激活函数，100 层大模型就会瞬间「退化成 1 层」？', <>
    <p>根据线性代数，无论你连续叠多少层纯矩阵乘法（<code>W₃ · W₂ · W₁ · x</code>），都可以合并成<strong>单独一个大矩阵</strong> <code>W_all · x</code>！没有非线性，再深的网络也只能画直线，学不会任何复杂推理。</p>
    <p><strong>GELU 就像智能「调光开关」</strong>：强正信号全速放行，大负信号关断静音，而在 0 附近的微弱负值则像柔和的调光器一样平滑过渡，避免了 ReLU 在负数区彻底「神经元死亡」的问题。</p>
</>, 'insight')}
`;
    breakAfter();

    let t2_process = afterTime(null, 3.0);

    breakAfter();

commentary(wt)`
第三步，用另一组矩阵-向量乘法加偏置，把经过激活筛选的 192 维向量重新投影压缩回原本的长度 ${c_dimRef('C', DimStyle.C)}（48 维）。
`;
    breakAfter();

    let t3_process = afterTime(null, 3.0);

    breakAfter();

commentary(wt)`
最后，和「自注意力 + 投影」的结尾如出一辙：通过**残差连接（Residual Connection）**，把 MLP 算出的思考增量逐元素加回到进入 MLP 之前的残差主干上。
`;
    breakAfter();

    let t4_process = afterTime(null, 3.0);

    breakAfter();
commentary(wt)`
现在我们把整套 MLP 流程同步应用到输入矩阵的所有列上：`;

    breakAfter();

    let t5_cleanup = afterTime(null, 1.0, 0.5);
    cleanup(t5_cleanup, [t0_fadeOut]);
    let t6_processAll = afterTime(null, 6.0);

    breakAfter();

commentary(wt)`
至此，MLP 阶段圆满收官！我们也拿到了这整座 Transformer 块的最终输出，准备好把它送入下一层 Transformer 继续深造了。
${aiCallout('GELU MLP → 现代大模型的 SwiGLU 门控与 MoE（混合专家）', <>
    <p><strong>SwiGLU（门控前馈网络）</strong>：现代主流模型（<strong>Llama、Qwen、Gemma、DeepSeek</strong>）把这里的两层 GELU MLP 升级成了带「动态闸门」的 <strong>SwiGLU</strong>——多出一路门控分支，按内容动态决定哪些隐藏特征能通过，同等参数下聪明得多。</p>
    <p><strong>MoE（Mixture of Experts，混合专家架构）</strong>：在 <strong>DeepSeek-V3 / Mixtral / Qwen-MoE</strong> 等超大规模模型中，工程师把一座臃肿的巨型 MLP 拆成几十甚至上百个「专科小 MLP」（比如代码专家、数学专家、诗歌专家）。每次推理时，路由器只给每个 Token 唤醒最对口的 2～8 个专家——<strong>总参数极大（知识面极广），但每次算力消耗极小！</strong></p>
</>, 'modern')}`;

    let targetIdx = 3;
    let inputBlk = block.ln2.lnResid;
    let mlp1Blk = block.mlpFc;
    let mlp2Blk = block.mlpAct;
    let mlpRes = block.mlpResult;
    let mlpResid = block.mlpResidual;

    function dimExceptVector(blk: IBlkDef, axis: Dim, disable: boolean) {
        if (t0_fadeOut.t === 0 || t6_processAll.t > 0) {
            return;
        }

        if (disable) {
            blk.access!.disable = true;
        }

        let col = splitGrid(layout, blk, axis, targetIdx + 0.5, lerp(0.0, 1.0, t0_fadeOut.t))!;

        for (let sub of blk.subs!) {
            sub.opacity = lerp(1.0, 0.2, t0_fadeOut.t);
        }

        col.opacity = 1.0;

        return col!;
    }

    dimExceptVector(inputBlk, Dim.X, false);
    let mlp1Col = dimExceptVector(mlp1Blk, Dim.Y, true);
    let mlp2Col = dimExceptVector(mlp2Blk, Dim.Y, true);
    let mlpResCol = dimExceptVector(mlpRes, Dim.X, true);
    let mplResIdCol = dimExceptVector(mlpResid, Dim.X, true);

    function processVector(blk: IBlkDef, col: IBlkDef | undefined, t: number, pinIdx: Vec3) {
        if (t === 0) {
            return;
        }

        let dim0 = blk.transpose ? Dim.Y : Dim.X;
        let dim1 = blk.transpose ? Dim.X : Dim.Y;
        let { cx: numCells } = dimProps(blk, dim1);

        let xPos = Math.floor(lerp(0, numCells, t));

        let destIdx = new Vec3().setAt(dim0, targetIdx).setAt(dim1, xPos).round_();

        if (col) {
            let row = splitGrid(layout, col, dim1, xPos, 0.0);
            for (let a of findSubBlocks(col, dim1, 0, xPos)) {
                a.access!.disable = false;
            }
        }

        if (t < 1.0) {
            drawDataFlow(state, blk, destIdx, pinIdx);
            drawDependences(state, blk, destIdx);
        } else if (col) {
            col!.access!.disable = false;
        }
    }

    processVector(mlp1Blk, mlp1Col, t1_process.t, new Vec3(40));
    processVector(mlp2Blk, mlp2Col, t2_process.t, new Vec3(mlp1Blk.cx / 2, -15));
    processVector(mlpRes, mlpResCol, t3_process.t, new Vec3(mlpRes.cx / 2, -15));
    processVector(mlpResid, mplResIdCol, t4_process.t, new Vec3(mlpRes.cx / 2, -15));

    if (t5_cleanup.t > 0.4) {
        mlp1Blk.access!.disable = true;
        mlp2Blk.access!.disable = true;
        mlpRes.access!.disable = true;
        mlpResid.access!.disable = true;
    }

    if (t6_processAll.t > 0) {
        let prevInfo = startProcessBefore(state, inputBlk);
        processUpTo(state, t6_processAll, mlpResid, prevInfo);
    }
}


const ReluGraph: React.FC = () => {

    let fnRelu = (x: number) => Math.max(0, x);
    let fnGelu = (x: number) => x * 0.5 * (1 + Math.tanh(Math.sqrt(2 / Math.PI) * (x + 0.044715 * Math.pow(x, 3))));

    function createMapping(range0: number, range1: number, domain0: number, domain1: number) {
        let m = (range1 - range0) / (domain1 - domain0);
        let b = range0 - m * domain0;
        return (x: number) => m * x + b;
    }

    let w = 200;
    let h = 160;

    let halfW = 3.2;
    let halfH = halfW * h / w;
    let hOffset = 1.1;

    let xScale = createMapping(0, w, -halfW, halfW);
    let yScale = createMapping(h, 0, -halfH + hOffset, halfH + hOffset);

    let xPts = makeArrayRange(100, -halfW, halfW);

    function makePath(fn: (x: number) => number) {
        let path = "";
        for (let x of xPts) {
            let y = fn(x);
            path += (path ? 'L' : 'M') + `${xScale(x)},${yScale(y)} `;
        }
        return path;
    }

    let vertTickVals = [-1, 1, 2, 3];

    let vertTicks = vertTickVals.map(a => {
        return { x: xScale(0), y: yScale(a), label: a };
    });

    let horizTickVals = [-3, -2, -1, 1, 2, 3];
    let horizTicks = horizTickVals.map(a => {
        return { x: xScale(a), y: yScale(0), label: a };
    });

    let tickColor = "gray";

    return <div className="flex flex-col items-center my-2">
        <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} className="bg-slate-100 rounded border border-slate-200">
            <line x1={xScale(-halfW)} x2={xScale(halfW)} y1={yScale(0)} y2={yScale(0)} stroke={"gray"} strokeWidth={1} />
            <line x1={xScale(0)} x2={xScale(0)} y1={yScale(-halfH + hOffset)} y2={yScale(halfH + hOffset)} stroke={"gray"} strokeWidth={1} />
            <path d={makePath(fnRelu)} stroke={"#6366f1"} strokeDasharray="4 3" fill="none" strokeWidth={1.5} opacity={0.75} />
            <path d={makePath(fnGelu)} stroke={dimStyleColor(DimStyle.Intermediates).toHexColor()} fill="none" strokeWidth={3} />
            {vertTicks.map((a, i) => <g key={i} transform={`translate(${a.x}, ${a.y})`}>
                <line x1={-5} x2={5} y1={0} y2={0} stroke={tickColor} strokeWidth={1} />
                <text x={10} y={5} fontSize={10} fill={tickColor}>{a.label}</text>
            </g>)}
            {horizTicks.map((a, i) => <g key={i} transform={`translate(${a.x}, ${a.y})`}>
                <line x1={0} x2={0} y1={-5} y2={5} stroke={tickColor} strokeWidth={1} />
                <text x={0} y={18} fontSize={10} textAnchor="middle" fill={tickColor}>{a.label}</text>
            </g>)}
        </svg>
        <div className="flex items-center gap-4 text-xs text-slate-600 mt-1">
            <span className="flex items-center gap-1"><span className="inline-block w-3 h-0.5" style={{ backgroundColor: dimStyleColor(DimStyle.Intermediates).toHexColor() }} /> GELU（平滑激活）</span>
            <span className="flex items-center gap-1"><span className="inline-block w-3 h-0.5 border-t-2 border-dashed border-indigo-500" /> ReLU（折线对比）</span>
        </div>
    </div>;
};
