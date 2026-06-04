# 发布指南

本文档记录 Spring Endpoint Navigator 的发布检查清单。发布动作应对应真实代码、文档或维护流程改动，不要发布空版本。

## 发布前检查

1. 确认 `package.json` 中的 `version` 是将要发布的版本。
2. 更新 `CHANGELOG.md`，记录用户可见改动和维护改动。
3. 安装依赖并运行验证：

```bash
npm install
npm test
npx --yes @vscode/vsce package --no-dependencies
```

4. 检查 VSIX 包内容，确认没有包含源码样例、构建产物、申请文档或本地临时文件：

```bash
npx --yes @vscode/vsce ls --tree
```

## GitHub Release

推荐先创建 GitHub Release，并上传 VSIX artifact，作为公开可验证的发布记录。

### 自动路径

当 release workflow 可用时：

```bash
git tag v1.3.0
git push origin v1.3.0
```

GitHub Actions 会运行测试、构建 VSIX，并把 artifact 上传到对应 GitHub Release。

### 手动路径

如果 release workflow 暂时不可用，可以手动打包并上传：

```bash
npm test
npx --yes @vscode/vsce package --no-dependencies
gh release create v1.3.0 ./*.vsix --generate-notes
```

## Open VSX 发布

Open VSX 发布涉及 registry token，应只使用本地已配置凭据或 GitHub Secrets。不要把 token 写入仓库。

```bash
npm run publish:open-vsx
```

发布后确认：

- Open VSX 页面显示新版本
- README、CHANGELOG、license 和 icon 正常显示
- 下载链接可用

## 版本管理

- 遵循语义化版本控制：`MAJOR.MINOR.PATCH`
- parser/search 行为增强通常使用 minor 或 patch，视兼容性决定
- 文档、CI、打包流程改进通常使用 patch
- 每次发布都需要同步 `package.json`、`CHANGELOG.md` 和 GitHub Release notes

## 故障排除

- 认证错误：确认 GitHub CLI / Open VSX token 权限和账号正确
- 版本冲突：确认 tag、GitHub Release 和 Open VSX 版本未重复
- 包内容异常：检查 `.vscodeignore`，再运行 `npx --yes @vscode/vsce ls --tree`
- CI 失败：优先修复 `npm test` 和 package validation，再发布

## 相关链接

- [Open VSX Registry](https://open-vsx.org)
- [VSCE 文档](https://github.com/microsoft/vscode-vsce)
- [VS Code 扩展 API](https://code.visualstudio.com/api)
