'use client';

import React from 'react';
import clsx from 'clsx';
import { useProgramState } from '../Sidebar';
import { DimStyle, dimStyleText } from '../walkthrough/WalkthroughTools';
import s from './HoverBlockHud.module.scss';

interface IBlockGuide {
    cn: string;
    desc: string;
}

const BLOCK_GUIDE_MAP: Record<string, IBlockGuide> = {
    'Tokens': {
        cn: '输入词元编号',
        desc: '把每个输入字母（Token）查词表映射成的整数学号（A=0, B=1, C=2），这是整个模型里唯一出现整数的地方。',
    },
    'Token Embed': {
        cn: '词嵌入权重表',
        desc: '训练好的“词义属性词典”：每个词元对应一列 48 维向量，像给每个词办了一张多维雷达属性卡。',
    },
    'Position Embed': {
        cn: '位置嵌入权重表',
        desc: '训练好的“座位号贴纸”：告诉模型每个词排在句子的第几个位置，防止分不清“狗咬人”和“人咬狗”。',
    },
    'Input Embed': {
        cn: '输入嵌入矩阵',
        desc: '词嵌入 + 位置嵌入逐元素相加的成品，正式进入第一层 Transformer 的“残差高速公路”起点。',
    },
    'LN Agg: μ, σ': {
        cn: '层归一化统计量（均值 μ / 标准差 σ）',
        desc: '临时记账本：为每一列先算出均值 μ 和标准差 σ，方便后续把数值拉回统一的 0 均值、1 方差尺度。',
    },
    'γ': {
        cn: '层归一化缩放权重 (γ)',
        desc: '可学习的“音量增益旋钮”：标准化后再按通道缩放，让模型自主决定哪些特征更响亮。',
    },
    'β': {
        cn: '层归一化偏置 (β)',
        desc: '可学习的“基准平移旋钮”：标准化并缩放后加上偏置，恢复模型的表达自由度。',
    },
    'Layer Norm': {
        cn: '层归一化输出',
        desc: '经过“自动音量平衡器”校准后的稳定特征向量，防止深层网络数值爆炸或消失。',
    },
    'Q Weights': {
        cn: '查询（Query）权重矩阵',
        desc: '负责把每个 Token 加工成“问题向量 Q”的模具：决定这个词想去向别人打听什么信息。',
    },
    'K Weights': {
        cn: '键（Key）权重矩阵',
        desc: '负责把每个 Token 加工成“胸牌标签 K”的模具：决定这个词对外展示哪些检索特征。',
    },
    'V Weights': {
        cn: '值（Value）权重矩阵',
        desc: '负责把每个 Token 加工成“干货内容 V”的模具：一旦被其他词关注，就把这份信息分享出去。',
    },
    'QKV Weights': {
        cn: 'Q/K/V 联合权重矩阵',
        desc: '合并存放的 Query / Key / Value 线性投影权重参数。',
    },
    'Q Bias': {
        cn: '查询（Query）偏置',
        desc: '计算 Query 向量时额外加上的可学习偏置项。',
    },
    'K Bias': {
        cn: '键（Key）偏置',
        desc: '计算 Key 向量时额外加上的可学习偏置项。',
    },
    'V Bias': {
        cn: '值（Value）偏置',
        desc: '计算 Value 向量时额外加上的可学习偏置项。',
    },
    'Q vectors': {
        cn: '查询向量组 (Q)',
        desc: '每个 Token 举手发出的“提问清单”，用来和之前所有 Token 的胸牌 K 做点积打分。',
    },
    'K vectors': {
        cn: '键向量组 (K)',
        desc: '每个 Token 佩戴的“内容胸牌”，等待后面 Token 的 Q 来匹配相关度。',
    },
    'V vectors': {
        cn: '值向量组 (V)',
        desc: '每个 Token 笔记本里的“实际干货”，最终按注意力权重加权融合。',
    },
    'QKV vectors': {
        cn: 'Q/K/V 联合向量',
        desc: '当前注意力头生成的 Query / Key / Value 向量集合。',
    },
    'Attention Matrix': {
        cn: '原始注意力打分矩阵',
        desc: 'Q 与历史 K 做点积并除以 √A 得到的相似度打分表；因“不能偷看未来”，呈下三角形状。',
    },
    'Attn Matrix Softmax': {
        cn: '归一化注意力权重矩阵',
        desc: '经过 Softmax 切分成“总和为 100% 蛋糕”的注意力分配比例，决定从每个历史词吸取多少干货。',
    },
    'V Output': {
        cn: '单头注意力输出',
        desc: '用 Softmax 注意力权重对历史 V 向量加权求和后，该注意力头汇总出的上下文新信息。',
    },
    'V Output Combined': {
        cn: '多头输出拼接',
        desc: '把所有注意力头各自收集到的 16 维情报上下拼在一起，还原回 48 维。',
    },
    'Projection Weights': {
        cn: '注意力输出投影权重',
        desc: '把多个注意力头拼接后的结果做一次跨头综合消化与信息融合的线性变换权重。',
    },
    'Projection Bias': {
        cn: '注意力输出投影偏置',
        desc: '多头注意力输出投影时加上的可学习偏置项。',
    },
    'Attention Output': {
        cn: '多头自注意力最终输出',
        desc: '跨头融合后的“增量补丁 Δx”，马上要加回到残差高速公路主干上。',
    },
    'Attention Residual': {
        cn: '注意力残差汇合结果',
        desc: '原始输入 + 注意力增量补丁，既保留旧记忆又注入了刚聊出来的上下文线索！',
    },
    'MLP Weights': {
        cn: 'MLP 升维权重 (C → 4C)',
        desc: '把 48 维特征摊开到 4 倍宽（192 维）“大工作台”上的权重矩阵，方便拆解复杂模式。',
    },
    'MLP Bias': {
        cn: 'MLP 升维偏置',
        desc: 'MLP 第一层升维线性变换的偏置项。',
    },
    'MLP': {
        cn: 'MLP 升维中间特征 (4C)',
        desc: '已展开到 4 倍宽度的隐藏层特征，准备进入 GELU 非线性筛选开关。',
    },
    'MLP Activation': {
        cn: 'GELU 非线性激活输出',
        desc: '经过平滑“智能筛子”GELU 筛选后被点亮的神经元特征，赋予模型处理复杂非线性逻辑的能力。',
    },
    'MLP Projection Weights': {
        cn: 'MLP 降维权重 (4C → C)',
        desc: '把 192 维工作台上提炼出的思考结论压缩回 48 维的权重矩阵。',
    },
    'MLP Projection Bias': {
        cn: 'MLP 降维偏置',
        desc: 'MLP 第二层降维投影的偏置项。',
    },
    'MLP Result': {
        cn: 'MLP 独立思考输出',
        desc: '每个 Token 回工位独立深加工后产出的“思考补丁 Δx”。',
    },
    'MLP Residual': {
        cn: 'Transformer 块最终输出',
        desc: '再次通过残差相加完成本层全部工作，带着更丰富的语义送入下一层 Transformer！',
    },
    'LM Head Weights': {
        cn: '语言模型输出头权重',
        desc: '把最终 48 维语义向量翻译回词表上每个候选词打分（Logits）的最后一道矩阵。',
    },
    'Logits': {
        cn: '原始词表打分 (Logits)',
        desc: '模型对词表中每个候选词给出的未归一化原始分数（对数几率），分数越高越倾向选它。',
    },
    'SM Agg': {
        cn: 'Softmax 聚合统计量',
        desc: '记录每列最大值（防指数溢出）及指数和，用于数值稳定的 Softmax 概率换算。',
    },
    'Logits Softmax': {
        cn: '下一个词的预测概率分布',
        desc: '最终答案！每一列给出紧跟其后的下一个 Token 是 A / B / C 的百分比概率。',
    },
};

export const HoverBlockHud: React.FC = () => {
    const progState = useProgramState();
    const hover = progState?.display.hoverTarget;

    if (!hover) {
        return (
            <div className={s.hudWrap}>
                <div className={s.hintBar}>
                    悬停任意 3D 方块查看中文解析 · 拖拽旋转 · 滚轮缩放 · 空格继续
                </div>
            </div>
        );
    }

    const cube = hover.mainCube;
    const rawName = cube.name || 'Tensor Block';
    const guide = BLOCK_GUIDE_MAP[rawName] ?? {
        cn: rawName === '' ? '辅助聚合统计块' : rawName,
        desc: cube.t === 'w'
            ? '预训练阶段学到的固定权重参数（蓝色），推理期间保持不变。'
            : cube.t === 'a'
            ? '用于 LayerNorm 或 Softmax 的中间聚合统计量（黄色），提高计算复用率。'
            : '当前输入序列在推理过程中实时流动的中间张量（绿色）。',
    };

    const typeMeta =
        cube.t === 'w'
            ? { label: '蓝色 · 模型权重 Weights', cls: s.typeWeight }
            : cube.t === 'a'
            ? { label: '黄色 · 聚合统计 Aggregates', cls: s.typeAggregate }
            : { label: '绿色 · 中间激活 Activations', cls: s.typeIntermediate };

    const dimXName = cube.dimX !== DimStyle.None ? dimStyleText(cube.dimX) : 'X';
    const dimYName = cube.dimY !== DimStyle.None ? dimStyleText(cube.dimY) : 'Y';

    return (
        <div className={s.hudWrap}>
            <div className={s.card}>
                <div className={s.cardHeader}>
                    <span className={s.cnName}>{guide.cn}</span>
                    <span className={clsx(s.typePill, typeMeta.cls)}>{typeMeta.label}</span>
                </div>
                {rawName && <div className={s.enTerm}>3D 标签: {rawName}</div>}
                <div className={s.desc}>{guide.desc}</div>
                <div className={s.metaRow}>
                    <span>形状: {dimXName}({cube.cx}) × {dimYName}({cube.cy})</span>
                    <span>单元: ({hover.mainIdx.x}, {hover.mainIdx.y})</span>
                </div>
            </div>
        </div>
    );
};
