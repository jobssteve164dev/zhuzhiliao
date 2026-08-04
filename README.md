# 在线竹知了

面向手机端的互动竹知了：按住屏幕或摇晃手机即可旋转，哇哇声和短振动会随实时转速变化。支持仿真、传统、纸艺三种材质风格，并通过 Cloudflare D1 显示当前在线人数、累计访客与全站哇声数。

## 本地开发

```bash
npm ci
npm run dev
```

## 验证

```bash
npm test
```

音效设计、参考音频分析和浏览器实测方法见[竹知了交互音效声学研究](docs/acoustic-research.md)。

生产版本直接部署在项目所有者的 Cloudflare 账号中，D1 绑定名为 `DB`。发布前从受控的本地环境文件导出 `CF_ACCOUNT_ID` 和 `CF_API_TOKEN`，然后依次运行：

```bash
npm run build
npm run cf:migrate
npm run cf:deploy
```

推送到 GitHub `main` 分支后，GitHub Actions 会自动构建、执行 D1 迁移并发布到 Cloudflare。仓库需配置 `CLOUDFLARE_ACCOUNT_ID` Variable 与 `CLOUDFLARE_API_TOKEN` Secret。
