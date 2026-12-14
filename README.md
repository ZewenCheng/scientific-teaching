# Teaching · 科研可视化教学

输入 **`/teaching`**，选择六种讲法中的一种。可以只记住这一个入口，也可以直接提问。

[打开交互示例](https://zewencheng.github.io/scientific-teaching/)　·　[下载技能包](https://github.com/ZewenCheng/scientific-teaching/releases/latest/download/teaching.zip)　·　[普通 Chat 单文件版](https://github.com/ZewenCheng/scientific-teaching/releases/latest/download/teaching-chat.md)　·　[可选网页补全](https://github.com/ZewenCheng/scientific-teaching/releases/latest/download/chatgpt-completion.zip)

## 从一个问题开始

第 51 朵鸢尾花的花瓣长 4.7 cm。你有另外三朵花的测量记录，哪一朵应该对预测宽度影响最大？

在[讲解页](https://zewencheng.github.io/scientific-teaching/)拖动带宽。观察第 1 条记录的权重，再揭晓真值。切到「跟样本」复算一次预测，切到「推公式」解释权重为什么加起来等于 1。六个视角共用同一组观测和参数。

[![第 51 朵花的核回归方法图。长度用于评分，宽度在最后加权读出。](skills/teaching/assets/kernel.svg)](https://zewencheng.github.io/scientific-teaching/)

*以 Distill 风格把操作放在解释旁，以 ICML 风格画清模块与信息流。图中每个数都来自同一组真实样本或明确给定的计算。*

## 一个入口，六种讲法

| 选项 | 输入 | 适合问 |
|---|---|---|
| 1 · 看全局 | `/teaching overview` | 模型怎么连接，训练和推理各走哪条路？ |
| 2 · 看局部 | `/teaching zoom` | 展开这个模块，里面算了什么？ |
| 3 · 跟样本 | `/teaching trace` | 第 51 行怎样变成一个预测？ |
| 4 · 看图解 | `/teaching draw` | 能把信息流画成 16∶9 论文插图吗？ |
| 5 · 推公式 | `/teaching derive` | 这个等号从哪里来？ |
| 6 · 看演进 | `/teaching evolve` | 前一种设计遇到了什么问题？ |

只发 `/teaching` 会得到菜单，接着回复编号或名称。`/teaching d` 会保留 `draw` 和 `derive` 两个候选。已经有讨论对象时可以省略主题。组合调用会沿用同一条记录。

```text
/teaching overview Transformer 的训练与推理
/teaching zoom + trace + derive 注意力中的 softmax
/teaching draw 高斯核回归 style=ICML ratio=16:9
/teaching evolve 从硬近邻到连续加权
```

自然语言也可以触发。比如“刚才那行数据过了这层，形状为什么变了？”会沿用上文的数据，先追踪再解释局部计算。简单问题直接回答。需要展示参数变化时主动提供交互，工具受限时给可复算的静态结果。

## 安装与补全

**支持 Agent Skills 的环境**　下载并解压 `teaching.zip`，把完整的 `teaching/` 放入技能目录。Codex 用户级目录是 `~/.agents/skills/teaching/`，也可以只将 [skills/teaching](skills/teaching) 放到特定仓库的 `.agents/skills/`。确认目录内有 `SKILL.md`。已有同名技能时先核对版本，避免重复加载。

**如何选中**　`/teaching` 是本技能的对话约定。宿主若保留了斜杠命令，先用技能选择器选中 Teaching，再输入模式。支持技能的 ChatGPT 可用 `@` 选择，Codex CLI 或 IDE 可用 `$teaching`。详见 [OpenAI 的技能文档](https://learn.chatgpt.com/docs/build-skills)。

**普通 Chat**　将 [teaching-chat.md](https://github.com/ZewenCheng/scientific-teaching/releases/latest/download/teaching-chat.md) 的内容作为第一条消息，或作为项目的教学说明。此文件包含六种讲法、视觉规范与样例。安装本地技能不会自动修改云端项目。

**输入时联想**　在[示例页](https://zewencheng.github.io/scientific-teaching/)点右上角 `/teaching` 可以立即筛选。想在 ChatGPT 网页输入框使用同样的联想，可选装 [Chromium 补全组件](extras/chatgpt-completion)。解压 `chatgpt-completion.zip` 后，按 [Chrome 官方本地加载步骤](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked) 选择包含 `manifest.json` 的目录，刷新聊天页。

输入 `/teaching` 后用 ↑ ↓ 选择，Tab 补全，Esc 收起，或单击候选。组件只在 `https://chatgpt.com/*` 上识别匹配的输入框，只补全前缀，不发送消息、不读历史、不保存或上传输入。它不安装教学协议，也不改变桌面客户端的菜单。网页编辑器改版可能影响匹配。无需补全时直接发送入口即可。

## 复核与打包

[技能入口](skills/teaching/SKILL.md) 按需读取规范。脚本只用于维护和发布，使用技能无需安装 Node 或 Python。交互样例可下载 [iris.html](https://github.com/ZewenCheng/scientific-teaching/releases/latest/download/iris.html) 后离线打开。

```sh
node --test tests/check.mjs
python tools/package.py
```

使用 Node.js 20+ 和 Python 3.10+，只依赖标准库。改动图形后可运行 `node tests/check.mjs --render` 刷新静态 SVG。打包结果在 `dist/`，可用 `SHA256SUMS.txt` 核验。

示例采用 R. A. Fisher 的 [UCI Iris](https://archive.ics.uci.edu/dataset/53/iris) 数据，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 署名使用。取 [iris.data](https://archive.ics.uci.edu/ml/machine-learning-databases/iris/iris.data) 第 1、54、102、51 条的花瓣长度和宽度，将原分类数据改作回归教学。计算方法见 [D2L 的固定核注意力汇聚](https://d2l.ai/chapter_attention/queries-keys-values.html)。本示例不以四条记录推断整套数据上的表现。
