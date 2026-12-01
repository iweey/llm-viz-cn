import { duplicateGrid, splitGrid } from "../Annotations";
import { getBlockValueAtIdx } from "../components/DataFlow";
import { IBlkDef } from "../GptModelLayout";
import { drawText, IFontOpts, measureText } from "../render/fontRender";
import { lerp } from "@/src/utils/math";
import { Mat4f } from "@/src/utils/matrix";
import { Dim, Vec3, Vec4 } from "@/src/utils/vector";
import { Phase } from "./Walkthrough";
import { commentary, DimStyle, IWalkthroughArgs, moveCameraTo, setInitialCamera } from "./WalkthroughTools";
import { processUpTo, startProcessBefore } from "./Walkthrough00_Intro";
import { aiCallout } from "../components/AiNote";

export function walkthrough02_Embedding(args: IWalkthroughArgs) {
    let { walkthrough: wt, state, tools: { c_str, c_blockRef, c_dimRef, afterTime, cleanup, breakAfter }, layout } = args;
    let render = state.render;

    if (wt.phase !== Phase.Input_Detail_Embedding) {
        return;
    }

    setInitialCamera(state, new Vec3(15.654, 0.000, -80.905), new Vec3(287.000, 14.500, 3.199));
    wt.dimHighlightBlocks = [layout.idxObj, layout.tokEmbedObj, layout.posEmbedObj, layout.residual0];

    commentary(wt)`
前面我们看到，输入的字母（Token）通过简单的查表被映射成了一串整数。
这些整数——即 ${c_blockRef('_Token Indices（词元编号）_', state.layout.idxObj, DimStyle.TokenIdx)}——是整个模型中**第一次也是唯一一次**出现整数的地方。从这一步往后，模型里流动的全部都是浮点数（小数）。

现在我们挑第 4 个词元（索引 index = 3，因为从 0 开始数）来追踪，看看它是如何生成 ${c_blockRef('_Input Embedding（输入嵌入）_', state.layout.residual0)} 中的第 4 列向量的。`;
    breakAfter();

    let t_moveCamera = afterTime(null, 1.0);
    let t0_splitEmbedAnim = afterTime(null, 0.3);

    breakAfter();

    commentary(wt)`
我们拿着这个词元的编号（这里是字母 ${c_str('B', DimStyle.Token)} = ${c_dimRef('1', DimStyle.TokenIdx)}），去左侧的 ${c_blockRef('_Token Embedding Matrix（词嵌入矩阵）_', state.layout.tokEmbedObj)} 里查出第 2 列（按 0 起始索引，第 1 列索引为 0，第 2 列索引为 1）。

这样就抽出了一条长度为 ${c_dimRef('_C_ = 48', DimStyle.C)} 的列向量，我们称它为 **Token Embedding（词嵌入向量）**。
${aiCallout('把 Token Embedding 想象成「学号 → 48 维雷达属性卡」', <>
    <p>为什么不能直接把学号 <code>0、1、2</code> 拿去做算术？因为学号没有语义——<code>2</code> 号球员并不比 <code>1</code> 号高两倍，「猫」的编号也不该是「狗」和「桌子」的平均值。</p>
    <p><strong>Embedding（嵌入）</strong>相当于给每个词办理一张 <strong>48 维雷达属性卡</strong>：每个维度都代表某种隐含特征（比如「是不是动物」「偏正面还是负面」「常出现在句首还是句尾」）。语义越接近的词，它们的属性卡在 48 维空间里就靠得越近！</p>
</>, 'analogy')}`;
    breakAfter();

    let t1_fadeEmbedAnim = afterTime(null, 0.3);
    let t2_highlightTokenEmbed = afterTime(null, 0.8);

    breakAfter();

    commentary(wt)`
因为当前观察的字母 ${c_str('B', DimStyle.Token)} 处于句子的第 4 个_位置_（t = ${c_dimRef('3', DimStyle.T)}），所以我们还要去右侧的 ${c_blockRef('_Position Embedding Matrix（位置嵌入矩阵）_', state.layout.posEmbedObj)} 里取出第 4 列。

这同样给出一条长度为 ${c_dimRef('_C_ = 48', DimStyle.C)} 的列向量，称为 **Position Embedding（位置嵌入向量）**。
${aiCallout('Position Embedding：给属性卡贴一张「座位号贴纸」', <>
    <p>人类读句子是一个字一个字按顺序读的，但 Transformer 为了在 GPU 上极致并行，是一口气把所有词<strong>同时</strong>扫进来的。如果不告诉它谁在前、谁在后，模型眼中<strong>「狗咬人」和「人咬狗」就会长得一模一样！</strong></p>
    <p>所以必须给每个词的属性卡贴上一张<strong>「座位号贴纸」</strong>（第 0 座、第 1 座、第 2 座……），让模型同时记住「你是谁」以及「你坐在哪儿」。</p>
</>, 'analogy')}`;
    breakAfter();

    let t4_highlightPosEmbed = afterTime(null, 0.8);

    breakAfter();

    commentary(wt)`
注意看这两张矩阵的颜色：它们都是**蓝色**的，意味着无论是词嵌入还是位置嵌入，都不是人工硬编码的，而是模型在训练过程中自己学出来的权重参数。

拿到这两条长度同为 ${c_dimRef('_C_ = 48', DimStyle.C)} 的列向量后，操作极其简单——**逐元素直接相加**，融合成一条全新的 48 维列向量！
`;

    breakAfter();

    let t3_moveTokenEmbed = afterTime(null, 0.8);
    let t5_movePosEmbed = afterTime(null, 0.8);
    let t6_plusSymAnim = afterTime(null, 0.8);
    let t7_addAnim = afterTime(null, 0.8);
    let t8_placeAnim = afterTime(null, 0.8);
    let t9_cleanupInstant = afterTime(null, 0.0);
    let t10_fadeAnim = afterTime(null, 0.8);

    breakAfter();

    commentary(wt)`
现在我们对输入序列里的所有 Token 重复这套查表与相加流程，就能一次性得到同时编码了「词义信息」与「位置信息」的完整向量矩阵。

`;

    breakAfter();

    let t11_fillRest = afterTime(null, 5.0);

    breakAfter();

    commentary(wt)`
现在你可以把鼠标悬停在右侧 ${c_blockRef('_Input Embedding（输入嵌入）_', state.layout.residual0)} 的任意一个小格子上，实时查看它的数值来源与加法公式！

所有输入 Token 处理完毕后，我们就得到了一个尺寸为 ${c_dimRef('_T_', DimStyle.T)} × ${c_dimRef('_C_', DimStyle.C)} 的矩阵：
• ${c_dimRef('_T_', DimStyle.T)} 代表 ${c_dimRef('_Time（时间步 / 序列位置）_', DimStyle.T)}，你可以把排在后面的词想象成「时间上更晚出现」。
• ${c_dimRef('_C_', DimStyle.C)} 代表 ${c_dimRef('_Channel（通道数）_', DimStyle.C)}，也常叫作 Feature（特征维）、Hidden Size（隐藏层维度）或 Embedding Size（嵌入维度）。${c_dimRef('_C_', DimStyle.C)} 是模型的重要超参数（Hyperparameter）之一，由设计者在「模型体积/算力成本」与「表达能力」之间权衡选定。

这个被称为 ${c_blockRef('_Input Embedding（输入嵌入）_', state.layout.residual0)} 的矩阵已经整装待发，即将进入下方的神经网络主干。请牢记这个由 ${c_dimRef('T', DimStyle.T)} 列、每列长 ${c_dimRef('C', DimStyle.C)} 构成的绿色矩阵形状——它将在接下来的整份指南里反复出现！
${aiCallout('GPT-2 绝对位置编码 → 现代 LLM 的 RoPE（旋转位置编码）', <>
    <p>nano-gpt 与 GPT-2 采用的是在输入层直接加「绝对座位号」的做法，缺点是一旦遇到比训练长度更长的文章（超过最大座位号）就会抓瞎。</p>
    <p>现代主流大模型（如 <strong>Llama、Qwen、DeepSeek、Gemma</strong>）普遍升级为 <strong>RoPE（Rotary Position Embedding，旋转位置编码）</strong>：它不再把位置硬加在输入上，而是在每一层自注意力计算时，把 Q/K 向量按位置旋转一个角度——就像两根表针的夹角只取决于「相对时间差」，从而轻松支撑 128K 甚至百万字超长上下文！</p>
</>, 'modern')}`;

    cleanup(t9_cleanupInstant, [t3_moveTokenEmbed, t5_movePosEmbed, t6_plusSymAnim, t7_addAnim, t8_placeAnim]);
    cleanup(t10_fadeAnim, [t0_splitEmbedAnim, t1_fadeEmbedAnim, t2_highlightTokenEmbed, t4_highlightPosEmbed]);

    moveCameraTo(state, t_moveCamera, new Vec3(7.6, 0, -33.1), new Vec3(290, 15.5, 0.8));

    let residCol: IBlkDef = null!;
    let exampleIdx = 3;
    if ((t0_splitEmbedAnim.t > 0.0 || t10_fadeAnim.t > 0.0) && t11_fillRest.t === 0) {
        splitGrid(layout, layout.idxObj, Dim.X, exampleIdx + 0.5, t0_splitEmbedAnim.t * 4.0);

        layout.residual0.access!.disable = true;
        layout.residual0.opacity = lerp(1.0, 0.1, t1_fadeEmbedAnim.t);

        residCol = splitGrid(layout, layout.residual0, Dim.X, exampleIdx + 0.5, t0_splitEmbedAnim.t * 4.0)!;
        residCol.highlight = 0.3;

        residCol.opacity = lerp(1.0, 0.0, t1_fadeEmbedAnim.t);

    }

    let tokValue = getBlockValueAtIdx(layout.idxObj, new Vec3(exampleIdx, 0, 0)) ?? 1;


    let tokColDupe: IBlkDef | null = null;
    let posColDupe: IBlkDef | null = null;

    if (t2_highlightTokenEmbed.t > 0.0) {
        let tokEmbedCol = splitGrid(layout, layout.tokEmbedObj, Dim.X, tokValue + 0.5, t2_highlightTokenEmbed.t * 4.0)!;

        tokColDupe = duplicateGrid(layout, tokEmbedCol);
        tokColDupe.t = 'i';
        tokEmbedCol.highlight = 0.3;

        let startPos = new Vec3(tokEmbedCol.x, tokEmbedCol.y, tokEmbedCol.z);
        let targetPos = new Vec3(residCol.x, residCol.y, residCol.z).add(new Vec3(-2.0, 0, 3.0));

        let pos = startPos.lerp(targetPos, t3_moveTokenEmbed.t);

        tokColDupe.x = pos.x;
        tokColDupe.y = pos.y;
        tokColDupe.z = pos.z;
    }


    if (t4_highlightPosEmbed.t > 0.0) {
        let posEmbedCol = splitGrid(layout, layout.posEmbedObj, Dim.X, exampleIdx + 0.5, t4_highlightPosEmbed.t * 4.0)!;

        posColDupe = duplicateGrid(layout, posEmbedCol);
        posColDupe.t = 'i';
        posEmbedCol.highlight = 0.3;

        let startPos = new Vec3(posEmbedCol.x, posEmbedCol.y, posEmbedCol.z);
        let targetPos = new Vec3(residCol.x, residCol.y, residCol.z).add(new Vec3(2.0, 0, 3.0));

        let pos = startPos.lerp(targetPos, t5_movePosEmbed.t);

        posColDupe.x = pos.x;
        posColDupe.y = pos.y;
        posColDupe.z = pos.z;
    }

    if (t6_plusSymAnim.t > 0.0 && tokColDupe && posColDupe && t7_addAnim.t < 1.0) {
        for (let c = 0; c < layout.shape.C; c++) {
            let plusCenter = new Vec3(
                (tokColDupe.x + tokColDupe.dx + posColDupe.x) / 2,
                tokColDupe.y + layout.cell * (c + 0.5),
                tokColDupe.z + tokColDupe.dz / 2);

            let isActive = t6_plusSymAnim.t > (c + 1) / layout.shape.C;
            let opacity = lerp(0.0, 1.0, isActive ? 1 : 0);

            let fontOpts: IFontOpts = { color: new Vec4(0, 0, 0, 1).mul(opacity), size: 1.5, mtx: Mat4f.fromTranslation(plusCenter) };
            let w = measureText(render.modelFontBuf, '+', fontOpts);

            drawText(render.modelFontBuf, '+', -w/2, -fontOpts.size/2, fontOpts);
        }
    }

    let origResidPos = residCol ? new Vec3(residCol.x, residCol.y, residCol.z) : new Vec3();
    let offsetResidPos = origResidPos.add(new Vec3(0.0, 0, 3.0));

    if (t7_addAnim.t > 0.0 && tokColDupe && posColDupe) {
        let targetPos = offsetResidPos;
        let tokStartPos = new Vec3(tokColDupe.x, tokColDupe.y, tokColDupe.z);
        let posStartPos = new Vec3(posColDupe.x, posColDupe.y, posColDupe.z);

        let tokPos = tokStartPos.lerp(targetPos, t7_addAnim.t);
        let posPos = posStartPos.lerp(targetPos, t7_addAnim.t);

        tokColDupe.x = tokPos.x;
        tokColDupe.y = tokPos.y;
        tokColDupe.z = tokPos.z;
        posColDupe.x = posPos.x;
        posColDupe.y = posPos.y;
        posColDupe.z = posPos.z;

        if (t7_addAnim.t > 0.95) {
            tokColDupe.opacity = 0.0;
            posColDupe.opacity = 0.0;
            residCol.opacity = 1.0;
            residCol.highlight = 0.0;
            residCol.access!.disable = false;
            residCol.x = targetPos.x;
            residCol.y = targetPos.y;
            residCol.z = targetPos.z;
        }
    }

    if (t8_placeAnim.t > 0.0) {
        let startPos = offsetResidPos;
        let targetPos = origResidPos;
        let pos = startPos.lerp(targetPos, t8_placeAnim.t);
        residCol.x = pos.x;
        residCol.y = pos.y;
        residCol.z = pos.z;
    }

    if (t9_cleanupInstant.t > 0.0 && residCol) {
        residCol.opacity = 1.0;
        residCol.highlight = 0.0;
        residCol.access!.disable = false;
    }

    if (t11_fillRest.t > 0.0) {
        layout.residual0.access!.disable = true;

        let prevInfo = startProcessBefore(state, layout.residual0);
        processUpTo(state, t11_fillRest, layout.residual0, prevInfo);
    }
    // new Vec3(-6.9, 0, -36.5), new Vec3(281.5, 5.5, 0.8)
}
