# NOVA5 视觉抓取工作台 · 功能演示

基于 **Dobot NOVA5** 六轴机械臂、AG-105 电动夹爪与 Berxel iHawk100 深度相机搭建的视觉抓取工作台。系统集成了视觉识别（YOLO26 / YOLOE / SAM 3）、运动规划与逆解预检、模仿学习（ACT）、手柄遥操作和语音交互，界面基于 Pygame + MuJoCo 自研。

**▶ 在线观看：<https://zhoudq-02.github.io/nova5-robot-showcase/>**

## 演示视频

| 场景 | 现场实拍 | 软件界面 |
| --- | --- | --- |
| **搭积木 · 金字塔**<br>图纸驱动搭建，RGB 六色 / 多视角六形状识别，整轮逆解与净空预检 | [<img src="docs/media/pyramid_phone.jpg" height="200">](docs/media/pyramid_phone.mp4) [<img src="docs/media/pyramid_phone2.jpg" height="200">](docs/media/pyramid_phone2.mp4) | [<img src="docs/media/pyramid_screen.jpg" width="320">](docs/media/pyramid_screen.mp4) |
| **叠高挑战**<br>腕部相机清点方块，深度矫正顶高，逐层叠塔 | [<img src="docs/media/stack_phone.jpg" height="200">](docs/media/stack_phone.mp4) | [<img src="docs/media/stack_screen.jpg" width="320">](docs/media/stack_screen.mp4) |
| **分类抓取**<br>自训练 YOLO 识别桌面杂物，分割质心 + 短轴定夹取方向 | [<img src="docs/media/pick_phone.jpg" width="320">](docs/media/pick_phone.mp4) | [<img src="docs/media/pick_screen.jpg" width="320">](docs/media/pick_screen.mp4) |
| **模拟清洁 · 马桶圈**<br>按识别轮廓生成刷擦覆盖路线，自动取放刷子 / 毛巾 | [<img src="docs/media/toilet_phone.jpg" width="320">](docs/media/toilet_phone.mp4) | [<img src="docs/media/toilet_screen.jpg" width="320">](docs/media/toilet_screen.mp4) |
| **模拟清洁 · 台面擦拭**<br>分割定位水渍，只擦识别区域 | [<img src="docs/media/counter_phone.jpg" width="320">](docs/media/counter_phone.mp4) | [<img src="docs/media/counter_screen.jpg" width="320">](docs/media/counter_screen.mp4) |
| **沏茶**<br>四点示教：夹杯 → 抬起 → 倒水 → 放回 | [<img src="docs/media/tea_phone.jpg" height="200">](docs/media/tea_phone.mp4) | – |
| **手柄遥操作**<br>绕 P 点 / 综合 P 控制，ServoP 30 ms 连续伺服 | [<img src="docs/media/gamepad_phone.jpg" height="200">](docs/media/gamepad_phone.mp4) | [<img src="docs/media/gamepad_screen.jpg" width="320">](docs/media/gamepad_screen.mp4) |
| **交互与语音**<br>“小诺”实时语音助手，问好 / 道别 / 舞步编排 | [<img src="docs/media/interact_phone.jpg" height="200">](docs/media/interact_phone.mp4) | [<img src="docs/media/interact_screen.jpg" width="320">](docs/media/interact_screen.mp4) |

点击缩略图在 GitHub 中播放视频。

## 技术要点

- **视觉**：Ultralytics YOLO26 / YOLOE 微调，SAM 3 文字提示分割；RGB-D 配准深度矫正抓取高度；多视角形状识别。
- **标定**：TCP 抓取中心标定、手眼标定、相机内参标定。
- **规划**：在 MuJoCo 中整轮试算取料顺序与连续逆解，控制器逐段复核，夹爪和相机外壳的净空包络校核。
- **学习**：双相机示教采集并导出 LeRobot v3 数据集；用 ACT 策略做清洁任务真机推理，RTC 段间平滑衔接。
- **交互**：Qwen Omni 实时语音对话与任务启停；2.4 GHz 手柄六种遥操作模式；拖拽示教。
- **安全**：现场核对许可、反馈过期即撤销、关节跳变拦截、全局停止。

## 本地运行展示页（含实时状态）

```bash
python3 server.py                  # http://127.0.0.1:8080
python3 server.py --bind 0.0.0.0   # 局域网共享
```

只用 Python 标准库。放在工作台项目目录内运行时，会通过控制柜 30004 端口**只读**接收机械臂实时反馈，显示模式、关节角与趋势、末端位姿、IO、工作站负载和最新工作台快照。在线版（GitHub Pages）只展示视频。

视频由原片转码（720p H.264）：`bash build_media.sh ~/Videos`。
