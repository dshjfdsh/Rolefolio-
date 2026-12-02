# Rolefolio · 定向简历工作台

为中国求职者设计的本地优先简历工具。把教育、实习、项目、科研与校园经历放进同一份母库，再为不同公司挑选和改写素材，生成可打印的 A4 简历。每份投递版本独立保存，面试前可以找回当时的简历与追问。

![Rolefolio 企业定向工作台](docs/workspace.png)

## Windows 免安装版

从 [GitHub Releases](https://github.com/dshjfdsh/Rolefolio-/releases/latest) 下载 `Rolefolio-Windows-x64.zip`，全部解压后双击 `Rolefolio.exe`。工作台会在默认浏览器打开，无需另装 Node.js 或 Docker。启动后在系统托盘运行，可右键退出。「设置 → 版本与更新」中的「检查更新」会查询 GitHub 最新发布。更新时解压新包，从系统托盘退出旧版，再运行新版。

## 源码快速启动

准备 Node.js 24 和 npm，在项目根目录运行以下命令。

```sh
npm ci
npm run dev
```

打开 [本地工作台](http://127.0.0.1:3000)。首次打开可在经历库选择行业示例，或直接录入自己的经历。手动编辑、创建版本和导出 PDF 均可直接使用。添加经历后，点击首页的「制作简历」并填写岗位即可进入 A4 预览。

生产模式可用以下命令运行。开发及本机生产脚本默认监听回环地址。

```sh
npm run check
npm run build
npm start
```

## 从母库到面试

| 步骤 | 工作台中的操作 |
| --- | --- |
| 整理素材 | 在「我的经历库」维护个人资料、九类经历和标签。导入 PDF 或 Markdown 后先核对原文，再发送给模型拆分。扫描版 PDF 需先做 OCR。 |
| 明确方向 | 在「企业定向」粘贴公司名单、填写岗位和可选 JD。1–3 家侧重逐家分析，4–8 家提炼共性，超过 8 家可选 AI 分组，也可强制合并。 |
| 确认选材 | 修改企业简报，查看每条经历入选或暂略的理由，手动覆盖后保存一个或多个版本。后续修改母库不会改变这些快照。 |
| 微调单页 | 从经典单栏、技术双栏、极简单栏、项目优先、学术研究和现代商务中选择，调节字号、行距、页边距与主题色。三档润色共用事实约束和禁用词表。个人资料支持可选证件照，显示在所有模板的右上角。九类经历各有润色提示，单条改写先显示红删绿增对比，由你决定采纳。 |
| 投递和复盘 | 导出时选择浏览器的「另存为 PDF」、A4、100% 缩放，关闭浏览器页眉页脚。默认命名为「姓名-目标公司-岗位.pdf」。在看板记录进度和备注，面试前按简历原句生成 3–5 道追问。 |

编辑简历时，可直接勾选条目，或筛选栏目后批量选材。批量按钮只影响当前列表。在「版本看板」点击「复制」，可沿用原版的经历和排版，为另一家公司建立独立草稿。「删除」只移除所选版本及其投递记录。

给已有简历补充素材时，在编辑器打开「从经历库补充经历」，搜索并勾选条目。若要换回某条经历的最新原文，可展开「编辑正文 → 查看经历库原文」，核对后再替换。更新只作用于当前版本。

## 模型与联网搜索

在「设置 → 模型与联网搜索」选择 DeepSeek、硅基流动、通义千问、OpenAI 或 Ollama，也可手填兼容地址。填写 **Base URL**、**API Key** 与供应商实际可用的 **Model Name**，点击「测试连接」。Base URL 保留供应商要求的 /v1 等前缀。填写地址和密钥后可点击「拉取模型列表」，选择模型或手动填写。接口需要支持 OpenAI Chat Completions 的流式响应。Ollama 等无鉴权本地服务可将 Key 留空，模型名应与本机已安装的模型一致。

企业调研支持可选的 Tavily 搜索 Key。配置后会使用公司名与岗位检索，并在简报旁列出来源。留空、请求失败或缺少结果时，工作台使用模型知识、JD 和补充资料，在界面说明依据。请核实企业现状和模型推断，尤其是面试偏好。

## 数据与备份

- 个人资料、母库、版本、投递状态、面试题与命名模板保存在当前浏览器的 LocalStorage。不同域名、主机或端口拥有独立的工作区。
- 模型与搜索密钥保存在当前浏览器工作区的 LocalStorage。AI 操作会经工作台服务器把相应内容发给选定供应商。导入前可在原文框删去不希望发送的信息。
- 「备份工作区」导出 JSON，不含密钥。在「导入简历」选择备份文件后，可以检查数量并确认替换本地数据。换浏览器、换部署地址或清除站点数据前可先备份。

## Docker 部署

安装支持 Compose 的 Docker，在仓库根目录运行以下命令。镜像使用多阶段构建、Next.js standalone 产物和非 root 运行用户。

```sh
docker compose up --build -d
docker compose logs -f rolefolio
```

默认打开 [本地工作台](http://127.0.0.1:3000)。停止服务运行 `docker compose down`。工作区保存在浏览器中，容器无需挂载数据卷。

常见云模型可直接在面板配置。需要调整端口或连接自建模型时，将 [.env.example](.env.example) 复制为 `.env`，填写后重新执行 Compose 启动命令。

| 环境变量 | 使用方式 |
| --- | --- |
| `ROLEFOLIO_PORT` | Compose 映射到本机的端口，默认 3000。 |
| `ROLEFOLIO_MODEL_ORIGINS` | 额外允许的模型来源，逗号分隔，包含协议和端口。示例为 `https://model.example.org,http://host.docker.internal:11434`。面板里的 Base URL 则包含服务需要的路径，例如 `/v1`。 |
| `ROLEFOLIO_RESTRICT_MODEL_ORIGINS` | 值为 `1` 时仅允许内置云服务与显式配置的来源。Docker 镜像默认启用。共享部署应启用，并通过可信的访问控制与 HTTPS 提供工作台。 |
| `NEXT_STANDALONE` | 构建时为 `1` 则生成 standalone 服务端，Dockerfile 已设置。 |

**容器连接宿主机 Ollama。** 在 `.env` 中填写 `ROLEFOLIO_MODEL_ORIGINS=http://host.docker.internal:11434`，在面板中填写 `http://host.docker.internal:11434/v1`。宿主机上的 Ollama 需监听容器可达的接口。若两者均直接在本机运行，可使用预设的 `http://127.0.0.1:11434/v1`；开启来源限制时也要允许这个来源。

## 开发与贡献

项目使用 Next.js App Router、严格模式 TypeScript、Zustand persist、Tailwind CSS、OpenAI SDK 和 PDF.js。构建会把 PDF worker 与中文字体映射资源复制到本地静态目录，读取 PDF 无需公共 CDN。数据结构、模块划分与隐私边界见 [架构说明](ARCHITECTURE.md)，模型指令集中在 [prompts.ts](lib/ai/prompts.ts)。

提交变更前运行 `npm run check` 和 `npm run build`。GitHub Actions 配置会在推送及 Pull Request 时检查类型、构建应用并启动 Docker 镜像验证首页及 PDF worker。反馈问题时请提供复现步骤、运行方式和浏览器版本，示例简历可使用虚构或脱敏文本。

## Roadmap

- [x] 经历母库、按公司定向选材、可编辑的企业简报、版本看板与 A4 导出
- [x] 单条润色 Diff、面试追问、流式简历解析与 JSON 备份
- [x] 六种中文简历模板、可选证件照与按栏目润色
- [ ] 支持扫描版 PDF 的本地 OCR

## 许可证

项目以 [MIT 许可证](LICENSE) 发布。

发布新内容前递增 package.json 和 package-lock.json 的版本，提交后推送同版本 Git 标签，并在 GitHub Release 发布 Windows ZIP 和 SHA-256 校验文件。免安装版自 v1.0.5 起可在网页下载、校验并启动新版。
