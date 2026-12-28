# 基础硬件与集群互联

这一章看加速卡怎么连起来：卡内封装、节点或机柜内互联，以及机器之间的计算网、存储网和业务网。

## 3D 互联拓扑

交互式对照工具（左右各选一个系统）：见 [3d_cluster_topo](./3d_cluster_topo)。

- 本地启动与读图说明：[README](./3d_cluster_topo/README.md)
- 在线：https://calvinxky.github.io/InfraTech/3d_cluster/

当前可对照 DGX H100、DGX H200、GB200 NVL72、GB300 NVL72 和华为 A5 超节点。图是拓扑示意，重复的交换机和计算节点收成一块；公开材料没有给出的逐口接法，写在工具的来源说明里。
