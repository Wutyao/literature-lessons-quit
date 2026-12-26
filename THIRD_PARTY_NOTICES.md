# 第三方组件与许可说明 · 文脉

## Swipe-Review

- 项目：Swipe-Review（左右滑卡主动回忆渲染器）
- 作者／版权：Copyright (c) 2026 yoli-mi；Copyright (c) 2026 MinzeKoi
- 许可：MIT License
- 本项目中的使用方式：`tools/build_swipe_decks.py` 调用随项目保留在 `vendor/swipe-review/` 的 Swipe-Review 渲染脚本，把自编的导图数据渲染为 `site/swipe/` 下的四份独立 HTML；前端“刷卡回忆”页以同源 iframe 嵌入这四份产物。上游渲染器本身未作修改，其完整源码及许可文件保留在 `vendor/swipe-review/`，本项目亦在 `tools/swipe-download/` 留有原始下载副本用于溯源。
- 上游项目：<https://github.com/MinzeKoi/Swipe-Review>（演进自 yoli-mi/good-learning）

MIT License 全文：

```text
MIT License

Copyright (c) 2026 yoli-mi
Copyright (c) 2026 MinzeKoi

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## 其他

- “文脉”的界面、题库、思维导图、本地启动器和数据整理脚本为本项目原创实现，除上述 Swipe-Review 渲染器外不依赖第三方前端库或在线服务。
- 笔记内容依据使用者提供的课程 PDF 整理；外国文学史拓展部分依据通行文学史课程框架编写。版权归原作者及相应权利人所有，站内整理资料仅供个人学习使用，不替代原讲义与任课教师要求。
