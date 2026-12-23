# 开发路线图

本文档是 Codex Aurora Skin 在 Windows、macOS、Linux 和共用模块上的统一开发清单。
后续工作应先登记、确认优先级和验收标准，再进入实现。

## 分类与编号

所有功能点必须归入以下一种类型：

- `BUG`：现有行为不符合设计、出现错误或导致功能不可用；
- `OPT`：功能可用，但需要改善体验、性能、稳定性或可维护性；
- `DEV`：新增产品能力、平台支持或开发基础设施。

平台使用 `ALL`、`WIN`、`MAC`、`LINUX` 标记。编号格式为
`类型-平台-序号`，例如 `BUG-MAC-001`、`OPT-ALL-001`。

## 维护规则

- 状态统一使用：`待确认`、`已确认`、`进行中`、`已完成`、`暂缓`。
- 优先级统一使用：`P0` 阻断、`P1` 高、`P2` 中、`P3` 低。
- 每个项目必须写明问题或目标、影响范围、目标版本和可验证的验收标准。
- `BUG` 项应附复现条件或日志证据；`OPT` 项应描述预期改善；
  `DEV` 项应说明范围边界以及对现有接口和数据的影响。
- 开始工作前将状态更新为 `进行中`；完成后记录提交或 PR、验证结果，再移入
  “已完成归档”。
- `ALL` 项必须完成 Windows、macOS 与 Linux 验证；历史版本在 Linux 首版进入
  支持范围前形成的验收记录仍按当时的平台范围解释。仅影响单个平台时，不要求
  为其他平台制造无关改动。
- 紧急安全修复可以先处置，但必须在同一提交或 PR 中补录。
- macOS 启动、恢复和验收命令不得再由 `launchctl submit` 包装；该机制会把
  一次性脚本注册为受管任务，脚本退出后可能再次执行并造成 Codex 重启循环。
- 分支职责、跨设备接续和单问题 PR 规则统一遵循
  [`DEVELOPMENT_WORKFLOW.md`](./DEVELOPMENT_WORKFLOW.md)。

## 版本里程碑

| 版本 | 状态 | 范围 |
| --- | --- | --- |
| `v1.0.0` | Draft Release | Windows 安装包、macOS 通用 DMG、双平台校验文件 |
| `v1.0.1` | 已发布 | 处理 Codex 结构兼容、主页布局和 macOS 休眠恢复问题 |
| `v1.0.2` | 已发布 | 修复 macOS 引擎降级、异常会话残留和诊断目标选择问题；同步三平台版本字段 |
| `v1.0.3` | 已发布 | 兼容 Codex 26.1002 外层底色与保留的隐藏路由，重新构建 macOS 安装包 |
| `v1.0.4` | 候选 | Windows 更新后 CDP 启动参数丢失、底部黑板修复、会话恢复提示与安装包 |
| `v1.0.5` | 候选 | 兼容 Codex 26.1117 的 Windows 新建对话页与顶栏 |
| Linux 首版 | 进行中 | ChatGPT DEB/RPM 发现、CDP 会话、用户安装与发行构件 |

## BUG：缺陷修复

| 编号 | 平台 | 优先级 | 状态 | 目标版本 | 摘要 |
| --- | --- | --- | --- | --- | --- |
| `BUG-ALL-001` | 共用 | P1 | 已完成 | `v1.0.1` 候选 | 旧主页结构规则将新建对话输入框推到视口外 |
| `BUG-WIN-001` | Windows | P1 | 已完成 | `v1.0.1` 候选 | 安装版实时验证脚本未加载主题路径 helper |
| `BUG-WIN-002` | Windows | P2 | 已完成 | `v1.0.1` 候选 | 升级安装时自动隐藏程序目录选择页 |
| `BUG-WIN-003` | Windows | P1 | 已完成 | `v1.0.4` 候选 | Codex 更新后丢失 CDP 参数导致主题启动超时 |
| `BUG-WIN-005` | Windows | P1 | 已完成 | `v1.0.5` | Codex 26.1117 新建对话主区壁纸缺失，顶栏校验失配 |
| `BUG-WIN-006` | Windows | P1 | 已完成 | `v1.0.5` 候选 | Codex 26.1215 的双入口清单阻止主题启动 |
| `BUG-WIN-007` | Windows | P1 | 已完成 | `v1.0.5` 候选 | Codex 26.1218 主区底板伪元素遮挡整窗壁纸 |
| `BUG-ALL-002` | 共用 | P1 | 已完成 | `v1.0.1` 候选 | Codex 26.810 更换 shell/header/composer 结构后主题失效且验证器误报成功 |
| `BUG-MAC-001` | macOS | P1 | 已完成 | `v1.0.1` 候选 | 休眠超过心跳超时后，管理器在唤醒时退出 |
| `BUG-MAC-002` | macOS | P1 | 已完成 | `v1.0.1` 候选 | CDP 重连期间过早报告“未通过显示校验” |
| `BUG-MAC-003` | macOS | P1 | 已完成 | `v1.0.2` 候选 | 旧构建覆盖已安装的新引擎，导致选择器和注入器回退 |
| `BUG-MAC-004` | macOS | P1 | 已完成 | `v1.0.2` 候选 | 一次性注入异常后遗留 CDP 会话和 `applying` 状态 |
| `BUG-MAC-005` | macOS | P2 | 已完成 | `v1.0.2` 候选 | selector doctor 优先选中辅助窗口并误报失败 |
| `BUG-MAC-006` | macOS | P1 | 已完成 | `v1.0.3` | Codex 26.1002 原生外层底色遮住图片，隐藏路由使页面判定和校验失效 |
| `BUG-MAC-007` | macOS | P1 | 已完成 | `v1.0.4` | 输入框外围拆分底板与渐变未透明化，出现整片黑色区域 |

### BUG-MAC-006：Codex 26.1002 主题异常变暗

- 证据：亮度 1.20、背景压暗 0.24、界面底色 0.31 均已正确载入，但全窗口
  `[data-app-shell-page-surface="true"]` 仍绘制透明度 0.80 的原生深灰底色。
  隐藏首页和主表面副本也被旧检测当成当前页面，导致已有对话被误判为首页。
- 修复：在全窗口图片模式透明化 page-surface；路由、语义标记、doctor 和 verifier
  选择可见原生节点，兼容 Composer Root 与 `data-theme` 标记。
- 验收：用户主题参数保持原值；实机外层底色透明、对话识别为 thread、verifier
  通过；隐藏路由回归、跨平台 Node、macOS/Swift 回归和 DMG 包内校验通过。

### BUG-ALL-001：新建对话页输入框被裁切

- 证据：Codex `26.721.41059` 的新建对话页仍能正确识别为
  `data-dream-route="home"`。旧版皮肤按直接子节点定位首页 Hero；新版 DOM 中
  该规则实际命中输入框外层，并叠加固定高度。在 `1512×883` 的窗口中，最终
  输入框顶部为 `1131px`、底部为 `1229px`，超出视口 `342px`。
- 影响：用户每次新建普通对话或项目对话后都可能需要手动把输入区域拖回可见
  位置。问题来自 Windows 与 macOS 共用的渲染注入器，当前已在 macOS 复现，
  Windows 需要同步验证。
- 解决方向：移除共享主页 CSS 中依赖直接子节点层级的 Hero 重排规则，保留 Codex
  原生纵向布局；实时验证同时检查主页输入框必须完整位于视口内。
- 验收标准：
  - 新建普通对话和项目内新建对话均识别为首页，输入框完整可见且无需拖动；
  - 已有普通对话仍识别为对话页，不影响消息列表和固定输入区；
  - 关键选择器缺失时页面保持可操作，不隐藏或裁切原生控件；
  - 增加两种新建对话页及普通对话页的 DOM 回归样例；
  - 同步共用运行时资源，并分别完成 Windows、macOS 回归验证。

### BUG-ALL-002：Codex 26.810 renderer 兼容

- 证据：Windows Codex `26.810.7004.0` 将主表面和 Header 改为公开 app-shell
  属性与 CSS Modules，并将输入框稳定表面移到 Composer Layout Root。旧契约只
  命中侧栏，运行时将任务页误判为设置页；verifier 又把任意 L0 当作结构通过。
  同版还将输入框后的整宽渐变改为 `from-surface via-surface`，旧透明化规则未
  命中，形成 146px 高的黑色底部遮罩。
- 修复：保留旧选择器并增加新版别名；以 `data-aurora-part` 提供有限语义回退；
  Composer 样式改施加到 Root，首页 Body/Footer 保持透明；未知页面进入
  `unknown`，不得再伪装成设置页或报告成功。底部渐变同时兼容旧 token 和新版
  `from-surface.via-surface`，且不清除较小的原生操作提示渐变。
- 验收：Windows 26.810 的已有任务和新建任务均达到 L1、`missingL1=[]`，背景、
  Composer 与 Footer 可见且无横向溢出，整宽底部渐变计算样式为透明；PowerShell
  7、Windows PowerShell 5.1 及双端 Node 回归均通过。设置页和未知页面由显式
  锚点回归测试覆盖。

### BUG-WIN-001：安装版实时验证缺少主题 helper

- 证据：Windows v1.0.1 安装器成功安装并启动主题会话后，
  `verify-aurora-skin.ps1` 稳定报错
  `Get-AuroraSkinThemePaths` 未识别。该函数定义在 `theme-windows.ps1`，
  验证入口只加载了 `common-windows.ps1`。
- 影响：主题注入器和已验证 CDP 会话能够启动，但安装版无法完成实时显示校验
  和验收截图，阻断 Windows v1.0.1 门禁。
- 解决方向：验证入口显式加载 `theme-windows.ps1`，并增加静态回归断言，
  防止打包后的独立入口再次遗漏依赖。
- 验收标准：
  - PowerShell 5.1 与 PowerShell 7 回归测试通过；
  - 安装器静态测试通过；
  - 安装版实时验证能够读取活动主题目录并返回成功；
  - 普通新建、项目内新建和已有任务页面可分别完成实时验证与截图。

### BUG-WIN-002：升级安装隐藏程序目录页

- 证据：Inno Setup 的 `DisableDirPage` 默认值为 `auto`；检测到相同 `AppId` 的
  已安装版本后，会自动跳过“选择目标位置”页。当前定义未显式覆盖该默认值。
- 修复：设置 `DisableDirPage=no`，让首次安装和升级始终显示目录页；显式保留
  `UsePreviousAppDir=yes`，升级时默认带出旧路径但允许用户修改。
- 边界：所选路径只存放启动器和程序文件。运行时状态、主题与用户数据继续位于
  `%LOCALAPPDATA%\CodexAuroraSkin`，本次不引入便携模式或数据迁移。
- 验收：安装器静态测试同时要求两个目录指令；PowerShell 7 与 Windows
  PowerShell 5.1 均通过安装器门禁并重新构建 v1.0.1 安装包。

### BUG-WIN-003：Codex 更新后主题启动超时

- 证据：Codex 从 `26.924.2738.0` 更新至 `26.1002.7124.0` 后，包激活未保留
  CDP 参数；旧启动分支只处理参数被改写为协议地址，参数丢失会等待 45 秒后
  超时。旧注入器随原 Browser ID 关闭而退出，Codex 本身仍能使用。
- 修复：参数确认丢失或被改写、且没有有效 CDP 端口时，仅尝试一次经过身份
  校验的直接启动；保留启动前进程与有效端口。管理器心跳更新旧会话提示；
  不兼容时展示 Codex 版本和原因，沿用原有默认外观恢复流程。
- 验收：参数丢失回归、有效端口不重启、启动前 PID 保留、二次参数丢失与
  拒绝访问时失败退出、旧 Browser ID 不接受新会话、失败后管理器仍可使用。
  已在 Codex `26.1002.7124.0` 升级安装 v1.0.4 并成功启用主题；安装目录与运行引擎
  的全部 payload 文件哈希一致，用户主题、图片与覆盖值保持完整。
- 自动化验证：PowerShell 7 与 Windows PowerShell 5.1 运行时及安装器门禁通过；
  管理器 API、会话心跳及中文错误传递回归通过；共享资源一致性检查通过。
- 补充显示修复：新版底部占位渐变和 footer 底板被拆成独立元素，更新 selector
  合同后，实机两层背景均为透明，输入框自身底色、尺寸和位置保持不变；
  重启后的安装版专项检查通过。
- 主线同步：实施期间主线发布 v1.0.3，已保留其页面底色与隐藏路由修复，
  本次候选改为 v1.0.4；安装版通用显示验证器返回成功，原首页误判消除。

### BUG-MAC-001：休眠后管理器退出

- 证据：管理器连续 120 秒未收到认证心跳时退出；Mac 休眠也会造成相同的时间
  间隔，唤醒后旧页面请求显示 `Failed to fetch`。
- 影响：用户必须关闭旧页面并重新启动 Codex Aurora Skin。
- 解决方向：区分系统休眠造成的事件循环长间隔和真正的客户端离线，同时保留
  无客户端时自动退出的安全边界。
- 验收标准：
  - Mac 休眠超过 3 分钟再唤醒，原管理器页面可以继续读取和应用主题；
  - 正常关闭所有管理器页面后，服务仍在约 120 秒内退出；
  - 管理器鉴权、Host/Origin 校验和随机令牌机制保持不变。

### BUG-MAC-002：唤醒后 CDP 校验误报

- 证据：唤醒后日志先出现 `CDP session is closed` 和多次
  `Initial theme verification failed`，随后注入器自动重连并验证成功；界面已经
  显示主题，但管理器仍提示“应用失败，未通过显示校验”。
- 影响：真实结果与界面提示不一致，用户可能重复应用或误以为主题损坏。
- 解决方向：为休眠后的 CDP 重连增加有界宽限和最终状态复查，只在确认无法恢复
  时报告失败。
- 验收标准：
  - 主题会话中休眠超过 3 分钟，唤醒后注入器能够自动恢复；
  - 在限定宽限期内恢复成功时，管理器返回成功而不是失败；
  - 真正的注入失败仍会停止注入器、清理状态并保留错误日志；
  - 恢复后实时验证通过，Codex 官方签名保持有效。

### BUG-MAC-003：旧构建覆盖新引擎

- 证据：应用程序目录仍是 1.0.1 旧构建，而用户引擎曾更新到新版；每次启动旧 App
  都会无条件替换 `~/.codex/codex-aurora-skin`，把新版注入器和选择器降回旧文件。
- 修复：引擎加入独立递增构建号；1.0.2 起仅在安装不完整或捆绑版本更高时替换，
  并在构建阶段校验 App 与引擎构建号一致。
- 验收：安装 1.0.2 后再次启动同一 App，引擎目录时间和注入器哈希保持不变；
  已安装完整的新版本不得被同版本或更旧的捆绑引擎覆盖。

### BUG-MAC-004：一次性注入异常后会话残留

- 证据：主题载入或进入逐目标处理前失败时，已连接的 CDP 会话没有统一释放，
  可留下孤儿 `--once` 进程并让界面停在“正在应用皮肤”。
- 修复：一次性流程增加覆盖全部异常出口的统一清理边界。
- 验收：模拟准备阶段异常时，每个已连接会话均关闭；实机重新应用后仅保留一个
  管理器和一个长期 watcher，状态进入 `active`。

### BUG-MAC-005：诊断工具选错辅助窗口

- 证据：多个 `app://` 页面并存时，doctor 按接口返回顺序选择首项，可能命中
  detached/avatar 辅助窗口并报告主结构缺失。
- 修复：优先选择精确的 `app://-/index.html` 主页面，再考虑带查询参数的主页面。
- 验收：混合目标单元测试稳定选择主页面；实机 doctor 的 L1 结构完整且
  `missingL1=[]`。

## OPT：优化

| 编号 | 平台 | 优先级 | 状态 | 目标版本 | 摘要 |
| --- | --- | --- | --- | --- | --- |
| `OPT-ALL-001` | 共用 | P2 | 已完成 | `v1.0.1` 候选 | 将网络断开错误改为可操作的本地化提示 |

### OPT-ALL-001：管理器断线提示

- 现状：浏览器无法连接本地管理器时直接显示 `Failed to fetch`。
- 目标：识别连接失败，并提示“管理器连接已断开，请重新打开 Codex Aurora Skin。”；
  服务端返回的具体业务错误仍按原内容显示。
- 验收标准：
  - Windows 与 macOS 共享管理器均显示简体中文可操作提示；
  - HTTP 业务错误不被错误归类为连接中断；
  - 前端自动化测试覆盖两种错误路径。

## DEV：开发

| 编号 | 平台 | 优先级 | 状态 | 目标版本 | 摘要 |
| --- | --- | --- | --- | --- | --- |
| `DEV-LINUX-001` | Linux | P1 | 进行中 | Linux 首版 | 支持官方 ChatGPT Linux 桌面端换肤、恢复和安装构件 |
| `DEV-ALL-001` | 共用 | P2 | 进行中 | 下一版本候选 | Aurora 主题管理器与三平台渲染器支持八类视觉效果 |

### DEV-ALL-001：八类视觉效果

- 范围：浮层毛玻璃、会话光环、吐字光标、淡入与吐字拖尾、输入框光标与拖尾、
  打字粒子、彩虹回复字、壁纸与面板磨砂。按主题保存并提供独立重置。
- 验收：现有图片及浅暗参数可正常读取和独立重置；活动主题热更新可回滚；
  普通与隐藏会话隔离；中文输入法、长回复、减少动态效果、恢复官方外观通过。
- 平台门禁：Windows、macOS、Linux 分别记录真实会话与构件验收结果。
- 当前验证：共享 Node 回归 32 项通过；Chromium 测试覆盖全部八类效果、模拟中文输入、
  减少动态效果、隐藏会话和清理。Windows 通过脚本回归、安装器检查和本地构建，
  实机确认会话光环、回复渐变、输入粒子和光标拖尾，以及真实回复生成时的
  AI 光标、淡入、拖尾和粒子。Windows 增强版另以示例窗口验证光环和光标的粗细、
  粒子尺寸、拖尾长度上限及减少动态效果。Linux 在 WSL 通过
  脚本回归、TAR 与 DEB 构建及资源校验。完整客户端实测、macOS DMG 与 Fedora RPM
  等平台门禁待补齐。

### DEV-LINUX-001：Linux 平台支持

- 范围：Ubuntu/Debian 的 `chatgpt` DEB、Fedora 的 `chatgpt` RPM，以及 x64、
  ARM64 架构。
- 安全边界：不修改官方应用文件；校验包归属、摘要、架构、随包 Node.js、进程
  可执行路径和回环 CDP 所有权；不安装自启动服务。
- 构件：用户级安装脚本、TAR、DEB 与 RPM 构建配置。
- 验收：共享回归、Linux 静态契约、真实注入/热更新/恢复、DEB 内容检查通过；
  Fedora、ARM64 和官方支持发行版的最终验收在对应环境完成。
- 当前开发机证据：Ubuntu 22.04 x64（非 OpenAI 正式支持版本）、ChatGPT
  `26.814.41407` DEB、随包 Node.js `v24.19.0` 已完成真实注入与 DOM 显示校验；
  恢复后状态文件、注入器和回环 CDP 监听均消失，ChatGPT 以无调试参数方式启动。
- 待完成发布矩阵：Ubuntu 24.04/26.04、Debian 13、Fedora 43/44、ARM64，
  以及 Fedora 环境中的 RPM 二进制构建和安装验收。

## 已完成归档

### BUG-WIN-007：Codex 26.1218 主区底板遮挡整窗壁纸

- 证据：Windows Codex `26.1218.5643.0` 的主区底板 `::before` 绘制不透明底色，
  覆盖整个主区，主题校验仍可通过。
- 修复：仅在整窗壁纸模式透明化主区底板的 `::before`，同步平台资源。
- 验收：Windows 和 macOS 的渲染回归通过。Windows 实机热应用后，原会话的主区
  底板变为透明，当前主题通过实时验证。
- 修复分支：`codex/fix/BUG-WIN-007-wallpaper-backing`。

### BUG-WIN-006：Codex 26.1215 的双入口清单阻止主题启动

- 证据：Microsoft Store `26.1215.5372.0` 清单中的 `App` 和 `Skydive` 都指向
  `app/ChatGPT.exe`，按可执行文件筛选会命中两个入口并拒绝该包。
- 修复：选择唯一的 `App` 入口，保留 Store 包和路径校验，拒绝重复主入口。
- 验收：Windows PowerShell 5.1 和 PowerShell 7 的回归与安装器静态检查通过，
  本机注册的 `26.1215.5372.0` 解析为开始菜单的 `App`，Setup.exe 构建通过。
- 修复分支：`codex/fix/BUG-WIN-006-codex-store-entry`。

### BUG-WIN-005：Codex 26.1117 新建对话壁纸与启动校验

- 原因：Codex 更换了顶栏标记，项目切换可直接替换页面或翻转工作区里的活动页标记。
  原版只监听浏览器导航，切换后可能继续使用上一页的壁纸布局直到巡检。首页图标
  和建议卡片按布局变化，不能作为启动校验的必需项。
- 修复：更新首页和顶栏选择器，监听工作区的直接页面切换，允许首页建议区为空。
  将整窗壁纸上方的原生底板 `data-app-shell-surface-backing` 透明化。旧校验只确认
  主表面透明，未发现这个不参与鼠标命中的独立底板。
  会话底部的渐变和底板由 26.1117 的滚动区直接子节点的两个伪元素绘制，单独透明化。
- 验收：Windows 10、Codex Store `26.1117.4957.0` 上，普通新建、项目新建和已有会话
  均达到 L1，输入框完整可见，全窗壁纸透过主表面。
- 覆盖安装后，程序目录和引擎目录各 32 个载荷文件的 SHA-256 与构建一致，
  39 个主题与配置文件保持原样。Windows PowerShell 5.1、PowerShell 7 和 31 项
  Node 回归通过。
- 像素复验：同一会话内，主区中央和输入区后方分别由近纯色恢复为壁纸。

### v1.0.4 macOS 底部遮罩验收

- 复用 PR [#10](https://github.com/Entropy-R/Codex-Aurora-Skin/pull/10) 的共享修复，
  不另写同类选择器。原生遮罩拆为 `32px` 渐变与 `114px` 底板，旧版选择器均未命中。
- 在 macOS 26.5.2、Codex `26.1002.52244` 安装 `1.0.4` 后，两层计算样式均为
  透明且无背景图片；输入框仍为 `736×98px`、底色透明度 `0.31`，
  亮度 `1.20` 和背景压暗 `0.24` 不变。已安装资源与构建源哈希一致。
- doctor 与独立 verifier 达到 `thread` / `L1`；共享与双端 Node 回归 14 项、
  管理器/网页/Linux 静态回归 20 项、macOS shell 与 Swift/XCTest 4 项通过。
- 通用 DMG 的版本、资源、双架构与签名验证通过；SHA-256：
  `f2a4975baa87b8bfcadcac9e9eba95d608c2b6b7d90a2a64634aa01e06874048`。
- 旧版应用移入废纸篓，可恢复；未删除用户主题或配置。

### v1.0.3 macOS 页面外观兼容

- `BUG-MAC-006` 修复分支：`codex/fix/codex-26-1002-surfaces-v1.0.3`。
- 在 macOS 与 Codex `26.1002.52244` 实机安装 `1.0.3` / engine build `10003`；
  主题亮度 `1.20`、背景压暗 `0.24`、界面底色 `0.31` 保持原值。
  全窗口原生 page-surface 从 80% 深灰变为透明，仅有一份皮肤样式；
  当前可见对话识别为 `thread` / `L1`，doctor 与独立 verifier 均通过。
- 共用隐藏路由回归 3 项、双端 Node 回归 11 项、管理器/网页/Linux 静态回归
  19 项、macOS shell 回归与 Swift/XCTest 4 项通过；新回归已加入 CI。
  本轮不包含 Windows/Linux 的桌面实机验收。
- DMG 包内版本、引擎构建号、资源、双架构 `arm64 + x86_64` 与 ad-hoc
  签名校验通过；SHA-256：
  `17ae30c282f09669ab6d98462f6d449633fb6bcd91c98b230c75913e1fe2a769`。
- 旧应用移入废纸篓，可恢复；用户主题与配置保留。重复启动新应用不会替换
  已完整安装的同版本引擎。

### v1.0.1 macOS 稳定性

- 实现提交：`4a8c0cc`；评审入口：Draft PR
  [#2](https://github.com/Entropy-R/Codex-Aurora-Skin/pull/2)。
- `BUG-MAC-001`：新增可测试的心跳租约。管理器进程暂停 17 秒再恢复后，原 PID、
  令牌和 `/api/ping` 均保持有效；正常无心跳超时的单元测试通过。
- `BUG-MAC-002`：自动 CDP 恢复增加 45 秒宽限和单次最终提示，显式应用操作仍
  保持严格校验。Codex 更新到 `26.721.81911` 后，v1.0.1 注入器重新连接并通过
  实时验证。
- macOS Node/管理器测试 21 项和 Swift/XCTest 3 项通过。通用 DMG 内含
  `arm64 + x86_64`，App 与引擎版本均为 `1.0.1`，ad-hoc 深度签名有效。
  最终 DMG SHA-256 为
  `ddfc2bf4c70686c07567304aa78e38852348173ac51f7d1138961547f92b4164`。
- 普通新建任务和项目内新建任务均通过实时校验；输入框坐标为
  `y=835–933`，完整位于 `949px` 视口内。
- 恢复后确认 `state.json`、注入器和 9341 CDP 均不存在，官方 Codex 以普通模式
  运行。验收过程曾因错误地用 `launchctl submit` 包装恢复脚本造成重启循环；
  该包装不属于产品代码，并已加入上方执行禁令。

### v1.0.1 Windows 验收

- 环境：Windows 10 Pro 22H2（build `19045.6466`），Codex
  `26.721.11231.0`（Microsoft Store 签名），Windows PowerShell
  `5.1.19041.6456`，PowerShell `7.6.4`，Node.js `24.15.0`。
- 自动化门禁全部通过：
  - `node tools/check-project-consistency.mjs`；
  - `node tools/sync-runtime-assets.mjs --check`；
  - `node --test manager/*.test.mjs`（14/14）；
  - `node --test manager/web/*.test.mjs`（3/3）；
  - `powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File
    .\windows\tests\run-tests.ps1`；
  - `pwsh.exe -NoProfile -ExecutionPolicy RemoteSigned -File
    .\windows\tests\run-tests.ps1`；
  - Windows PowerShell 5.1 与 PowerShell 7 分别运行
    `.\windows\tests\installer-static.tests.ps1`。
- 安装包：
  `release/CodexAuroraSkin-Setup-v1.0.1.exe`，大小 `25,300,317` 字节，
  文件版本 `1.0.1.0`，产品版本 `1.0.1`，SHA-256
  `72FC34BC0397CFC5E04EA6BF98402F25003420B7523EA6EBC0C41EA265C357B3`；
  `.sha256` 边车文件一致，安装内容完整且不含测试文件。
- 安装升级前后用户配置哈希和 7 个用户主题均保持不变；安装后应用程序、引擎
  版本均为 `1.0.1`，捆绑 Node.js 为 `22.23.1`。
- `BUG-WIN-001` 修复后，安装版实时验证脚本成功读取活动主题并返回
  `pass=true`。普通新建任务输入框为 `y=1113–1211`、宽 `1148px`；项目内
  新建任务和已有任务输入框均为 `y=1113–1211`、宽 `736px`，完整位于
  `2000×1227` 视口内，页面无横向或纵向溢出。背景、侧栏、输入区和页面宽度
  目视正常，隐私安全裁剪证据：
  - [`normal-new-task-composer.png`](./qa/windows-v1.0.1/normal-new-task-composer.png)；
  - [`project-new-task-composer.png`](./qa/windows-v1.0.1/project-new-task-composer.png)；
  - [`existing-task-composer.png`](./qa/windows-v1.0.1/existing-task-composer.png)。
- 管理器刷新后报告主题会话活动，真实主题应用返回
  `ok=true, applied=true, pending=false`。停止管理器后，已打开页面准确显示
  “管理器连接已断开，请重新打开 Codex Aurora Skin。”，证据：
  [`manager-disconnected-message.png`](./qa/windows-v1.0.1/manager-disconnected-message.png)。
  不存在接口保留 404“接口不存在”，不存在主题保留 400 原始业务错误，均未
  误报为连接断开。
- 使用安装版 `restore-aurora-skin.ps1 -ForceRestart` 恢复后，
  `state.json` 不存在、注入器数量为 0、9336 端口未监听、Codex 进程不含
  `remote-debugging-port=9336`，官方 Store 版本正常启动。恢复未启用
  `RestoreBaseTheme` 或 `RecoverConfigBackup`，未进入配置写入分支；当前配置
  与安装前备份均不存在 API Key/Base URL 字段。WindowsApps、`app.asar` 和
  Codex 官方文件未被修改。

`BUG-ALL-001`、`OPT-ALL-001` 已完成 Windows 与 macOS 双平台验收；
`BUG-WIN-001` 已完成修复和 Windows 回归。v1.0.1 仍为候选版本，本次不创建
标签、不发布 Release。
