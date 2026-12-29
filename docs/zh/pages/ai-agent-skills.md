# AI 智能体技能

开发本仓库前请先阅读 [AGENTS.md](https://github.com/cenfun/monocart-reporter/blob/main/AGENTS.md)，了解源码布局、命令和验证规范。该开发指南不随 npm 包发布。

在业务项目接入 Reporter 2.x 时，请使用 [Monocart Reporter 技能](https://github.com/cenfun/monocart-reporter/blob/main/skills/monocart-reporter/SKILL.md)。它按需加载配置、定制、覆盖率、合并、通知、附件和全局状态等参考资料。

将整个 `skills/monocart-reporter/`（含 `references/`）复制到智能体的技能目录，或让智能体直接读取 `SKILL.md`。安装 npm 包不会自动注册技能或修改设置。技能使用英文编写，可用中文提问。

在业务项目根目录定位已安装的技能：

```sh
node -p "require.resolve('monocart-reporter/skills/monocart-reporter/SKILL.md')"
```
