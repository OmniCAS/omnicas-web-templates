# OmniCAS Web Templates (`omnicas-web-templates`)

按 OmniCAS 实际建站的 **3 类意图场景** 拆分的独立、干净、零 npm 依赖、原生中英双语（`ZH / EN`）静态网站模板库：

| 模板目录 | 对应场景 | 顶栏导航（克制聚焦） | Lean 4 角色 | 对标已有站点 |
|---|---|---|---|---|
| `templates/math-formalization/` | **1. 数学问题及形式化** | `总览` · `概念与证明` · `Lean 4` · `论文与出处` | **一等核心**：`Challenge/Solution/comparator` + 自动行号抽取 + `sorry` 防线 + 有向证明依赖链 | `riemann-claude-audit`, `lusztig-a-function`, `odd-singular-vector` |
| `templates/algorithm-deep-dive/` | **2. 算法问题深入** | `知识地图` · `算法与选法` · `在线实验`（+ GitHub 直链） | **轻量可选**：不占顶栏，仅在已形式化的算法页底按需挂对应卡 | `integer-factorization-lab`, `cryptography-lab` |
| `templates/domain-catalog/` | **3. 领域知识整理汇总** | `目录检索` · `专题分类` · `评判口径` · `关联项目` | **状态维度 + 外部仓库直链**：四维状态严格分离，不强绑 Lean 工程 | `representation-theory-conjectures` |

## 快速使用

### 1. 一键创建全新独立仓库

```bash
node scripts/create-site.mjs \
  --template math-formalization \
  --dest ../my-theorem-site \
  --slug my-theorem-site \
  --repo OmniCAS/my-theorem-site \
  --title-zh "我的定理形式化站" \
  --title-en "My Theorem Formalization"
```

可选 `--template`：`math-formalization` | `algorithm-deep-dive` | `domain-catalog`。生成的目标目录完全独立，不含其他模板的无关代码。

### 2. 本地分别预览 3 个模板

```bash
npm run dev:math     # http://127.0.0.1:10373  (模板 1：数学问题及形式化)
npm run dev:algo     # http://127.0.0.1:10374  (模板 2：算法问题深入)
npm run dev:catalog  # http://127.0.0.1:10375  (模板 3：领域知识整理汇总)
```

### 3. 全量校验（3 个模板 + Lean 抽取 + 端到端生成测试）

```bash
npm run check:all
```

## 共享约定（`shared/`）

- 暖纸浅色 / 石板深色令牌、`390px` 移动端单行零溢出顶栏（`shared/tokens.css`）
- 原生中英双语切换与构建期双语对称检查（`shared/i18n.js`）
- 零外部依赖的 Lean 4 声明抽取器（`shared/export_formalization.py`，含 `sorry` 防误标校验）
- 源码统一直链公开 GitHub，不内置目录浏览式 `#/code`
- 制图原则见 `shared/docs/AUTHORING.md`：表格能说清的绝不强画连线图；每个图必须传递真实数学、逻辑推导或实测信息
