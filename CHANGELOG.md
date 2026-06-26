# Changelog

## 1.3.3
- 支持多行 Spring mapping 注解解析，覆盖 `path`、`params` 等属性跨行声明的常见格式
- 支持带常见 Java 修饰符的 Controller 类声明，例如 `public final class`
- 增加多行 mapping 与修饰符 Controller 的 parser 回归测试
- 更新中英文 README 的注解支持说明与路线图

## 1.3.2
- 支持在端点搜索中使用 HTTP 方法前缀，例如 `GET /api/users` 与 `POST /api/*`
- 解析并展示 Spring mapping 中的 `params` / `headers` 条件，便于区分同路径端点
- 抽离可测试的端点搜索与展示 helper，减少端点搜索 UI 逻辑重复
- 增加方法限定搜索、通配符方法搜索和 mapping 条件解析回归测试

## 1.3.1
- 支持 class-level 与 method-level `value` / `path` 数组展开，避免多路径 Spring mapping 被漏掉
- 支持 `@RequestMapping(method = { ... })` 中的多个 `RequestMethod` 展开
- 支持 class-level `@RequestMapping` 写在 `@RestController` / `@Controller` 前的常见注解顺序
- 增加对应 parser 回归测试，并更新中英文 README 的支持说明

## 1.3.0
- 新增 GitHub Actions CI，覆盖 Node 18 / 20 的编译与测试，并在 Node 20 验证 VSIX 打包
- 抽离 Spring mapping 解析逻辑并增加端点解析回归测试
- 增加通配符端点匹配测试，覆盖跨路径段、大小写不敏感和正则转义场景
- 新增贡献指南、安全策略、行为准则、issue templates 和 PR template
- 新增 GitHub Release workflow，用于 tag 发布时构建并上传 VSIX artifact
- 优化 README / README.zh-CN，补充 Open VSX 安装方式、路线图和维护说明
- 优化 `.vscodeignore` 与文件搜索默认排除规则，避免打包或索引生成产物
- 压缩扩展图标并清理误放在 `src/main/java` 下的示例文件，降低 VSIX 体积
- 更新发布指南，明确 GitHub Release、VSIX 验证和 Open VSX 发布检查清单

## 1.2.5
- 更新项目图标

## 1.2.4
- 修复通配符匹配逻辑，确保保存控制器后不会误判为排除路径导致端点丢失
- 监听当前激活的 `*Controller.java` 保存事件，立即重新解析并增量刷新端点缓存

## 1.2.3
- 新增 `CHANGELOG.md`，发布到 Open VSX 后可在 “Changes” 看到版本说明

## 1.2.2
- 综合搜索支持自动填充选中文字，便于快速搜索
- 完善文件监听与增量刷新逻辑，文档同步更新
- 发布到 Open VSX Registry

## 1.2.1
- 调整 LICENSE 文件命名与格式，符合 OSI MIT 模板，便于 Registry 检测
- `package.json` 增加 licenseKeywords，确保 Open VSX 合规
- 修订许可证相关文档后发布补丁版

## 1.2.0
- 新增“综合搜索”命令，统一搜索文件与 Spring 端点
- 新增文件搜索与缓存刷新命令，完善命令面板入口
- 启动后自动激活（onStartupFinished），提升首次使用体验
- 发布到 Open VSX Registry

## 1.1.0
- 新增通配符搜索能力，支持更多示例与泛化路径
- 搜索输入框支持中英文标题与占位提示
- 优化启动性能，后台智能扫描
- 增补中文 README 与示例 URL（通用化替换）

## 1.0.0
- 首次发布：按 URL 路径搜索并跳转 Spring Controller 端点，提供缓存清理命令与快捷键
