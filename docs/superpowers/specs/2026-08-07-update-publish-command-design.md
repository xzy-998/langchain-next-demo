# Electron 业务更新包一键发布设计

## 目标

为 `apps/electron` 增加四条统一发布命令：

```powershell
npm run update:publish:win -- 1.2.0
npm run update:publish:mac -- 1.2.0
npm run update:publish:linux -- 1.2.0
npm run update:publish:all -- 1.2.0
```

命令负责确定版本、构建当前平台业务更新包、校验更新文件、同步 Gitee 仓库并推送。配置者不再手工复制更新文件或执行 Git 命令。

## 统一脚本

新增一个 Node.js 发布脚本，四条 npm 命令只传入不同的平台参数。版本、构建、校验、仓库同步和错误处理都由这个脚本实现，不为不同平台复制多套逻辑。

发布仓库固定为：

```text
https://gitee.com/kuxiao-smile/electron-updater.git
```

仓库地址不散落在多个脚本中。新增 `apps/electron/update-publish-config.js` 作为发布配置入口，保存 `gitUrl`、`rawUrl` 和 `branch`；业务运行时的 `apps/electron/vue-userList/electron/update-config.js` 使用同一个 `rawUrl`。更换仓库时只替换账号、仓库名和分支，并保证 Git 地址与原始文件地址属于同一个仓库。

新仓库必须包含 `win/`、`mac/`、`linux/` 三个目录。发布脚本会使用 `gitUrl` 克隆和推送，业务应用会使用 `rawUrl` 检查更新。文档必须提供从创建目录、修改两个地址到打开 `latest.yml` 原始地址验证的完整步骤。

平台目录固定为：

```text
win/
mac/
linux/
```

## 版本规则

业务版本来源是当前接入业务前端项目的 `package.json`，示例项目当前为 `apps/electron/vue-userList/package.json`。

- 命令带版本参数时使用指定版本，例如 `npm run update:publish:win -- 1.3.0`。
- 命令不带版本参数时读取当前版本，并将补丁版本加一，例如 `1.3.0` 自动变为 `1.3.1`。
- 只接受三段数字版本，且发布版本必须高于 `1.0.0`。
- 示例项目初始版本调整为 `1.0.0`，首次自动发布使用 `1.0.1`。
- Windows 可视化构建使用四段版本时，将 `1.3.1` 转成 `1.3.1.0`，第四段固定为 `0`。
- 只有构建、校验和 Gitee 推送全部成功后，才把新版本写回业务项目 `package.json`。
- 任一步失败都保留原项目版本，保证下次执行仍能得到正确版本。

## 构建和发布

Windows 命令在 Windows 构建业务安装包，并生成 `latest.yml`。macOS 命令在 macOS 构建 ZIP，并生成 `latest-mac.yml`。Linux 命令在 Linux 构建 AppImage，并生成 `latest-linux.yml`。

`update:publish:all` 只构建当前操作系统对应的业务包，同时检查另外两个平台是否已有同版本的完整发布文件；存在则一起发布，不存在则明确提示并跳过，不能在 Windows 上伪造 macOS 或 Linux 安装包。

发布前必须验证：

- 安装包和对应的 `latest*.yml` 都存在。
- 元数据中的版本等于本次发布版本。
- 元数据指向的文件名真实存在。
- 文件大小和 SHA512 与安装包一致。
- 发布版本高于 Gitee 当前平台版本，禁止覆盖相同或更高版本。

## Gitee 同步

脚本在本机缓存目录克隆或拉取 `master` 分支，清理目标平台目录中的旧更新文件，再复制本次安装包、元数据和可选的 blockmap 文件。随后依次执行 `git add`、`git commit` 和 `git push origin master`。

脚本沿用电脑现有 Git/Gitee 登录凭据，不把账号、密码或访问令牌写入项目。推送完成后请求对应的 Gitee 原始 `latest*.yml` 地址，确认能够读取到本次版本。

## 错误处理

以下情况直接停止并输出中文错误：

- 当前操作系统不能构建所选平台。
- 业务项目不存在或 `package.json` 版本无效。
- 构建命令失败。
- 更新文件缺失或校验不一致。
- Gitee 仓库存在相同或更高版本。
- Git 未安装、没有提交身份或没有 Gitee 推送权限。
- 推送后无法读取本次更新元数据。

发布失败时不修改业务版本，不删除已有构建产物，也不改动用户的其他 Git 仓库。

## 验证

使用临时测试文件覆盖版本解析、自动递增、平台目录映射、元数据校验和失败不回写版本等规则。验证完成后删除临时测试文件，不执行 `npm run build`。
