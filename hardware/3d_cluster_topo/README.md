# 加速卡互联拓扑

左右对照的 3D 拓扑图，默认深色。左边是华为 A5 超节点，右边是 DGX H200。下拉框里还有 HGX / DGX H100、GB200 NVL72 和 GB300 NVL72。每边从下到上分层：卡内、节点或机柜内、机器之间。芯片基板上的短条是卡内走线，用来说明 GPU/NPU 内部结构。虚线表示把其中一颗卡展开。节点内和机器之间的链路颜色按网络平面区分：计算面、柜内互联和以太网分开着色。

在线预览：

**https://calvinxky.github.io/InfraTech/3d_cluster/**

点一个盒子可以看到说明。来源按钮里有原文链接。

这是拓扑示意。重复的交换机和计算节点收成一块。H100、H200 和 950DT 的卡内结构画在封装基板上：短条表示 Die、HBM 或片上内存、以及 Die 之间的走线。950DT 卡内是 IO Die、AI Die、片上内存和 D2D。A5 1D PoD 按物理板卡画：展开 1 块 NPU 板的 8 卡 Mesh，CPU 直连各自的 4 颗 NPU，跨板和参数面都先上 4 块正交交换板，再由 1825 出 RoCE。单柜 64 卡时总线面留在柜内；切到 1024 才画出 L2。下拉框里还有 A5 PC16。

## 本地打开

不要用文件路径直接双击。在仓库根目录起一个静态服务：

```powershell
py -3 -m http.server 8020 --directory "hardware/3d_cluster_topo"
```

如果本机没有 `py` 启动器，改用：

```powershell
python -m http.server 8020 --directory "hardware/3d_cluster_topo"
```

然后打开 http://127.0.0.1:8020/

拖动旋转，滚轮缩放，两个视口的相机会跟着一起动。点盒子会靠近并显示说明。

## 现在的系统

| 系统 | 卡内 / 托盘内 | 节点内或机柜内 | 节点之间 |
|:--|:--|:--|:--|
| DGX H100 | HBM3 80GB，18 条 NVLink 4 | CPU 0/1 两侧 PCIe 与网络模块，8 GPU 对 4 颗 NVSwitch | 8×CX-7 进 QM9700，存储和带内分面，带外走 BMC |
| DGX H200 | HBM3e 141GB，18 条 NVLink 4 | CPU 0/1 两侧 PCIe 与网络模块，8 GPU 对 4 颗 NVSwitch | 8×CX-7 进 QM9700，存储和带内分面，带外走 BMC |
| GB200 NVL72 | Grace 与 B200 的 NVLink-C2C | 18 个计算托盘、9 个交换托盘，每卡 1.8 TB/s | 每托盘 4×CX-7 出柜，存储和带内走 SN5600 |
| 华为 A5 1D PoD | 950DT：IO Die–AI Die–AI Die–IO Die，片上内存 96GB | 板内 8 卡 Mesh，CPU 直连 4 卡，跨板走 4 块交换板 Clos；参数面经 1825 出 RoCE | 单柜 64 卡留在柜内；1024 卡经 L2；存储、业务、带外分面上联 |
| 华为 A5 PC16 | 同 950DT 封装 | 单节点 16 卡、2 CPU，超平面 128 卡，无 L2 | 参数面走 UBG；存储和业务走 DCN |
| GB300 NVL72 | Grace 与 B300 的 NVLink-C2C，单卡 288GB | 18 个计算托盘、9 个交换托盘，每卡 1.8 TB/s | 每托盘 4×CX-8 800G 进 Q3400，存储和带内走 SN5600 |
