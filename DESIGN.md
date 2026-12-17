---
name: Legato
description: 用一张听歌卡片串起一场对话
colors:
  primary: "#365cf2"
  neutral-bg: "#f4f8ff"
  ink: "#151c2d"
  night: "#1c1e28"
  paper: "#ffffff"
typography:
  label:
    fontFamily: "Helvetica Neue, PingFang SC, Microsoft YaHei, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    letterSpacing: "0.03em"
  body:
    fontFamily: "Helvetica Neue, PingFang SC, Microsoft YaHei, system-ui, sans-serif"
    fontSize: "15px"
    lineHeight: 1.78
rounded:
  button: "0.84em"
  control: "24px"
  dialog: "28px"
spacing:
  sm: "8px"
  md: "16px"
  lg: "40px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.paper}"
    rounded: "{rounded.button}"
    padding: "0.76em 1.42em"
  button-guide:
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    height: "42px"
    padding: "0 17px"
  dialog-guide:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.dialog}"
    padding: "40px"
---

# Legato

## Overview

**连奏**

用一次连续滚动讲完一个任务。访客往回滚时能认出刚才的消息、自己的选择和那张卡片。开场与收尾留给字标，中间让产品界面占据视线。

- 每个画面只讲一个动作。
- 光带跟随章节变化，保留安静的阅读区。
- 访客可以只滚动，也可以用控件改变成品。

## Colors

浅蓝白背景配墨色正文。并行比较时转入深色，让两张卡片的蓝紫声波和暖橙统计成为视觉中心。主操作用蓝色，审批提醒用琥珀色。运行完成时换回亮色。

## Typography

章节字由 `lettering.js` 中的 SVG 路径绘制，沿用字标的倾角和连续收笔。中文短句承担完整含义，标题保留可访问的中文名称。标题下的主句为 16–25px、中等字重，辅助句为 13–17px。指南按正文规格排版。

## Layout

舞台贴合可见窗口，页面原生滚动驱动时间线。桌面将 31% 留给题字，65% 留给演示窗口，中间留出 4%。宽高比不超过 9∶8 时上下排列，窄屏竖向窗口在 620px 以下进一步调整内部布局。顶部入口和底部导航避开设备安全区。

## Elevation & Depth

产品窗口使用数层柔和投影。顶部按钮和步骤条使用半透明底色及 16px 背景模糊。指南打开后用 12px 模糊弱化舞台，关闭后保留当前进度。

## Shapes

窗口圆角跟随演示区域宽度变化。步骤条用圆点表示章节，当前章延伸成短线。工作流连线随选择改变，动画方向指示任务依赖。

## Components

- **并行与融合**。单选带入对应作品，双选合成声波和统计。无选择时沿用融合演示。下游节点、审批文件和结果必须同时更新。
- **控件**。主操作悬停时加深蓝色，键盘聚焦时显示外轮廓。导航支持方向键、Home 和 End。声音默认关闭。
- **接入指南**。顶部和结尾打开同一个对话框。内测状态在首段可见，后续按需展开。

## Do's and Don'ts

### Do

- **Do** 用可重排的文字、SVG 与画布重绘界面。
- **Do** 为减少动态效果的访客保留逐章阅读与全部选择。

### Don't

- **Don't** 在中间章节重复显示 Legato 字标。
- **Don't** 依赖截图、自动播放的声音或持续移动才能讲清一个操作。
