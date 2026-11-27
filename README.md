# Ingenious v3 工作流引擎

> 语言 / Language: 中文 | [English](README.en.md)

> 轻量、框架无关的 PHP 工作流引擎：读取可视化设计器导出的 JSON 流程定义，驱动审批流程流转。
>
> PHP 8.1+ · Composer 包 `madong/workflow` · 命名空间 `madong\workflow` · Apache-2.0

<!--
  界面预览素材待补充：把 10 秒主流程录屏保存为 docs/assets/preview.gif，
  然后取消下面一行的注释，即可在标题下方直接展示：
  <img src="docs/assets/preview.gif" alt="Ingenious v3 流程中心与设计器预览" width="100%">
-->

## ⚡ 30 秒上手

> **在线演示**：<https://v3.demo-flow.madong.tech/> —— Ingenious v3 流程中心，无需安装即可体验。

| 步骤 | 操作 |
|------|------|
| 安装 | `composer require madong/workflow:^3.0`（包已发布到 Packagist，无需配置 VCS） |
| 运行 | 克隆本仓库、把 `demo/config/.env.example` 复制为 `demo/config/.env` 后执行 `php -S 127.0.0.1:8100 -t . demo/public/index.php` |
| 结果 | 打开 <http://127.0.0.1:8100/> 发起一条请假流程；引擎自测 `composer install && vendor/bin/phpunit --no-coverage` → `OK (86 tests, 184 assertions)` |

> 已经在用 madong 极速后台开发框架？其 `workflow` 插件基于本引擎构建，见下方「基于 Ingenious v3 的闭源应用」。

## 为什么选择 Ingenious v3 工作流引擎

**把审批流装进现有 PHP 应用，而不是把应用搬到工作流平台上。**

| 对比维度 | Ingenious v3 工作流引擎 | Camunda 等 BPMN 平台 | 常见 PHP 工作流库 |
|----------|-----------------|----------------------|-------------------|
| 运行形态 | Composer 库，随宿主应用运行，无独立服务 | 需单独部署 Java 服务与数据库 | 多为 Composer 库 |
| 框架耦合 | 不绑定 Laravel / ThinkPHP / Webman，不依赖 ORM；通过 15 个 `I*Service` 接口对接持久化 | 绑定自身生态 | 常绑定某个框架或 ORM |
| 流程建模 | 开放的 visual-flow 设计器（钉钉 + 画布双模式）导出 JSON，8 种节点 | BPMN 2.0 | 手写配置或数据库建模 |
| 审批能力 | 条件分支、并行合流、会签、子流程、委托/抄送接口 | 需围绕平台二次开发 | 视库而定 |
| 扩展方式 | 自定义节点、拦截器、AOP、事件总线、模块、第三方设计器解析 | 平台插件 / BPMN 扩展 | 视库而定 |
| 运维成本 | 与业务应用同进程部署 | 独立服务、独立运维 | 与业务应用同进程部署 |

## 从 madong 极速后台开发框架与设计器过来

| 项目 | 与本仓库的关系 |
|------|----------------|
| madong 极速后台开发框架 | 主项目（Webman 后台）；闭源工作流插件基于本引擎构建（见下节） |
| visual-flow 设计器 | 开放源码（Vue 3 + Vite + LogicFlow），钉钉设计器 / 画布双模式，导出 `ingenious:*` JSON；本仓库 demo 采用组件直挂（无 iframe），另保留独立静态页供外部嵌入 |
| workflow-engine | 引擎核心 `madong/workflow`，任何 PHP 应用均可引用 |

**仓库地址**

| 项目 | github | gitee镜像 | gitcode镜像 |
|------|--------|-----------|-------------|
| madong 极速后台开发框架 | [github.com/madong-code/madong-admin](https://github.com/madong-code/madong-admin) | [gitee.com/motion-code/madong-admin](https://gitee.com/motion-code/madong-admin) | [gitcode.com/motion-code/madong-admin](https://gitcode.com/motion-code/madong-admin) |
| visual-flow 设计器 | [github.com/madong-code/visual-flow](https://github.com/madong-code/visual-flow) | [gitee.com/motion-code/visual-flow](https://gitee.com/motion-code/visual-flow) | [gitcode.com/motion-code/visual-flow](https://gitcode.com/motion-code/visual-flow) |
| workflow-engine | [github.com/madong-code/workflow-engine](https://github.com/madong-code/workflow-engine) | [gitee.com/motion-code/workflow-engine](https://gitee.com/motion-code/workflow-engine) | [gitcode.com/motion-code/workflow-engine](https://gitcode.com/motion-code/workflow-engine) |

> 日常安装走 Packagist 即可；网络受限时才需要配置 VCS 仓库，镜像地址可从上方表格选取。

## 基于 Ingenious v3 的闭源应用

本仓库提供开源引擎内核；以下应用基于同一内核构建，属于闭源产品，不包含在本仓库源码中：

| 应用 | 说明 |
|------|------|
| madong 极速后台开发框架 `workflow` 插件 | 为 madong 后台框架提供基于 Ingenious v3 的工作流能力 |
| Webman 官方市场 `wf` 工作流插件 | 开箱即用的工作流插件，并配套**工单示例插件**，便于快速落地审批 / 工单场景 |

> 在线演示 <https://v3.demo-flow.madong.tech/> 展示的就是 Ingenious v3 流程中心。

## 🎨 可视化设计器：开放、双模式

设计器源码开放，可独立引入或二次开发；仓库地址见上方「仓库地址」表。

- **钉钉设计器**：钉钉风格树形设计器，适合审批流等线性流程。
- **画布模式**：基于 LogicFlow 的拖拽式流程画布。
- 同一组件入口通过 `mode="canvas" | "dingtalk"` 切换，导出的 `ingenious:*` JSON 可直接交给本引擎解析。

本仓库 demo 通过 `wf-designer.js` 直接挂载 visual-flow 组件（无 iframe）；独立静态页（[demo/public/assets/ui/index.html](demo/public/assets/ui/index.html)）仍可供外部 iframe 嵌入，详见 [demo/README.md](demo/README.md)。

## ✨ 特性

- **设计器驱动 + 开放设计器**：钉钉设计器 / 画布模式双模式，解析 visual-flow 导出的 json 流程定义，无需手写建模
- **节点丰富**：开始 / 结束 / 任务 / 决策 / 并行分支 / 合并 / 自定义 / 子流程
- **会签支持**：并行 / 串行会签，多实例任务与完成条件（`#nrOfCompletedInstances==N`）
- **条件路由**：`#变量` / `${变量}` 决策表达式，自动分支路由
- **拦截器体系**：节点拦截器 + AOP 流程拦截器（Aspect）
- **事件驱动**：EventBus 发布/订阅，流程生命周期事件
- **模块化**：Module 插拔扩展（依赖拓扑排序）
- **服务可替换**：通过 `I*Service` 接口对接任意持久化实现
- **开箱即用**：内存服务 + 真实流程 json 集成测试（86 tests / 184 assertions）
- **可运行 Demo**：内置流程中心完整示例（PDO + 原生 SQL + 原生 PHP，零构建链依赖，FPM 直部）

## 🎯 Demo 示例：看得见的流程中心

**在线演示**：<https://v3.demo-flow.madong.tech/>（无需本地部署）。

`demo/` 目录提供一个开箱即跑的**流程中心完整示例**：PDO + 原生 SQL 存储层、原生 PHP REST API、组件直挂 visual-flow 设计器（画布/钉钉双模式，无 iframe），页面布局对标 jeeflow 演示（顶栏 + 左侧菜单 + 右侧详情抽屉）。覆盖工作台、发起申请、待办/已办/抄送、流程定义与设计、审批委托、流程监控等完整场景，内置 5 条种子流程（请假 / 差旅报销 / 会签 / 并行分支 / 自定义节点）。

**运行方式**（均为请求级执行，无常驻进程依赖）：

```shell
# 方式一：PHP 内置服务器（本地开发）
php -S 127.0.0.1:8100 -t . demo/public/index.php
# 浏览器打开 http://127.0.0.1:8100/

# 方式二：php-fpm + nginx（部署）
# 配置模板见 demo/config/nginx.conf.example：
# root 指向包根，/assets/* 静态直出，其余请求转发 demo/public/index.php 前端控制器
```

数据库连接通过 `demo/config/.env` 配置（模板 `.env.example`），首次访问自动建表并写入种子数据。冒烟测试与功能清单详见 [demo/README.md](demo/README.md)（`php demo/tests/smoke.php`，38 条断言）。

## 📦 安装

包已发布到 Packagist（当前 `v3.0.3`），在项目中直接通过 Composer 安装：

```bash
composer require madong/workflow:^3.0
```

若网络无法访问 Packagist，可在项目 `composer.json` 中临时配置 VCS 仓库（任选一个源）：

```json
{
    "repositories": [
        {
            "type": "vcs",
            "url": "https://github.com/madong-code/workflow-engine.git"
        }
    ]
}
```

> 镜像地址：`https://gitee.com/motion-code/workflow-engine.git`、`https://gitcode.com/motion-code/workflow-engine.git`。
>
> 本地开发可将源码放在 `packages/workflow`，用 `{"type": "path", "url": "./packages/workflow"}` 仓库替代（path 优先级高于 vcs）。

**环境要求**

| 项目 | 要求 |
|------|------|
| PHP | ^8.1（readonly、enum、命名参数） |
| Composer | 2.x |
| 依赖 | `php-di/php-di` ^7.0、`madong/helper` ^1.0、`monolog/monolog` ^2.0\|^3.0 |

## 🚀 快速开始

```php
use madong\workflow\Engine;
use madong\workflow\config\EngineConfig;
use madong\workflow\interface\services\{
    IProcessDefineService,
    IProcessInstanceService,
    IProcessTaskService,
};

// 1. 创建引擎
$engine = new Engine(new EngineConfig(
    services: [
        IProcessDefineService::class   => \App\Service\ProcessDefineService::class,
        IProcessInstanceService::class => \App\Service\ProcessInstanceService::class,
        IProcessTaskService::class     => \App\Service\ProcessTaskService::class,
    ],
    debug: true,
));

// 2. 发布流程定义
$defineService = $engine->getService(IProcessDefineService::class);
$defineService->createProcessDefine([
    'id'      => 'leave_001',
    'name'    => 'wf-leave',
    'content' => $jsonContent, // 流程定义 json 字符串
]);

// 3. 启动流程
$instance = $engine->startProcess('leave_001', 'user001', ['f_day' => 3]);

// 4. 完成任务
$taskService = $engine->getService(IProcessTaskService::class);
$tasks = $taskService->getDoingTaskList($instance->getId(), '');
$engine->completeTask($tasks[0]->getId(), 'user001', ['approved' => true]);
```

完整的最小可运行示例见 [docs/01-快速开始.md](docs/01-快速开始.md)。

## 🧩 框架接入（Laravel / ThinkPHP / Webman）

引擎不依赖任何 Web 框架，统一接入点只有 `EngineConfig.services`：把 `I*Service` 接口映射到宿主的实现类。同一段代码在三种框架里都适用：

```php
$engine = new \madong\workflow\Engine(new \madong\workflow\config\EngineConfig(
    services: [
        \madong\workflow\interface\services\IProcessDefineService::class => \App\Service\ProcessDefineService::class,
        // ...其余 I*Service 接口
    ],
));
```

| 框架 | 推荐落点 | 参考实现 |
|------|----------|----------|
| Webman | 在工作流插件的启动/配置中构造 Engine 单例，常驻进程复用 | 闭源的 Webman 官方市场 `wf` 工作流插件 + 工单示例插件（见上文） |
| Laravel | `AppServiceProvider::register()` 中绑定 Engine 单例，控制器注入使用 | [tests/fixture/memory/](tests/fixture/memory/) + [docs/13-实现指南.md](docs/13-实现指南.md) |
| ThinkPHP | 自定义服务 provider 中绑定 Engine 单例，业务服务注入使用 | 同上 |

服务实现只需实现接口、决定自己的持久化方式（任意 ORM / SQL / 缓存均可）；若想复用框架容器，可传入 `container: new \madong\workflow\container\ExternalContainerAdapter($frameworkContainer)`。当前可直接运行的一体化示例是本仓库的零框架 Demo；闭源插件见上文，框架专属的最小示例可按表中的落点自行封装。

## 🧠 核心概念

| 概念 | 说明 |
|------|------|
| 流程定义 (ProcessDefine) | 设计器导出的 json「图纸」 |
| 流程模型 (ProcessModel) | 解析后的可执行对象模型 |
| 流程实例 (ProcessInstance) | 一次具体的流程执行 |
| 节点 (NodeModel) | 流程步骤（任务/判断/分支等） |
| 边 (TransitionModel) | 节点间流转，可带条件表达式 |
| 任务 (ProcessTask) | 推进到任务节点产生的待办 |

## 📐 流程定义规范

流程定义统一 **snake_case** 字段命名，8 种节点类型（`ingenious:start/end/task/decision/fork/join/custom/wfSubProcess`）。

类名引用（`clazz`/`assignment_handler`/拦截器）使用**点号形式**（json 不允许 `\`），引擎自动转为命名空间：

```json
{
  "name": "wf-leave",
  "display_name": "请假流程",
  "instance_url": "leaveForm",
  "nodes": [
    {
      "id": "approve",
      "type": "ingenious:task",
      "text": { "value": "部门审批" },
      "properties": {
        "assignee": "${manager}",
        "task_type": "Major",
        "perform_type": "ANY"
      }
    }
  ],
  "edges": []
}
```

## 🧰 扩展点

| 扩展点 | 机制 |
|--------|------|
| 自定义节点 | `clazz` 外部类，结果写回 `var`（类不存在时安全降级） |
| 节点拦截器 | `pre_interceptors` / `post_interceptors` |
| AOP 切面 | 实现 `Aspect`，按 `JoinPoint` 织入 |
| 事件监听 | 实现 `ProcessEventListener`，订阅 `EventBus` |
| 模块 | 实现 `Module`（register/boot/shutdown，依赖排序） |
| 新节点类型 | `NodeParser` + `NodeModel` + `Handler` |
| 第三方设计器 | 实现 `DesignerParserInterface` |

## 🧪 测试

```bash
vendor/bin/phpunit --no-coverage
```

```
PHPUnit 10.5.x
OK (86 tests, 184 assertions)
```

- 单元测试：`tests/unit/`
- 集成测试：`tests/integration/engine/`（含 5 个真实流程 json + 模块集成）
- 内存服务：`tests/fixture/memory/`
- 自定义类：`tests/fixture/handler/`、`tests/fixture/modular/`
- 流程定义归档：`tests/process/`
- Demo 全链路冒烟：`php demo/tests/smoke.php`（38 条断言，需先启动 demo）

## 📚 文档

完整索引见 [docs/README.md](docs/README.md)。

| 文档 | 说明 |
|------|------|
| [docs/01-快速开始.md](docs/01-快速开始.md) | 最小可运行示例 |
| [docs/02-引擎API.md](docs/02-引擎API.md) | Engine 全部公开方法 |
| [docs/03-流程定义.md](docs/03-流程定义.md) | 流程定义 json 规范 |
| [docs/13-实现指南.md](docs/13-实现指南.md) | 服务实现与扩展 |
| [docs/14-框架基础.md](docs/14-框架基础.md) | 容器/AOP/事件/模块/表达式 |
| [demo/README.md](demo/README.md) | 流程中心 Demo、REST API 与设计器嵌入协议 |

> 宿主集成参考：madong 极速后台开发框架的 `workflow` 插件（闭源）基于本引擎实现了 15 个服务接口（MySQL 持久化 + 调度 + 消息推送）；接口清单与实现要点见 [docs/13-实现指南.md](docs/13-实现指南.md)。

## 🔄 版本与迁移（v1 / v2 → v3）

| 版本 | 包名 | 命名空间 | 状态 |
|------|------|----------|------|
| v3（当前） | `madong/workflow` | `madong\workflow\*` | 本仓库持续演进 |
| v1 / v2（历史） | `madong/ingenious` | `madong\ingenious\*` | 早期仓库 [ingenstream/ingenious](https://gitee.com/ingenstream/ingenious)，已停止演进 |

从 v1 / v2 升级：把代码中的 `madong\ingenious\*` 替换为 `madong\workflow\*`，Composer 依赖改为 `madong/workflow`；旧版仍可通过指向历史仓库的 VCS 地址继续安装。

## 📄 License

[Apache-2.0](https://www.apache.org/licenses/LICENSE-2.0)
