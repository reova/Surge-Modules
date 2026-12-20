# Surge-Modules (Loon Auto-Adapted Fork)

[![Sync & Build Loon Plugins](https://github.com/reova/Surge-Modules/actions/workflows/sync-loon.yml/badge.svg)](https://github.com/reova/Surge-Modules/actions/workflows/sync-loon.yml)

本仓库 Fork 自 [Hey-sayiwanna/Surge-Modules](https://github.com/Hey-sayiwanna/Surge-Modules)，专门改造为 **Loon** 适配版，并配置了 GitHub Actions 自动同步与自动编译流水线：

- **递归扫描上游全部目录与子文件夹**：无论上游将模块放在根目录还是按 App 分文件夹（含中文路径与自定义图标），均会自动发现并适配。
- **上游已有官方 `.plugin`**：保留上游调优逻辑，自动重写 `script-path`、`#!icon` 与 `#!homepage` 指向本仓库。
- **上游仅有 `.sgmodule`**：自动编译为 Loon 原生 `.plugin`，包括规则语法清洗、`[Header Rewrite]` / `[URL Rewrite]` 合并、非空 `[Map Local]` 转 `http-request` 本地秒回脚本，以及针对 Loon 对象型 `$argument` 与二进制 `Uint8Array` 的非侵入式脚本兼容层。
- **自动跟踪上游更新**：GitHub Actions 每 2 小时检测上游 `main` 分支（亦支持手动 `workflow_dispatch`），同步 `upstream` 镜像分支并自动重新编译、校验、提交至本仓库 `main`。

> 当前已同步上游提交：[`ed6e068`](https://github.com/Hey-sayiwanna/Surge-Modules/commit/ed6e0689992958f050765d202d1d7ceb66609821)（2026-12-20）

## 一、快速安装

- 一键导入页（开启 GitHub Pages 后可用）：https://reova.github.io/Surge-Modules/
- 首次启用前，请在 Loon 中安装并信任 **MitM 证书**，开启 **HTTPS 解密**。
- 首次启用腾讯视频 / 京东 / 拼多多等插件时，建议先卸载重装对应 App 以清除本地缓存广告。

### 插件总览（共 13 个）

| 插件名称 | 文件名 | 平台 | 适配方式 | 订阅链接 |
| --- | --- | --- | --- | --- |
| Hey高德地图！ | `AmapPure.plugin` | iOS,iPadOS | 上游官方插件适配 | `https://raw.githubusercontent.com/reova/Surge-Modules/main/AmapPure.plugin` |
| Hey苹果直连！ | `AppleDirect.plugin` | iOS,iPadOS | Surge 模块自动编译 | `https://raw.githubusercontent.com/reova/Surge-Modules/main/AppleDirect.plugin` |
| Hey News！ | `AppleNewsBilingual.plugin` | iOS,iPadOS,macOS | 上游官方插件适配 | `https://raw.githubusercontent.com/reova/Surge-Modules/main/AppleNewsBilingual.plugin` |
| Hey公考雷达！ | `GongkaoleidaPure.plugin` | iOS,iPadOS | 上游官方插件适配 | `https://raw.githubusercontent.com/reova/Surge-Modules/main/GongkaoleidaPure.plugin` |
| Hey京东！ | `JDPure.plugin` | iOS,iPadOS | 上游官方插件适配 | `https://raw.githubusercontent.com/reova/Surge-Modules/main/JDPure.plugin` |
| Hey拼多多！ | `PDDPure.plugin` | iOS,iPadOS | 上游官方插件适配 | `https://raw.githubusercontent.com/reova/Surge-Modules/main/PDDPure.plugin` |
| Hey淘宝闪购！ | `TaobaoFlashPure.plugin` | iOS,iPadOS | 上游官方插件适配 | `https://raw.githubusercontent.com/reova/Surge-Modules/main/TaobaoFlashPure.plugin` |
| Hey淘宝Global！ | `TaobaoGlobal.plugin` | iOS,iPadOS | 上游官方插件适配 | `https://raw.githubusercontent.com/reova/Surge-Modules/main/TaobaoGlobal.plugin` |
| Hey腾讯视频！ | `TencentVideoAdBlock.plugin` | iOS | 上游官方插件适配 | `https://raw.githubusercontent.com/reova/Surge-Modules/main/TencentVideoAdBlock.plugin` |
| Hey腾讯视频HD！ | `TencentVideoHD-iPad.plugin` | iPadOS | 上游官方插件适配 | `https://raw.githubusercontent.com/reova/Surge-Modules/main/TencentVideoHD-iPad.plugin` |
| Hey微博！ | `WeiboPure.plugin` | iOS,iPadOS | 上游官方插件适配 | `https://raw.githubusercontent.com/reova/Surge-Modules/main/WeiboPure.plugin` |
| Hey闲鱼！ | `XianyuPure.plugin` | iOS,iPadOS | 上游官方插件适配 | `https://raw.githubusercontent.com/reova/Surge-Modules/main/XianyuPure.plugin` |
| Hey小蚕霸王餐！ | `XiaocanPure.plugin` | iOS,iPadOS | 上游官方插件适配 | `https://raw.githubusercontent.com/reova/Surge-Modules/main/XiaocanPure.plugin` |

## 二、逐项订阅链接

### Hey高德地图！

- 文件：[`AmapPure.plugin`](./AmapPure.plugin)
- 适用平台：iOS,iPadOS
- 来源：上游官方 Loon 插件（已重定向脚本与图标链接至本仓库）
- 订阅链接：

```text
https://raw.githubusercontent.com/reova/Surge-Modules/main/AmapPure.plugin
```

### Hey苹果直连！

- 文件：[`AppleDirect.plugin`](./AppleDirect.plugin)
- 适用平台：iOS,iPadOS
- 来源：由上游 `.sgmodule` 自动编译为 Loon 插件
- 订阅链接：

```text
https://raw.githubusercontent.com/reova/Surge-Modules/main/AppleDirect.plugin
```

### Hey News！

- 文件：[`AppleNewsBilingual.plugin`](./AppleNewsBilingual.plugin)
- 适用平台：iOS,iPadOS,macOS
- 来源：上游官方 Loon 插件（已重定向脚本与图标链接至本仓库）
- 订阅链接：

```text
https://raw.githubusercontent.com/reova/Surge-Modules/main/AppleNewsBilingual.plugin
```

### Hey公考雷达！

- 文件：[`GongkaoleidaPure.plugin`](./GongkaoleidaPure.plugin)
- 适用平台：iOS,iPadOS
- 来源：上游官方 Loon 插件（已重定向脚本与图标链接至本仓库）
- 订阅链接：

```text
https://raw.githubusercontent.com/reova/Surge-Modules/main/GongkaoleidaPure.plugin
```

### Hey京东！

- 文件：[`JDPure.plugin`](./JDPure.plugin)
- 适用平台：iOS,iPadOS
- 来源：上游官方 Loon 插件（已重定向脚本与图标链接至本仓库）
- 订阅链接：

```text
https://raw.githubusercontent.com/reova/Surge-Modules/main/JDPure.plugin
```

### Hey拼多多！

- 文件：[`PDDPure.plugin`](./PDDPure.plugin)
- 适用平台：iOS,iPadOS
- 来源：上游官方 Loon 插件（已重定向脚本与图标链接至本仓库）
- 订阅链接：

```text
https://raw.githubusercontent.com/reova/Surge-Modules/main/PDDPure.plugin
```

### Hey淘宝闪购！

- 文件：[`TaobaoFlashPure.plugin`](./TaobaoFlashPure.plugin)
- 适用平台：iOS,iPadOS
- 来源：上游官方 Loon 插件（已重定向脚本与图标链接至本仓库）
- 订阅链接：

```text
https://raw.githubusercontent.com/reova/Surge-Modules/main/TaobaoFlashPure.plugin
```

### Hey淘宝Global！

- 文件：[`TaobaoGlobal.plugin`](./TaobaoGlobal.plugin)
- 适用平台：iOS,iPadOS
- 来源：上游官方 Loon 插件（已重定向脚本与图标链接至本仓库）
- 订阅链接：

```text
https://raw.githubusercontent.com/reova/Surge-Modules/main/TaobaoGlobal.plugin
```

### Hey腾讯视频！

- 文件：[`TencentVideoAdBlock.plugin`](./TencentVideoAdBlock.plugin)
- 适用平台：iOS
- 来源：上游官方 Loon 插件（已重定向脚本与图标链接至本仓库）
- 订阅链接：

```text
https://raw.githubusercontent.com/reova/Surge-Modules/main/TencentVideoAdBlock.plugin
```

### Hey腾讯视频HD！

- 文件：[`TencentVideoHD-iPad.plugin`](./TencentVideoHD-iPad.plugin)
- 适用平台：iPadOS
- 来源：上游官方 Loon 插件（已重定向脚本与图标链接至本仓库）
- 订阅链接：

```text
https://raw.githubusercontent.com/reova/Surge-Modules/main/TencentVideoHD-iPad.plugin
```

### Hey微博！

- 文件：[`WeiboPure.plugin`](./WeiboPure.plugin)
- 适用平台：iOS,iPadOS
- 来源：上游官方 Loon 插件（已重定向脚本与图标链接至本仓库）
- 订阅链接：

```text
https://raw.githubusercontent.com/reova/Surge-Modules/main/WeiboPure.plugin
```

### Hey闲鱼！

- 文件：[`XianyuPure.plugin`](./XianyuPure.plugin)
- 适用平台：iOS,iPadOS
- 来源：上游官方 Loon 插件（已重定向脚本与图标链接至本仓库）
- 订阅链接：

```text
https://raw.githubusercontent.com/reova/Surge-Modules/main/XianyuPure.plugin
```

### Hey小蚕霸王餐！

- 文件：[`XiaocanPure.plugin`](./XiaocanPure.plugin)
- 适用平台：iOS,iPadOS
- 来源：上游官方 Loon 插件（已重定向脚本与图标链接至本仓库）
- 订阅链接：

```text
https://raw.githubusercontent.com/reova/Surge-Modules/main/XiaocanPure.plugin
```

## 三、自动同步与编译机制

- 编译器与校验脚本：[`tools/build_loon.mjs`](./tools/build_loon.mjs)
- GitHub Actions 工作流：[`.github/workflows/sync-loon.yml`](./.github/workflows/sync-loon.yml)
- 每次自动构建都会执行：
  1. 拉取 `Hey-sayiwanna/Surge-Modules` 最新 `main` 并更新本仓库 `upstream` 镜像分支；
  2. 全量递归扫描并编译 / 适配所有 `.plugin`、`scripts/*.js` 与 `assets/*`；
  3. 校验所有 `.plugin` 无 Surge 残留语法、所有 `script-path` 与 `#!icon` 指向本仓库且文件存在；
  4. 对 `scripts/*.js` 执行 `node --check` 语法校验及 VM 运行时烟雾测试；
  5. 校验通过且有变更时自动提交并推送。

## 四、致谢与声明

- 所有去广告规则与核心脚本逻辑均源自上游仓库 [Hey-sayiwanna/Surge-Modules](https://github.com/Hey-sayiwanna/Surge-Modules) 及原作者，本仓库仅做 Loon 平台适配与自动化编译同步。
- 本仓库内容仅供个人学习、研究与交流使用，禁止用于商业用途，请在下载后 24 小时内删除。
