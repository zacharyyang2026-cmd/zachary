# Zachary

用 Expo、React Native 和 TypeScript 开发 iOS 与 Android 应用。第一个页面是计数器，点一次按钮，数字就会加一。修改 [App.tsx](./App.tsx) 即可开始设计自己的首页。

## 在 GitHub 中开发

1. 打开仓库的 **Code → Codespaces → Create codespace on main**。首次启动会根据 [开发容器配置](./.devcontainer/devcontainer.json) 安装依赖并检查类型。使用完毕后可以停止 Codespace，节省配额。
2. 等初始化结束，在终端运行 `npm run web`。从 **Ports** 面板打开 **8081** 的转发地址，保持端口为私有。
3. 点击计数和重置按钮。试着修改 `App.tsx` 中的“试试第一次点击”，保存并查看变化。浏览器预览方便调整布局，原生功能请在手机上测试。

## 在手机上预览

电脑安装 Git 和 Node.js 24，手机安装与本项目 Expo SDK 版本匹配的 Expo Go。电脑和手机连接同一个可信 Wi-Fi，在电脑终端运行以下命令。

```sh
git clone https://github.com/zacharyyang2026-cmd/zachary.git
cd zachary
npm ci
npm start
```

私有仓库需要使用有访问权限的 GitHub 账号。iPhone 用系统相机扫码，Android 用 Expo Go 扫码。以后在项目目录中运行 `npm start` 即可。云端 Codespace 的地址与电脑局域网地址不同，手机扫码请使用本机启动的二维码。

如需使用 Expo Go 未内置的原生模块，参考 [Expo 开发构建指南](https://docs.expo.dev/develop/development-builds/introduction/)。

## 开发检查

| 命令 | 用途 |
| --- | --- |
| `npm run typecheck` | 严格检查 TypeScript 类型 |
| `npm run bundle` | 导出 iOS 和 Android 的 JS 包和资源到 `dist/` |
| `npm run export:web` | 导出浏览器预览文件到 `dist/web/` |
| `npm run android` | 在已配置的 Android 模拟器上启动 |
| `npm run ios` | 在装有 Xcode 的 Mac 上启动 iOS 模拟器 |

## 开始自己的项目

- [index.ts](./index.ts) 注册应用入口。[app.json](./app.json) 管理显示名称、版本和支持平台。正式发布前再确定 iOS Bundle ID 和 Android 包名。
- 使用 `npx expo install 包名` 添加兼容依赖。同步提交 `package.json` 与 `package-lock.json`。
- 请勿将密钥放入客户端代码或 `EXPO_PUBLIC_*` 变量。签名文件和本地环境文件已在 [忽略列表](./.gitignore) 中排除。
- `npm run bundle` 用于验证打包流程。生成可安装的 APK、AAB 或 IPA 还需要单独配置原生构建与签名。
