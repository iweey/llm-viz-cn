# LLM 大语言模型 3D 交互式可视化（中文深度增强版 · `dev-cn`）

本项目基于 [Brendan Bycroft](https://github.com/bbycroft/llm-viz) 开源的 3D LLM 可视化项目 `llm-viz` 构建，针对中文读者进行了全面本土化与教学增强：

- **全量简体中文精译**：覆盖全部 10 个核心章节（总览 → 前置知识 → Embedding → LayerNorm → Self-Attention → Projection/残差 → MLP → Transformer 架构 → Softmax → Output/温度采样）及页面导航、目录架构图与交互控件；关键专业术语保留英文并附中文释义。
- **专属彩色 `✦ AI 讲解` 深度卡片**（支持一键开启/隐藏）：
  - **紫罗兰色 · 形象比喻**：用「流水线工厂」「48 维雷达属性卡 + 座位贴纸」「自动音量平衡器」「图书馆软检索」「残差信息高速公路」「开会 vs 回工位思考」「考霸 vs 诗人温度旋钮」等直观类比助记。
  - **琥珀暖金色 · 核心直觉**：深入拆解为何乘 γ/加 β、为何除以 √A、下三角因果掩码、Safe Softmax 防溢出、GELU 非线性、Weight Tying 等关键设计。
  - **青碧翡翠色 · 现代 LLM 演进**：串联 GPT-2 经典结构与现代主流大模型（Llama / Qwen / DeepSeek）的演进路径（`RoPE`、`RMSNorm`、`KV Cache`、`GQA / MLA`、`SwiGLU / MoE`、`Top-k / Top-p`）。
- **3D 悬停双语解析浮窗（`HoverBlockHud`）**：由于 WebGL 3D 场景中的 MSDF 位图字库仅含 ASCII 字符，我们在 3D 视口右下角新增实时悬停中文解析卡，鼠标划过任意 3D 张量方块即显示其中文名称、角色配色含义、白话解释与实时张量形状。

### 本地启动

```bash
yarn install
yarn dev
# 启动后访问 http://localhost:3002/llm
```

---

# Brendan Bycroft's Home Page & Projects

This repository contains my (Brendan's) homepage, as well as a number of non-trivial projects.

They are kept in a single repository for ease of deployment, as well as sharing a bunch of js utils
which are otherwise a pain to share around.

**License:** MIT (see [`LICENSE`](LICENSE)), except the personal homepage (`src/homepage/`, `public/me.jpeg`)
and third-party assets (fonts, RISC-V tests, etc.), which retain their original rights/licenses.

## Projects

The main projects are:
* LLM Visualization: 3D interactive model of a GPT-style LLM network running inference.
* [WIP] CPU Simulation: A 2D digital schematic editor with full a execution model, showcasing a simple
  RISC-V based CPU

### LLM Visualization

This project displays a 3D model of a working implementation of a GPT-style network. That
is, the network topology that's used in OpenAI's GPT-2, GPT-3, (and maybe GPT-4).

The first network displayed with working weights is a tiny such network, which sorts a small list
of the letters A, B, and C. This is the demo example model from Andrej Karpathy's
[minGPT](https://github.com/karpathy/minGPT) implementation.

The renderer also supports visualizing arbitrary sized networks, and works with the smaller gpt2
size, although the weights aren't downloaded (it's 100's of MBs).

### CPU Simulation (WIP; not exposed yet!)

This project runs 2D schematic digital circuits, with a fully fledged editor. The intent is to
add a number of walkthroughs, showing things such as:
  * how a simple RISC-V CPU is constructed
  * the constituent parts down to gate level: instruction decode, ALU, add, etc
  * higher level CPU ideas, like various levels of pipelining, caching, etc

## Running Locally

1. Install dependencies: `yarn`
1. Start the dev server: `yarn dev`
