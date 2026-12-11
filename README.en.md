# Ingenious v3 Workflow Engine

> Language / 语言: [简体中文](README.md) | English

> A lightweight, framework-agnostic PHP workflow engine: it reads JSON process definitions exported by a visual designer and drives approval flows.
>
> PHP 8.1+ · Composer package `madong/workflow` · namespace `madong\workflow` · Apache-2.0

<img src="docs/assets/preview.gif" alt="Ingenious v3 process center and designer preview" width="100%">

> Preview: workspace / start request / my to-dos (department manager view) / process definitions / process design (canvas mode) / process monitoring. For the fully runnable process-center example, see [demo/README.md](demo/README.md).

## ⚡ Quick Start in 30 Seconds

> **Live demo**: <https://v3.demo-flow.madong.tech/> — the Ingenious v3 process center, no local setup required.

| Step | Action |
|------|--------|
| Install | `composer require madong/workflow:^3.0` (published on Packagist; no VCS setup needed) |
| Run | Clone this repo, copy `demo/config/.env.example` to `demo/config/.env`, then run `php -S 127.0.0.1:8100 -t . demo/public/index.php` |
| Result | Open <http://127.0.0.1:8100/> and start a leave request; engine self-test: `composer install && vendor/bin/phpunit --no-coverage`, all green |

> Already using the madong rapid admin framework? Its `workflow` plugin is built on this engine — see "Workflow Systems Built on Ingenious v3" below.

## Why Ingenious v3 Workflow Engine

**Add approval workflows to an existing PHP application — instead of moving the application onto a workflow platform.**

| Dimension | Ingenious v3 Workflow Engine | Camunda-style BPMN platforms | Common PHP workflow libraries |
|-----------|------------------------------|------------------------------|-------------------------------|
| Runtime | Composer library running inside the host app; no separate service | Requires a standalone Java service and database | Mostly Composer libraries |
| Framework coupling | No binding to Laravel / ThinkPHP / Webman, no ORM; 15 `I*Service` interfaces for persistence | Tied to their own ecosystem | Often tied to a specific framework or ORM |
| Modeling | Open visual-flow designer (DingTalk-style + canvas modes) exporting JSON with 8 node types | BPMN 2.0 | Hand-written config or database modeling |
| Approval features | Conditional routing, parallel join, countersign, subprocesses, delegation / CC interfaces | Usually requires platform-specific development | Varies by library |
| Extension | Custom nodes, interceptors, AOP, event bus, modules, third-party designer parsers | Platform plugins / BPMN extensions | Varies by library |
| Operations | Deployed together with the host application | Separate service and operations | Deployed together with the host application |

## Workflow Systems Built on Ingenious v3

This repository ships the open-source engine core. The systems below are built on the same core (closed-source products, not included in this repo), ready to use and available as live demos:

| System | Framework | Description | Live demo |
|--------|-----------|-------------|-----------|
| WF workflow plugin | Webman | Plugin on the official Webman marketplace, ready to use and bundled with a **ticket example plugin** for approval / ticket scenarios | <https://wf.demo.madong.tech/app/admin> |
| BA workflow | ThinkPHP (BuildAdmin) | A workflow system adapted to the BuildAdmin admin panel; the full module is available on the madong marketplace | <https://ba-flow.demo.madong.tech/index.html#/admin> |
| Workflow plugin | Webman (Madong) | The workflow plugin of the madong rapid admin framework, implementing all 15 service interfaces (MySQL persistence + scheduling + message push) | <https://v5.madong.tech/admin> |

## 🎨 Visual Designer: Open Source, Two Modes

The designer source is open for standalone integration and customization ([github.com/madong-code/visual-flow](https://github.com/madong-code/visual-flow) / [gitee.com/motion-code/visual-flow](https://gitee.com/motion-code/visual-flow)).

- **DingTalk-style designer**: a tree-style designer suited to linear approval flows.
- **Canvas mode**: a drag-and-drop flow canvas powered by LogicFlow.
- Both modes share one component entry point via `mode="canvas" | "dingtalk"`, and the exported `ingenious:*` JSON can be parsed directly by this engine.

This repo's demo mounts the visual-flow component directly via `wf-designer.js` (no iframe); a standalone page ([demo/public/assets/ui/index.html](demo/public/assets/ui/index.html)) is still available for external iframe embedding. See [demo/README.md](demo/README.md).

## ✨ Features

- **Designer-driven, open designer**: DingTalk-style designer and canvas mode; parses JSON process definitions exported by visual-flow — no hand-written modeling
- **Rich node set**: start / end / task / decision / fork / join / custom / subprocess
- **Countersign**: parallel and serial countersign, multi-instance tasks and completion conditions (`#nrOfCompletedInstances==N`)
- **Conditional routing**: `#variable` / `${variable}` decision expressions for automatic branching
- **Interceptors**: node interceptors plus AOP process interceptors (Aspect)
- **Event-driven**: EventBus pub/sub with process lifecycle events
- **Modular**: pluggable Module extensions with dependency topological sorting
- **Replaceable services**: plug in any persistence implementation through `I*Service` interfaces
- **Ready to run**: in-memory services plus integration tests with real process JSON — the whole suite runs with no external dependencies
- **Runnable demo**: a complete process-center example (PDO + raw SQL + plain PHP, zero build-tool chain, deployable on FPM)

## 🎯 Demo: A Process Center You Can See

**Live demo**: see "⚡ Quick Start in 30 Seconds" above — it shows the Ingenious v3 process center, no local deployment needed.

The `demo/` directory provides a ready-to-run **complete process-center example**: PDO + raw SQL storage, plain PHP REST API, and the visual-flow designer mounted directly into the page (canvas / DingTalk modes, no iframe). The layout follows the Ingenious v3 process center design (top bar + left menu + right detail drawer). It covers the workspace, starting requests, to-do / done / CC, process definitions and design, approval delegation, and process monitoring, with 5 seed processes (leave request / travel expense / countersign / parallel fork-join / custom node).

**How to run** (request-scoped execution, no long-running process required):

```shell
# Option 1: PHP built-in server (local development)
php -S 127.0.0.1:8100 -t . demo/public/index.php
# Open http://127.0.0.1:8100/ in your browser

# Option 2: php-fpm + nginx (deployment)
# See demo/config/nginx.conf.example:
# root points to the package root, /assets/* is served statically, all other requests
# go to the demo/public/index.php front controller
```

Database connection is configured via `demo/config/.env` (template: `.env.example`); the first request creates the schema and seeds data. See [demo/README.md](demo/README.md) for smoke tests and the full feature list (`php demo/tests/smoke.php`, 38 assertions).

## 📦 Installation

The package is published on Packagist. Install it directly with Composer:

```bash
composer require madong/workflow:^3.0
```

If Packagist is unreachable, you can temporarily configure a VCS repository in your project's `composer.json` (choose any one source):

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

> Mirrors: `https://gitee.com/motion-code/workflow-engine.git`, `https://gitcode.com/motion-code/workflow-engine.git`.
>
> For local development, place the source in `packages/workflow` and use a path repository `{"type": "path", "url": "./packages/workflow"}` instead (path takes precedence over vcs).

**Requirements**

| Item | Requirement |
|------|-------------|
| PHP | ^8.1 (readonly, enum, named arguments) |
| Composer | 2.x |
| Dependencies | `php-di/php-di` ^7.0, `madong/helper` ^1.0, `monolog/monolog` ^2.0\|^3.0 |

## 🚀 Quick Start

```php
use madong\workflow\Engine;
use madong\workflow\config\EngineConfig;
use madong\workflow\interface\services\{
    IProcessDefineService,
    IProcessInstanceService,
    IProcessTaskService,
};

// 1. Create the engine
$engine = new Engine(new EngineConfig(
    services: [
        IProcessDefineService::class   => \App\Service\ProcessDefineService::class,
        IProcessInstanceService::class => \App\Service\ProcessInstanceService::class,
        IProcessTaskService::class     => \App\Service\ProcessTaskService::class,
    ],
    debug: true,
));

// 2. Publish a process definition
$defineService = $engine->getService(IProcessDefineService::class);
$defineService->createProcessDefine([
    'id'      => 'leave_001',
    'name'    => 'wf-leave',
    'content' => $jsonContent, // process definition JSON string
]);

// 3. Start a process
$instance = $engine->startProcess('leave_001', 'user001', ['f_day' => 3]);

// 4. Complete a task
$taskService = $engine->getService(IProcessTaskService::class);
$tasks = $taskService->getDoingTaskList($instance->getId(), '');
$engine->completeTask($tasks[0]->getId(), 'user001', ['approved' => true]);
```

For a complete minimal runnable example, see [docs/01-快速开始.md](docs/01-快速开始.md) (Chinese).

## 🧩 Framework Integration (Laravel / ThinkPHP / Webman and any PHP environment)

The engine does not depend on any web framework. The single integration point is `EngineConfig.services`: map each `I*Service` interface to your host implementation. The same code works in any PHP framework:

```php
$engine = new \madong\workflow\Engine(new \madong\workflow\config\EngineConfig(
    services: [
        \madong\workflow\interface\services\IProcessDefineService::class => \App\Service\ProcessDefineService::class,
        // ...the remaining I*Service interfaces
    ],
));
```

| Framework | Recommended place | Reference |
|-----------|-------------------|-----------|
| Webman | Construct an Engine singleton in the workflow plugin's startup / config and reuse it in the resident process | The official marketplace `wf` plugin + ticket example plugin (see the workflow systems table above) |
| Laravel | Bind the Engine singleton in `AppServiceProvider::register()` and inject it into controllers | [tests/fixture/memory/](tests/fixture/memory/) + [docs/13-实现指南.md](docs/13-实现指南.md) |
| ThinkPHP | Bind the Engine singleton in a custom service provider and inject it into business services | BA workflow (see the workflow systems table above) |

**More frameworks / runtimes**

| Framework | Recommended place |
|-----------|-------------------|
| Hyperf | Bind an Engine singleton in the DI container (`ConfigProvider` or annotations); follow the Laravel row |
| Yii / Symfony | Bind an Engine singleton via the service container / component config; follow the Laravel row |
| Swoole / RoadRunner / Workerman | Construct an Engine singleton in the resident process and reuse it; follow the Webman row |
| CLI scripts / queue consumers / scheduled tasks | Construct an Engine instance in-process; no web framework required |

Service implementations only need to implement the interfaces and choose their own persistence layer (any ORM / SQL / cache will do). To reuse a framework container, pass `container: new \madong\workflow\container\ExternalContainerAdapter($frameworkContainer)`. The directly runnable integrated example in this repo is the framework-free demo; framework-specific minimal examples can be wrapped using the places listed in the table, or modeled after the commercial plugins referenced there.

## 🧠 Core Concepts

| Concept | Description |
|---------|-------------|
| Process Define | The JSON "blueprint" exported by the designer |
| Process Model | The parsed executable object model |
| Process Instance | One concrete execution of a process |
| Node (NodeModel) | A process step (task / decision / fork, etc.) |
| Transition (TransitionModel) | A transition between nodes, optionally with a condition expression |
| Process Task | A to-do item created when execution reaches a task node |

## 📐 Process Definition Format

Process definitions use **snake_case** field names and 8 node types (`ingenious:start/end/task/decision/fork/join/custom/wfSubProcess`).

Class references (`clazz`, `assignment_handler`, interceptors) use **dot notation** (JSON does not allow `\`); the engine converts them to namespaces automatically:

```json
{
  "name": "wf-leave",
  "display_name": "Leave Request",
  "instance_url": "leaveForm",
  "nodes": [
    {
      "id": "approve",
      "type": "ingenious:task",
      "text": { "value": "Department Approval" },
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

## 🧰 Extension Points

| Extension point | Mechanism |
|-----------------|-----------|
| Custom node | External class via `clazz`; result written back to `var` (safe fallback if the class is missing) |
| Node interceptor | `pre_interceptors` / `post_interceptors` |
| AOP aspect | Implement `Aspect`, woven at a `JoinPoint` |
| Event listener | Implement `ProcessEventListener`, subscribe to `EventBus` |
| Module | Implement `Module` (register / boot / shutdown, dependency ordering) |
| New node type | `NodeParser` + `NodeModel` + `Handler` |
| Third-party designer | Implement `DesignerParserInterface` |

## 🧪 Tests

```bash
vendor/bin/phpunit --no-coverage
```

```
PHPUnit 10.5.x
OK (86 tests, 184 assertions)
```

- Unit tests: `tests/unit/`
- Integration tests: `tests/integration/engine/` (5 real process JSON files + module integration)
- In-memory services: `tests/fixture/memory/`
- Custom classes: `tests/fixture/handler/`, `tests/fixture/modular/`
- Process definition archive: `tests/process/`
- Demo end-to-end smoke test: `php demo/tests/smoke.php` (38 assertions; start the demo first)

## 📚 Documentation

Full index: [docs/README.md](docs/README.md) (Chinese).

| Document | Description |
|----------|-------------|
| [docs/01-快速开始.md](docs/01-快速开始.md) | Minimal runnable example |
| [docs/02-引擎API.md](docs/02-引擎API.md) | All public `Engine` methods |
| [docs/03-流程定义.md](docs/03-流程定义.md) | Process definition JSON specification |
| [docs/13-实现指南.md](docs/13-实现指南.md) | Service implementation and extension |
| [docs/14-框架基础.md](docs/14-框架基础.md) | Container / AOP / events / modules / expressions |
| [demo/README.md](demo/README.md) | Process-center demo, REST API and designer embedding protocol |

> Host integration reference: the `workflow` plugin of the madong rapid admin framework implements all 15 service interfaces on top of this engine (MySQL persistence + scheduling + message push). See [docs/13-实现指南.md](docs/13-实现指南.md) for the interface list and implementation notes; live demo addresses are listed in "Workflow Systems Built on Ingenious v3".

> Note: the detailed documentation under `docs/` is currently available in Chinese only.

## 🔄 Versions and Migration (v1 / v2 → v3)

| Version | Package | Namespace | Status |
|---------|---------|-----------|--------|
| v3 (current) | `madong/workflow` | `madong\workflow\*` | Actively maintained in this repository |
| v1 / v2 (legacy) | `madong/ingenious` | `madong\ingenious\*` | Early repository [ingenstream/ingenious](https://gitee.com/ingenstream/ingenious), no longer maintained |

Upgrading from v1 / v2: replace `madong\ingenious\*` with `madong\workflow\*` in your code and change the Composer dependency to `madong/workflow`. Legacy versions can still be installed via a VCS repository pointing to the historical repository.

## 📄 License

[Apache-2.0](https://www.apache.org/licenses/LICENSE-2.0)
