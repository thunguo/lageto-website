---
name: Legato
description: 从空白会话到每周听歌卡片的单页交互演示
colors:
  primary: "#395ef3"
  neutral-bg: "#f7faff"
  ink: "#15192a"
  heading: "#151d34"
  button: "#131725"
  focus: "#5083ff"
  night: "#191a22"
  paper: "#ffffff"
typography:
  title:
    fontFamily: "Helvetica Neue, PingFang SC, Microsoft YaHei, system-ui, sans-serif"
    fontSize: "32px"
    fontWeight: 500
    letterSpacing: "0.055em"
  label:
    fontFamily: "Helvetica Neue, PingFang SC, Microsoft YaHei, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 500
  body:
    fontFamily: "Helvetica Neue, PingFang SC, Microsoft YaHei, system-ui, sans-serif"
    fontSize: "24px"
    lineHeight: 1.5
  action:
    fontFamily: "Helvetica Neue, PingFang SC, Microsoft YaHei, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 550
  note:
    fontFamily: "Helvetica Neue, PingFang SC, Microsoft YaHei, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 450
rounded:
  button: "15px"
  control: "24px"
  composer: "27px"
  pill: "2em"
spacing:
  sm: "8px"
  md: "16px"
  lg: "40px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.paper}"
    rounded: "{rounded.button}"
    padding: "0 29px"
  button-download:
    backgroundColor: "{colors.button}"
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
    height: "3.06em"
    padding: "0 1.55em"
---

# Legato

## Overview

**连奏**

让访客跟着一个任务走完一次客户端操作。开场的字标缩进空白会话，镜头跟着输入框、消息、选择器和作品走。结尾的声波展开，重新托起字标。

## Colors

对话用浅色，输入焦点和选中状态用蓝色。切入并行创作时用一道斜光过渡到深色，方便比较冷色声波和暖色统计。融合时柱形图转蓝，审批等待用琥珀色，通过用绿色。定时任务生成新卡片时回到浅色。

## Typography

开场与结尾共用连写的 SVG 字标。主句在 20 到 32 像素之间随窗口变化，内测提示用 13 像素。客户端文字随镜头同步缩放。通过用户提问、执行者回复与实际结果交代每一步。

## Layout

页面原生滚动控制同一个常驻舞台。桌面客户端按 1320 × 820 布局，工作流左侧为主会话，右侧为画布。宽高比小于 1.03 时使用 706 × 920 的逻辑窗口，候选改为上下排列，节点改为纵向连接。画面上方保留播放和音效入口，下方保留步骤导航。

## Elevation & Depth

用窗口阴影区分背景与客户端。弹窗从目标控件展开，收件箱和自动化沿侧栏方向推入。转场期间对相邻内容做互补裁切，避免两段文字叠在一起。

## Shapes

字标的收笔、画布连线与声波延续相同的流向。候选融合时收起交界处的圆角，卡片到达工作流后仍保留原来的内容与配色。

## Components

- **输入框**承担切换执行者、讨论、并行、发起工作流四种动作。每次操作前都回到输入框。
- **选择与融合**允许只采用声波、只采用统计或同时采用两者。节点、申请写入的文件和下周生成的卡片跟随选择变化。
- **播放控制**支持滚动、逐步前后移动、跳转章节与自动播放。声音默认关闭。减少动态效果时按关键画面切换。
- **下载入口**在内测期间保持禁用，始终显示状态说明。

## Do's and Don'ts

### Do

- 用文字、SVG、CSS 与画布绘制可缩放的产品界面。
- 保留访客的选择，允许往回滚动查看同一任务。

### Don't

- 不在任务中插入独立的品牌页或章节海报。
- 不自动开启音效，不触发真实的模型调用、写入或定时任务。
