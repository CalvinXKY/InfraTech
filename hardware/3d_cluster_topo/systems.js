import * as THREE from 'three';
import { getLang, tx } from './i18n.js?v=55';

function loc(value) {
  if (Array.isArray(value)) return value.map(loc);
  if (value && typeof value === 'object' && value.url) {
    return { ...value, title: loc(value.title), note: loc(value.note) };
  }
  if (value && typeof value === 'object' && ('zh' in value || 'en' in value)) {
    return value[getLang()] || value.zh;
  }
  return value;
}

const C = {
  gpu: 0x76b900,
  hbm: 0xd46a86,
  die: 0x245214,
  nvs: 0x2f6fdb,
  nic: 0xd39b2a,
  ib: 0xe36a2c,
  param: 0xe36a2c,
  storage: 0x4f8fbf,
  eth: 0x8b6ad6,
  cpu: 0x8b98a6,
  board: 0x4c5648,
  peer: 0x6f8168,
  tray: 0x3c463a,
};

const SYSTEMS = {
  'hgx-h100': {
    name: { zh: 'DGX H100 节点', en: 'DGX H100 node' },
    short: { zh: 'H100 节点', en: 'H100 node' },
    tagline: { zh: '8 H100 · 80GB · 4 NVSwitch', en: '8 H100 · 80GB · 4 NVSwitch' },
    summary: { zh: '一台 DGX H100：卡内是 80GB HBM3 和 18 条 NVLink，节点内分成 CPU 0 与 CPU 1 两侧，8 颗 GPU 经 4 颗 NVSwitch 全互连，节点之间走 8 条 ConnectX-7 和 Quantum-2 InfiniBand。', en: 'One DGX H100: each GPU has 80GB HBM3 and 18 NVLink links. Inside the node it splits into CPU 0 and CPU 1 sides, eight GPUs fully connect through four NVSwitches, and nodes leave through eight ConnectX-7 links on Quantum-2 InfiniBand.' },
    sources: [
      { title: { zh: 'DGX H100/H200 用户指南 · 系统介绍', en: 'DGX H100/H200 user guide · introduction' }, url: 'https://docs.nvidia.com/dgx/dgxh100-user-guide/introduction-to-dgxh100.html', note: { zh: '8 颗 H100，合计 640GB。2 颗 Xeon 8480C，4 颗 NVSwitch，GPU 双向 900 GB/s。计算网是 8 张单口 ConnectX-7，存储和带内是 2 张双口 ConnectX-7。节点内按 CPU 0 / CPU 1 两侧画出 PCIe 交换、NVMe、网络模块、GPU 和 NVSwitch。', en: 'Eight H100 GPUs, 640GB total. Two Xeon 8480C CPUs, four NVSwitches, 900 GB/s bidirectional per GPU. Compute uses eight single-port ConnectX-7 cards; storage and in-band use two dual-port ConnectX-7 cards. Inside the node, PCIe switches, NVMe, network modules, GPUs, and NVSwitches sit on the CPU 0 and CPU 1 sides.' } },
      { title: { zh: 'Fabric Manager · HGX H100 拓扑', en: 'Fabric Manager · HGX H100 topology' }, url: 'https://docs.nvidia.com/hgx-platforms/fabric-manager-user-guide/index.html', note: { zh: '每颗 GPU 18 条 NVLink：两颗交换机各 5 条，另两颗各 4 条。', en: 'Each GPU has 18 NVLink links: five to each of two switches and four to each of the other two.' } },
      { title: { zh: 'DGX SuperPOD H100 参考架构', en: 'DGX SuperPOD H100 reference architecture' }, url: 'https://docs.nvidia.com/dgx-superpod/reference-architecture-scalable-infrastructure-h100/latest/network-fabrics.html', note: { zh: '每台 8 条 NDR400 计算 rail，QM9700 叶子加 Spine 的全二分胖树。同一 rail 一跳，跨 rail 走 Spine。', en: 'Eight NDR400 compute rails per node, a full-bisection fat tree of QM9700 leaves and spines. Same-rail traffic is one hop; cross-rail traffic goes through the spine.' } },
      { title: { zh: 'HGX H100/H200/B200 · 组件', en: 'HGX H100/H200/B200 · components' }, url: 'https://docs.nvidia.com/reference-architectures/hgx-ai-factory-h100-h200-b200/components', note: { zh: 'H100 SXM 单卡 80GB HBM3，带宽 3.35 TB/s。HGX H100/H200 底座是第三代 NVSwitch 加第四代 NVLink，GPU 双向 900 GB/s，8 卡合计 7.2 TB/s。', en: 'H100 SXM has 80GB HBM3 at 3.35 TB/s. The HGX H100/H200 baseboard uses third-generation NVSwitch and fourth-generation NVLink, 900 GB/s bidirectional per GPU and 7.2 TB/s across eight GPUs.' } },
    ],
    notes: [
      { zh: 'DGX H100 和 DGX H200 的机内拓扑相同。H100 单卡 80GB HBM3，8 卡合计 640GB。', en: 'DGX H100 and DGX H200 share the same in-node topology. H100 has 80GB HBM3 per card and 640GB across eight cards.' },
      { zh: '每侧 4 块数据盘收成一组 NVMe，CPU 0 旁边另有系统盘。整机 8 块 3.84TB U.2 做数据缓存，外加 2 块 1.92TB M.2 做系统盘。', en: 'Four data drives on each side collapse into one NVMe group, plus boot drives beside CPU 0. The node has eight 3.84TB U.2 data-cache drives and two 1.92TB M.2 boot drives.' },
      { zh: '整机 2 张双口存储 ConnectX-7，每侧 1 张。GPU 0–3 归 CPU 0，GPU 4–7 归 CPU 1，每颗 GPU 对应一张计算 ConnectX-7。', en: 'The node has two dual-port storage ConnectX-7 cards, one per side. GPU 0–3 map to CPU 0 and GPU 4–7 map to CPU 1, with one compute ConnectX-7 per GPU.' },
      { zh: '每颗 GPU 的 18 条 NVLink 分到 4 颗交换机：两颗各 5 条，另两颗各 4 条。图上每颗 GPU 画到 4 颗 NVSwitch。4 颗 NVSwitch 再经底部那颗 PCIe 交换接到 CPU 0。', en: 'Each GPU’s 18 NVLink links split across four switches: five to each of two and four to each of the other two. The drawing connects every GPU to all four NVSwitches. The four NVSwitches then reach CPU 0 through the PCIe switch at the bottom.' },
      { zh: '带内管理走存储和带内 ConnectX-7 的以太网口，带外走 BMC。8 条计算 rail 收成一块叶子，节点 B 代表第二台同样的 DGX H100。', en: 'In-band management uses the Ethernet ports on the storage and in-band ConnectX-7 cards; out-of-band uses the BMC. The eight compute rails collapse into one leaf, and Node B stands for a second identical DGX H100.' },
    ],
    draw(api) { drawH100(api); },
  },
  'dgx-h200': {
    name: { zh: 'DGX H200 节点', en: 'DGX H200 node' },
    short: { zh: 'H200 节点', en: 'H200 node' },
    tagline: { zh: '8 H200 · 141GB · 4 NVSwitch', en: '8 H200 · 141GB · 4 NVSwitch' },
    summary: { zh: '一台 DGX H200：卡内是 141GB HBM3e 和 18 条 NVLink，节点内分成 CPU 0 与 CPU 1 两侧，8 颗 GPU 经 4 颗 NVSwitch 全互连，节点之间走 8 条 ConnectX-7 和 Quantum-2 InfiniBand。', en: 'One DGX H200: each GPU has 141GB HBM3e and 18 NVLink links. Inside the node it splits into CPU 0 and CPU 1 sides, eight GPUs fully connect through four NVSwitches, and nodes leave through eight ConnectX-7 links on Quantum-2 InfiniBand.' },
    sources: [
      { title: { zh: 'DGX H100/H200 用户指南 · 系统介绍', en: 'DGX H100/H200 user guide · introduction' }, url: 'https://docs.nvidia.com/dgx/dgxh100-user-guide/introduction-to-dgxh100.html', note: { zh: '8 颗 H200，合计 1,128GB。2 颗 Xeon 8480C，4 颗 NVSwitch，GPU 双向 900 GB/s。计算网是 8 张单口 ConnectX-7，存储和带内是 2 张双口 ConnectX-7。节点内按 CPU 0 / CPU 1 两侧画出 PCIe 交换、NVMe、网络模块、GPU 和 NVSwitch。', en: 'Eight H200 GPUs, 1,128GB total. Two Xeon 8480C CPUs, four NVSwitches, 900 GB/s bidirectional per GPU. Compute uses eight single-port ConnectX-7 cards; storage and in-band use two dual-port ConnectX-7 cards. Inside the node, PCIe switches, NVMe, network modules, GPUs, and NVSwitches sit on the CPU 0 and CPU 1 sides.' } },
      { title: { zh: 'DGX SuperPOD H200 · 网络平面', en: 'DGX SuperPOD H200 · network fabrics' }, url: 'https://docs.nvidia.com/dgx-superpod/reference-architecture/scalable-infrastructure-h200/latest/network-fabrics.html', note: { zh: '每台 8 条 NDR400 计算 rail。计算和存储用 QM9700，带内管理用 SN4600C，带外用 SN2201。一个 SU 里同 rail 一跳，跨 rail 走 Spine。', en: 'Eight NDR400 compute rails per node. Compute and storage use QM9700, in-band management uses SN4600C, and out-of-band uses SN2201. Inside one SU, same-rail traffic is one hop and cross-rail traffic goes through the spine.' } },
      { title: { zh: 'HGX H100/H200/B200 · 组件', en: 'HGX H100/H200/B200 · components' }, url: 'https://docs.nvidia.com/reference-architectures/hgx-ai-factory-h100-h200-b200/components', note: { zh: 'H200 SXM 单卡 141GB HBM3e，带宽 4.8 TB/s。HGX H100/H200 底座是第三代 NVSwitch 加第四代 NVLink，GPU 双向 900 GB/s，8 卡合计 7.2 TB/s。', en: 'H200 SXM has 141GB HBM3e at 4.8 TB/s. The HGX H100/H200 baseboard uses third-generation NVSwitch and fourth-generation NVLink, 900 GB/s bidirectional per GPU and 7.2 TB/s across eight GPUs.' } },
    ],
    notes: [
      { zh: 'DGX H100 和 DGX H200 的机内拓扑相同。H200 单卡 141GB HBM3e，8 卡合计 1,128GB。', en: 'DGX H100 and DGX H200 share the same in-node topology. H200 has 141GB HBM3e per card and 1,128GB across eight cards.' },
      { zh: '每侧 4 块数据盘收成一组 NVMe，CPU 0 旁边另有系统盘。整机 8 块 3.84TB U.2 做数据缓存，外加 2 块 1.92TB M.2 做系统盘。', en: 'Four data drives on each side collapse into one NVMe group, plus boot drives beside CPU 0. The node has eight 3.84TB U.2 data-cache drives and two 1.92TB M.2 boot drives.' },
      { zh: '整机 2 张双口存储 ConnectX-7，每侧 1 张。GPU 0–3 归 CPU 0，GPU 4–7 归 CPU 1，每颗 GPU 对应一张计算 ConnectX-7。', en: 'The node has two dual-port storage ConnectX-7 cards, one per side. GPU 0–3 map to CPU 0 and GPU 4–7 map to CPU 1, with one compute ConnectX-7 per GPU.' },
      { zh: '每颗 GPU 的 18 条 NVLink 分到 4 颗交换机。图上每颗 GPU 画到 4 颗 NVSwitch。4 颗 NVSwitch 再经底部那颗 PCIe 交换接到 CPU 0。', en: 'Each GPU’s 18 NVLink links split across the four switches. The drawing connects every GPU to all four NVSwitches. The four NVSwitches then reach CPU 0 through the PCIe switch at the bottom.' },
      { zh: '带内管理走存储和带内 ConnectX-7 的以太网口，带外走 BMC。8 条计算 rail 收成一块叶子，节点 B 代表第二台同样的 DGX H200。', en: 'In-band management uses the Ethernet ports on the storage and in-band ConnectX-7 cards; out-of-band uses the BMC. The eight compute rails collapse into one leaf, and Node B stands for a second identical DGX H200.' },
    ],
    draw(api) { drawH200(api); },
  },
  nvl72: {
    name: { zh: 'GB200 NVL72', en: 'GB200 NVL72' },
    short: { zh: 'NVL72', en: 'NVL72' },
    tagline: { zh: '72 GPU · 机柜 NVLink · IB 出柜', en: '72 GPU · rack NVLink · IB off-rack' },
    summary: { zh: '一个 GB200 NVL72 机柜：托盘内是 Grace 与 B200 的 NVLink-C2C，机柜内 72 颗 GPU 经 18 颗 NVSwitch 合成一个 NVLink 域，机柜之间走 ConnectX-7 和 InfiniBand。', en: 'One GB200 NVL72 rack: each tray joins Grace and B200 with NVLink-C2C, 72 GPUs form one NVLink domain through 18 NVSwitches, and racks leave through ConnectX-7 and InfiniBand.' },
    sources: [
      { title: { zh: 'DGX GB200 SuperPOD · 网络', en: 'DGX GB200 SuperPOD · networking' }, url: 'https://docs.nvidia.com/dgx-superpod/reference-architecture-scalable-infrastructure-gb200/latest/network-fabrics.html', note: { zh: '18 个计算托盘、9 个 NVLink 交换托盘。每颗 B200 有 18 条 NVLink 5，各接一颗交换芯片，双向 1.8 TB/s。', en: '18 compute trays and 9 NVLink switch trays. Each B200 has 18 NVLink 5 links, one to each switch chip, 1.8 TB/s bidirectional.' } },
      { title: { zh: 'DGX GB200 SuperPOD · 组件', en: 'DGX GB200 SuperPOD · components' }, url: 'https://docs.nvidia.com/dgx-superpod/reference-architecture-scalable-infrastructure-gb200/latest/dgx-superpod-components.html', note: { zh: '每个计算托盘是两颗 GB200 超级芯片（2 Grace + 4 B200），NVLink-C2C 900 GB/s，4 个 CX-7 和 2 个 BlueField-3。', en: 'Each compute tray has two GB200 superchips (2 Grace + 4 B200), NVLink-C2C at 900 GB/s, four CX-7 cards, and two BlueField-3 cards.' } },
      { title: { zh: 'DGX GB200 网络说明', en: 'DGX GB200 networking' }, url: 'https://docs.nvidia.com/dgx/dgxgb200-user-guide/networking.html', note: { zh: 'NVLink 负责柜内扩展，InfiniBand 负责柜间计算，以太网负责存储、管理和对外连接。', en: 'NVLink scales inside the rack, InfiniBand carries compute between racks, and Ethernet carries storage, management, and external traffic.' } },
    ],
    notes: [
      { zh: '每托盘 4 个 CX-7，一颗 GPU 一个 400G 口。', en: 'Each tray has four CX-7 cards, one 400G port per GPU.' },
      { zh: '每托盘 2 个 BlueField-3。图上收成一块 BF3，线从本托盘的 Grace 出去。', en: 'Each tray has two BlueField-3 cards. The drawing collapses them into one BF3, with the link leaving from this tray’s Grace.' },
      { zh: 'CPU 0 和 CPU 1 各接两张 ConnectX-7。计算口按 GPU 与网卡 1 对 1 来用，物理上挂在 CPU 的 PCIe 上。', en: 'CPU 0 and CPU 1 each attach two ConnectX-7 cards. Compute ports are used one-to-one with GPUs and physically sit on the CPU PCIe.' },
      { zh: '每颗 B200 向 18 颗交换芯片各出 1 条 NVLink 5。图上每颗 GPU 画到 9 个交换托盘，每个托盘代表其中 2 颗交换芯片。', en: 'Each B200 sends one NVLink 5 link to each of 18 switch chips. The drawing connects every GPU to 9 switch trays, each tray standing for 2 switch chips.' },
    ],
    draw(api) { drawNvl72(api); },
  },
  'a5-950': {
    name: { zh: '华为 A5 超节点', en: 'Huawei A5 SuperPoD' },
    short: { zh: 'A5 超节点', en: 'A5 SuperPoD' },
    tagline: { zh: '64 NPU · 1D Mesh+Clos · 参数面 RoCE', en: '64 NPU · 1D mesh+Clos · RoCE parameter plane' },
    summary: { zh: '一台 A5 1D PoD 计算柜：卡内是 950DT，柜内 8 块 NPU 板、8 块 CPU 板和 4 块正交交换板全电互联。板内 8 卡 Mesh，跨板走交换板 Clos。每颗 CPU 直连 4 颗 NPU。参数面由 NPU 经交换板上到 1825，再出 RoCE。单柜 64 卡流量留在柜内；多柜时交换板出 800G 上到 L2。', en: 'One A5 1D PoD compute rack: the package is 950DT. Eight NPU boards, eight CPU boards, and four orthogonal switch boards use all-electrical interconnect. Eight cards on a board mesh directly; cross-board traffic uses Clos on the switch boards. Each CPU attaches four NPUs. The parameter plane goes from NPU through the switch board to 1825, then out over RoCE. A single 64-card rack stays in-rack; multi-rack systems leave the switch boards on 800G toward L2.' },
    sources: [
      { title: { zh: 'A5 超节点介绍', en: 'A5 SuperPoD introduction' }, url: 'https://support.huaweicloud.com/resmgmt-modelarts/resmgmt-a5_0002.html', note: { zh: '950DT 合封 2 个 AI Die、2 个 IO Die、4 个片上内存模块，96GB、4TB/s。单柜 16 个鲲鹏 950 加 64 个 950DT，柜内全电互联，OD 正交架构。1825 是参数面 RNIC，5808 是灵衢互联设备，Union 是柜内交换芯片。', en: '950DT packages 2 AI dies, 2 IO dies, and 4 on-package memory modules, 96GB and 4TB/s. One rack has 16 Kunpeng 950 CPUs and 64 950DT chips, all-electrical in-rack interconnect, and an OD orthogonal layout. 1825 is the parameter-plane RNIC, 5808 is the Lingqu interconnect device, and Union is the in-rack switch chip.' } },
      { title: { zh: 'A5 的组网拓扑', en: 'A5 networking topology' }, url: 'https://support.huaweicloud.com/resmgmt-modelarts/resmgmt-a5_0003.html', note: { zh: '每柜 64 组 NPU、4 块灵衢互联刀片，每块 32 口，共 128 个 800G，分成 8 个平面。单柜 64 卡时流量留在柜内 L1。公开页写 1024 卡是 16 个计算柜加 2 个灵衢互联柜；产品彩页写 16 计算柜加 4 互联柜。', en: 'Each rack has 64 NPU groups and 4 Lingqu interconnect blades, 32 ports each, 128×800G in 8 planes. A single 64-card rack keeps traffic on in-rack L1. The public page says 1024 cards use 16 compute racks plus 2 Lingqu interconnect racks; the product brochure says 16 compute racks plus 4 interconnect racks.' } },
      { title: { zh: '昇腾 950 NPU 架构白皮书', en: 'Ascend 950 NPU architecture white paper' }, url: 'https://public-download.obs.cn-east-2.myhuaweicloud.com/ascend/%E6%98%87%E8%85%BE950%20NPU%E6%9E%B6%E6%9E%84%E7%99%BD%E7%9A%AE%E4%B9%A6.pdf#page=14', note: { zh: '左右 IO Die、中间两颗 AI Die，片上内存经 Memory Interface 挂在 AI Die 上下。Die 之间走 D2D Clink。18 个 UB 端口，双向 2016GB/s。单颗 IO Die 内 9 个端口可转发。950 之间有直连，各卡再上到 Switch。', en: 'IO dies on the sides, two AI dies in the middle, on-package memory above and below each AI die through Memory Interface. Dies connect with D2D Clink. 18 UB ports, 2016GB/s bidirectional. One IO die can forward among 9 ports. 950 chips have direct links, and each chip also uplinks to switches.' } },
      { title: { zh: 'LightCounting · Atlas 950 SuperPoD', en: 'LightCounting · Atlas 950 SuperPoD' }, url: 'https://www.lightcounting.com/newsletter/en/july-2026-atlas-950-superpod-achieves-all-optical-interconnection-with-superior-cost-and-power-efficiency-450', note: { zh: '每个计算托盘内 8 颗 NPU 用电链路 Mesh 互联，柜内 8 个托盘再经正交背板 Clos 互联。', en: '8 NPUs in each compute tray mesh over electrical links, and the 8 trays in a rack then Clos-connect through the orthogonal backplane.' } },
      { title: { zh: 'Atlas 950 SuperPoD 产品页', en: 'Atlas 950 SuperPoD product page' }, url: 'https://www.hiascend.com/hardware/cluster', note: { zh: '单柜灵衢互联最大 64×1.68TB/s 双向。跨柜全光互联，光模块 2+2 保护。最大 1024 卡。', en: 'In-rack Lingqu interconnect is up to 64×1.68TB/s bidirectional. Cross-rack links are all-optical with 2+2 optical protection. Maximum scale is 1024 cards.' } },
    ],
    notes: [
      { zh: '一柜按物理板卡画：8 块 NPU 板（每板 8 颗 950DT）、8 块 CPU 板（每板 2 颗鲲鹏 950）、4 块交换板、2 块 1825 参数面网卡板、1 块 SMN。图上展开其中 1 块 NPU 板和对应的 2 颗 CPU，其余板卡收到后面。', en: 'One rack is drawn by physical boards: 8 NPU boards (8×950DT each), 8 CPU boards (2×Kunpeng 950 each), 4 switch boards, 2×1825 parameter-plane NIC boards, and 1 SMN. The drawing expands one NPU board and its 2 CPUs, and collapses the other boards behind.' },
      { zh: '950DT 的 18 个 400G UB 口分成：X 向 7 口做板内 Mesh，Y 向 7 口做跨板，交换向 4 口各进 1 个平面。板内带宽约 350GB/s，跨板约 400GB/s，出框约 200GB/s。', en: 'The 18×400G UB ports on 950DT split into 7 X-direction ports for in-board mesh, 7 Y-direction ports for cross-board links, and 4 switch ports, one per plane. In-board bandwidth is about 350GB/s, cross-board about 400GB/s, and off-rack about 200GB/s.' },
      { zh: 'H2D 是 CPU 直连 NPU，不是先上交换芯片再绕回。C1 管 D3/D4/D5/D6，C2 管 D1/D2/D7/D8，PoD 上每 NPU 约 100GB/s。每 NPU 对应主机内存 288GB，CPU:NPU=1:4。', en: 'H2D is a direct CPU-to-NPU link, not a detour through switch chips. C1 owns D3/D4/D5/D6 and C2 owns D1/D2/D7/D8, about 100GB/s per NPU on the PoD. Each NPU has 288GB of host memory, and CPU:NPU is 1:4.' },
      { zh: '4 块交换板就是柜内 L1。每块 20 颗互联芯片，不再另画一层“2/8/8/2 芯片再上 L1”。柜内 4 个交换平面，出框收成 8 个光平面。', en: 'The 4 switch boards are the in-rack L1. Each board has 20 fabric chips; the drawing no longer inserts a separate 2/8/8/2 chip layer before L1. The rack has 4 switch planes, which become 8 optical planes off-rack.' },
      { zh: '参数面从 NPU 经交换板到 1825，再出 RoCE。CPU 到 1825 只走 H2N 管控。每颗 NPU 对接 2 个 1825，一块故障切到另一块。8 卡规格约 200G/D（25GB/s），16 卡规格约 400G/D。每柜出 16 或 32 个 800G RoCE 口。', en: 'The parameter plane goes from NPU through the switch board to 1825, then out over RoCE. CPU-to-1825 is H2N control only. Each NPU attaches two 1825 NICs and fails over if one fails. The 8-NIC board is about 200G/D (25GB/s); the 16-NIC board is about 400G/D. Each rack leaves through 16 or 32 800G RoCE ports.' },
      { zh: '存储面走 CPU 板上的 SDI，每节点 2×200GE，分别接两台存储 Leaf。业务面默认每节点 2×25GE。带外由 SMN 汇聚到 GE 交换机。', en: 'Storage leaves the SDI on the CPU board, 2×200GE per node, one port to each of two storage leaves. The service plane defaults to 2×25GE per node. Out-of-band is aggregated by SMN onto a GE switch.' },
      { zh: '单柜 64 卡时总线面留在柜内交换板，不接 L2。1024 卡视图按公开组网页画 16 台 L2、2 个互联柜；平面 1 画出 L2 A/B，光模块按 2+2 画双链路。', en: 'A single 64-card rack keeps the bus plane on in-rack switch boards and does not attach L2. The 1024-card view follows the public networking page: 16 L2 devices and 2 interconnect racks. Plane 1 shows L2 A/B, and optical modules are drawn as 2+2 dual links.' },
      { zh: '950DT 片上内存 96GB、4TB/s。单卡灵衢互联公开规格是 1.68TB/s 双向。', en: '950DT on-package memory is 96GB at 4TB/s. The public per-card Lingqu figure is 1.68TB/s bidirectional.' },
    ],
    draw(api, opts) { drawA5(api, opts); },
  },
  'a5-pc16': {
    name: { zh: '华为 A5 PC16', en: 'Huawei A5 PC16' },
    short: { zh: 'A5 PC16', en: 'A5 PC16' },
    tagline: { zh: '16 NPU · 超节点 128 卡 · 参数面 UBG', en: '16 NPU · 128-card SuperPoD · UBG parameter plane' },
    summary: { zh: 'A5 PC16 是另一种 DT 形态：单节点 16 卡、2 颗 CPU，CPU:NPU=1:8。超平面做到 128 卡，少一层 L2，出框带宽高于 1D PoD。跨节点参数面走 UBG，规模小于 PoD 的 RoCE 集群。', en: 'A5 PC16 is the other DT form: 16 cards and 2 CPUs per node, CPU:NPU=1:8. The superplane reaches 128 cards, drops the L2 layer, and has higher off-node bandwidth than the 1D PoD. Cross-node parameter traffic uses UBG, at a smaller cluster scale than the PoD RoCE fabric.' },
    sources: [
      { title: { zh: 'A5 超节点介绍', en: 'A5 SuperPoD introduction' }, url: 'https://support.huaweicloud.com/resmgmt-modelarts/resmgmt-a5_0002.html', note: { zh: '950DT 合封 2 个 AI Die、2 个 IO Die、4 个片上内存模块。PC16 与 1D PoD 共用 DT 芯片，节点和超平面规模不同。', en: '950DT packages 2 AI dies, 2 IO dies, and 4 on-package memory modules. PC16 and the 1D PoD share the DT chip, with different node and superplane scales.' } },
    ],
    notes: [
      { zh: '本地形态比对：PC16 单节点 16×950DT、2×鲲鹏，CPU:NPU=1:8，H2D 约 50GB/s，每 NPU 主机内存约 144GB。片上内存 96GB 或 144GB。', en: 'Local form-factor comparison: a PC16 node has 16×950DT and 2 Kunpeng CPUs, CPU:NPU=1:8, H2D about 50GB/s, and about 144GB host memory per NPU. On-package memory is 96GB or 144GB.' },
      { zh: '超平面 128 卡，板内仍是 Mesh+Clos，出框约 400GB/s，比 1D PoD 的 200GB/s 高一倍，并少一层 L2。', en: 'The superplane is 128 cards. In-board traffic is still mesh+Clos. Off-node bandwidth is about 400GB/s, twice the 1D PoD 200GB/s, and there is one fewer L2 layer.' },
      { zh: '参数面从 RoCE 换成 UBG，约 50GB/s，集群规模约 16K，小于 PoD 的 64K RoCE 口径。', en: 'The parameter plane changes from RoCE to UBG at about 50GB/s. Cluster scale is about 16K, smaller than the PoD 64K RoCE figure.' },
      { zh: '图上展开一个 16 卡节点：两排各 8 卡，各自做 8 卡 Mesh，2 颗 CPU 分列两侧。两排都上到 L1，组成 128 卡超平面。其余节点收到后面。DCN 是 2×200Gbps，走存储和业务，不进入超平面。', en: 'The drawing expands one 16-card node as two rows of 8 cards, each with its own 8-card mesh, and 2 CPUs on the sides. Both rows rise to L1 and form the 128-card superplane. Other nodes collapse behind. DCN is 2×200Gbps for storage and service traffic, and does not enter the superplane.' },
    ],
    draw(api) { drawA5Pc16(api); },
  },
  gb300: {
    name: { zh: 'GB300 NVL72', en: 'GB300 NVL72' },
    short: { zh: 'GB300', en: 'GB300' },
    tagline: { zh: '72 B300 · 机柜 NVLink · XDR 出柜', en: '72 B300 · rack NVLink · XDR off-rack' },
    summary: { zh: '一个 DGX GB300 NVL72 机柜：托盘内是 Grace 与 B300 的 NVLink-C2C，机柜内 72 颗 GPU 经 18 颗 NVSwitch 合成一个 NVLink 域，机柜之间走 ConnectX-8 和 Quantum-X800 InfiniBand。', en: 'One DGX GB300 NVL72 rack: each tray joins Grace and B300 with NVLink-C2C, 72 GPUs form one NVLink domain through 18 NVSwitches, and racks leave through ConnectX-8 and Quantum-X800 InfiniBand.' },
    sources: [
      { title: { zh: 'DGX SuperPOD GB300 参考架构', en: 'DGX SuperPOD GB300 reference architecture' }, url: 'https://docs.nvidia.com/pdf/dgx-spod-gb300-ra.pdf', note: { zh: '18 个计算托盘、9 个 NVLink 交换托盘。每颗 B300 有 18 条 NVLink 5，各接一颗交换芯片，双向 1.8 TB/s。托盘内 C2C 为 900 GB/s。每托盘 4 个 ConnectX-8，800 Gb/s，计算网用 Q3400。一个 SU 是 8 个机柜，8 台叶子、4 条 rail。', en: '18 compute trays and 9 NVLink switch trays. Each B300 has 18 NVLink 5 links, one to each switch chip, 1.8 TB/s bidirectional. In-tray C2C is 900 GB/s. Each tray has 4 ConnectX-8 cards at 800 Gb/s, and the compute fabric uses Q3400. One SU is 8 racks, 8 leaves, and 4 rails.' } },
      { title: { zh: 'DGX GB 机架系统 · 硬件', en: 'DGX GB rack system · hardware' }, url: 'https://docs.nvidia.com/dgx/dgxgb200-user-guide/hardware.html', note: { zh: 'GB300 计算托盘是 2 颗 Grace、4 颗 Blackwell GPU，计算网 4 个 ConnectX-8 单口 800G。每颗 CPU 接一对 ConnectX-8，CPU 1 再接 BlueField-3。', en: 'A GB300 compute tray has 2 Grace CPUs and 4 Blackwell GPUs, with 4 single-port 800G ConnectX-8 cards for compute. Each CPU attaches a pair of ConnectX-8 cards, and CPU 1 also attaches BlueField-3.' } },
      { title: { zh: 'DGX GB 机架系统 · 网络端口', en: 'DGX GB rack system · network ports' }, url: 'https://docs.nvidia.com/dgx/dgxgb200-user-guide/networking.html', note: { zh: 'GB300 托盘上的 BlueField-3 出两个口，走存储和带内管理。', en: 'The GB300 tray BlueField-3 exposes two ports for storage and in-band management.' } },
      { title: { zh: 'GB300 NVL72 企业参考架构组件', en: 'GB300 NVL72 enterprise reference architecture components' }, url: 'https://docs.nvidia.com/reference-architectures/nvl72-ai-factory/components', note: { zh: '4 颗 B300 合计 1152GB HBM3，单卡 288GB。每托盘 1 个双口 BlueField-3 B3240。', en: 'Four B300 GPUs total 1152GB HBM3, 288GB per card. Each tray has one dual-port BlueField-3 B3240.' } },
    ],
    notes: [
      { zh: '每托盘 1 个 BlueField-3，2×400Gb/s，走存储和带内管理。', en: 'Each tray has 1 BlueField-3 at 2×400Gb/s for storage and in-band management.' },
      { zh: '18 个计算托盘、每托盘 4 卡，共 72 GPU，同一 NVLink 域。', en: '18 compute trays with 4 cards each make 72 GPUs in one NVLink domain.' },
      { zh: '每托盘 4 个 ConnectX-8，一颗 GPU 一个 800G 口。', en: 'Each tray has 4 ConnectX-8 cards, one 800G port per GPU.' },
      { zh: '柜间计算网走 Quantum-X800 InfiniBand。', en: 'Inter-rack compute uses Quantum-X800 InfiniBand.' },
      { zh: '9 个交换托盘上共 18 颗 NVSwitch。每卡接到全部 18 颗交换芯片。图上每颗 GPU 画到 9 个交换托盘，每个托盘代表其中 2 颗交换芯片。', en: 'The 9 switch trays hold 18 NVSwitches. Each card attaches to all 18 switch chips. The drawing connects every GPU to 9 switch trays, each tray standing for 2 switch chips.' },
      { zh: '存储和带内管理从本托盘的 BlueField-3 进入 SN5600。计算 ConnectX-8 挂在 Grace 的 PCIe 上。', en: 'Storage and in-band management leave this tray’s BlueField-3 into SN5600. Compute ConnectX-8 cards sit on Grace PCIe.' },
    ],
    draw(api) { drawGb300(api); },
  },
};

function drawH100(api) {
  drawHopper(api, {
    gpu: 'H100',
    memTitle: 'HBM3',
    memLabel: '80GB',
    memBlurb: tx('DGX H100 的配置是 80GB HBM3，带宽 3.35 TB/s。8 卡合计 640GB。', 'DGX H100 uses 80GB HBM3 at 3.35 TB/s, 640GB across eight GPUs.'),
    dieBlurb: tx('H100 计算芯片。HBM3 和 NVLink 都从这里引出。', 'H100 compute die. HBM3 and NVLink both leave from here.'),
    peerBlurb: tx('第二台 DGX H100。它的 8 条 rail 进入同一组叶子，同号 GPU 只隔一台叶子交换机。', 'A second DGX H100. Its eight rails enter the same leaf group, and same-index GPUs are one leaf switch apart.'),
    leafBlurb: tx('DGX SuperPOD H100 的计算叶子是 QM9700，一条 rail 一台。同一 rail 上、同一组节点之间一跳可达。图上 8 台收成一块。', 'DGX SuperPOD H100 compute leaves are QM9700, one per rail. Nodes on the same rail are one hop apart. The drawing collapses eight leaves into one box.'),
    spineBlurb: tx('跨 rail 的计算流量在 Spine 转发。SuperPOD H100 的计算平面是 rail 对齐的无阻塞胖树。', 'Cross-rail compute traffic is forwarded on the spine. The SuperPOD H100 compute plane is a rail-aligned non-blocking fat tree.'),
  });
}

function drawH200(api) {
  drawHopper(api, {
    gpu: 'H200',
    memTitle: 'HBM3e',
    memLabel: '141GB',
    memBlurb: tx('H200 SXM 是 141GB HBM3e，带宽 4.8 TB/s。8 卡合计 1,128GB。', 'H200 SXM has 141GB HBM3e at 4.8 TB/s, 1,128GB across eight GPUs.'),
    dieBlurb: tx('H200 计算芯片。HBM3e 和 NVLink 都从这里引出。', 'H200 compute die. HBM3e and NVLink both leave from here.'),
    peerBlurb: tx('第二台 DGX H200。它的 8 条 rail 进入同一组叶子，同号 GPU 只隔一台叶子交换机。', 'A second DGX H200. Its eight rails enter the same leaf group, and same-index GPUs are one leaf switch apart.'),
    leafBlurb: tx('DGX SuperPOD H200 的计算叶子是 QM9700，一条 rail 一台。同一 rail 上、同一组节点之间一跳可达。图上 8 台收成一块。', 'DGX SuperPOD H200 compute leaves are QM9700, one per rail. Nodes on the same rail are one hop apart. The drawing collapses eight leaves into one box.'),
    spineBlurb: tx('跨 rail 的计算流量在 Spine 转发。SuperPOD H200 的计算平面是 rail 对齐的无阻塞胖树。', 'Cross-rail compute traffic is forwarded on the spine. The SuperPOD H200 compute plane is a rail-aligned non-blocking fat tree.'),
  });
}

function drawHopper({ addBox, addLink, addTag, addTrace, addCallout }, spec) {
  addTag(tx('卡内', 'On-package'), -4.4, 0.28, 2.6);
  addTag(tx('节点内', 'In-node'), -4.45, 2.95, 0.15);
  addTag(tx('节点间', 'Between nodes'), -4.4, 5.25, 0.15);

  addBox({ title: tx(`${spec.gpu} 封装`, `${spec.gpu} package`), label: 'SXM', x: 0, y: 0.2, z: 3.15, w: 2.55, h: 0.18, d: 0.95, color: C.board, kind: 'board',
    blurb: tx(`展开的是一颗 ${spec.gpu} SXM。基板上的短条是芯片、HBM 和 NVLink 口之间的封装走线，用来说明卡内结构。虚线指向上面那一排里被展开的那颗 GPU，不是网络连线。`, `This expands one ${spec.gpu} SXM. Short bars on the substrate are package traces among the die, HBM, and NVLink ports, used to explain on-package structure. The dashed line points to the GPU being expanded in the row above; it is not a network link.`) });
  addBox({ title: tx('GPU 芯片', 'GPU die'), label: 'Die', x: -0.62, y: 0.4, z: 3.15, w: 0.46, h: 0.18, d: 0.42, color: C.die, kind: 'die',
    blurb: spec.dieBlurb });
  addBox({ title: spec.memTitle, label: spec.memLabel, x: 0.62, y: 0.38, z: 3.15, w: 0.7, h: 0.14, d: 0.55, color: C.hbm, kind: 'hbm',
    blurb: spec.memBlurb });
  addBox({ title: tx('NVLink 口', 'NVLink ports'), label: tx('18 条', '18 links'), x: 0, y: 0.3, z: 3.62, w: 1.2, h: 0.08, d: 0.1, color: C.nvs, kind: 'port', labelDy: -0.2,
    blurb: tx(`每颗 ${spec.gpu} 有 18 条第四代 NVLink，双向合计 900 GB/s。这些线留在 HGX 底座上。`, `Each ${spec.gpu} has 18 fourth-generation NVLink links, 900 GB/s bidirectional. These links stay on the HGX baseboard.`) });
  addTrace(-0.39, 0.31, 3.15, 0.27, 0.31, 3.15, 'mem');
  addTrace(-0.62, 0.31, 3.36, 0, 0.31, 3.57, 'nvlink');

  addBox({ title: 'CPU 0', label: 'CPU 0', x: -4.15, y: 2.05, z: 1.35, w: 0.78, h: 0.4, d: 0.55, color: C.cpu, kind: 'cpu',
    blurb: tx('Xeon 8480C。CPU 0 接左侧 PCIe 交换、系统盘 NVMe，以及 GPU 0 到 GPU 3 的 4 张计算 ConnectX-7。', 'Xeon 8480C. CPU 0 attaches the left PCIe switch, boot NVMe, and the four compute ConnectX-7 cards for GPU 0 through GPU 3.') });
  addBox({ title: 'CPU 1', label: 'CPU 1', x: 4.15, y: 2.05, z: 1.35, w: 0.78, h: 0.4, d: 0.55, color: C.cpu, kind: 'cpu',
    blurb: tx('第二颗 Xeon 8480C。CPU 1 接右侧 PCIe 交换、100 GbE，以及 GPU 4 到 GPU 7 的 4 张计算 ConnectX-7。', 'The second Xeon 8480C. CPU 1 attaches the right PCIe switch, 100 GbE, and the four compute ConnectX-7 cards for GPU 4 through GPU 7.') });
  addLink(-4.15, 2.25, 1.35, 4.15, 2.25, 1.35, 'c2c', true);

  const gx = [];
  for (let i = 0; i < 8; i++) {
    const x = -2.52 + i * 0.72;
    gx.push(x);
    addBox({ title: `GPU ${i}`, label: `G${i}`, x, y: 1.85, z: 1.35, w: 0.62, h: 0.4, d: 0.56, color: C.gpu, kind: 'gpu',
      blurb: i < 4
        ? tx(`GPU ${i}。在 CPU 0 一侧：先接到自己的 ConnectX-7 网络模块，再经 NVLink 进入 4 颗 NVSwitch。`, `GPU ${i}. On the CPU 0 side: first to its own ConnectX-7 network module, then over NVLink into the four NVSwitches.`)
        : tx(`GPU ${i}。在 CPU 1 一侧：先接到自己的 ConnectX-7 网络模块，再经 NVLink 进入 4 颗 NVSwitch。`, `GPU ${i}. On the CPU 1 side: first to its own ConnectX-7 network module, then over NVLink into the four NVSwitches.`) });
  }
  addCallout(0, 0.29, 2.67, gx[3], 1.65, 1.35);

  for (let i = 0; i < 8; i++) {
    addBox({ title: tx(`CX-7 网络模块 · GPU ${i}`, `CX-7 network module · GPU ${i}`), label: i % 2 === 0 ? `M${i}` : '', x: gx[i], y: 1.12, z: 2.42, w: 0.4, h: 0.22, d: 0.28, color: C.nic, kind: 'nic', labelDy: -0.28, labelDz: 0.2,
      blurb: tx(`计算网 ConnectX-7，单口 400 Gb/s。GPU ${i} 对应这一张卡，再经 OSFP 引出。`, `Compute-fabric ConnectX-7, single-port 400 Gb/s. GPU ${i} maps to this card, then leaves through OSFP.`) });
    addLink(gx[i], 1.65, 1.63, gx[i], 1.23, 2.28, 'pcie', i === 1);
    addLink(i < 4 ? -4.15 : 4.15, 1.85, 1.55, gx[i], 1.23, 2.28, 'pcie', false);
  }

  const sx = [];
  for (let i = 0; i < 4; i++) {
    const x = -1.8 + i * 1.2;
    sx.push(x);
    addBox({ title: `NVSwitch ${i + 1}`, label: `SW${i + 1}`, x, y: 3.08, z: 0.12, w: 0.78, h: 0.34, d: 0.5, color: C.nvs, kind: 'nvs',
      blurb: tx('第三代 NVSwitch。节点内 4 颗，GPU 0–3 的线束落在左侧两颗，GPU 4–7 的线束落在右侧两颗。每颗 GPU 的 18 条 NVLink 分到这 4 颗交换机。', 'Third-generation NVSwitch. The node has four: GPU 0–3 trunks land on the left pair, GPU 4–7 trunks on the right pair. Each GPU’s 18 NVLink links split across these four switches.') });
  }
  for (let g = 0; g < 8; g++) {
    for (let s = 0; s < 4; s++) addLink(gx[g], 2.05, 1.35, sx[s], 2.91, 0.12, 'nvlink', g === 1 && s === 1);
  }

  addBox({ title: tx('NVSwitch PCIe 交换', 'NVSwitch PCIe switch'), label: 'PCIe', x: 0, y: 3.62, z: -0.35, w: 1.15, h: 0.22, d: 0.36, color: C.nvs, kind: 'pcie',
    blurb: tx('节点底部的 PCIe 交换。4 颗 NVSwitch 都接到这里，再沿中间的 PCIe 上到 CPU 0。', 'The PCIe switch at the bottom of the node. All four NVSwitches attach here, then rise on the center PCIe to CPU 0.') });
  for (let s = 0; s < 4; s++) addLink(sx[s], 3.25, 0.12, 0, 3.51, -0.35, 'pcie', s === 1);
  addLink(-4.15, 2.25, 1.2, 0, 3.51, -0.35, 'pcie', false);

  addBox({ title: tx('PCIe 交换 0', 'PCIe switch 0'), label: 'PCIe 0', x: -4.95, y: 3.12, z: 0.25, w: 0.7, h: 0.22, d: 0.32, color: C.nvs, kind: 'pcie', labelDy: 0.3,
    blurb: tx('CPU 0 一侧的 PCIe 交换。上接 4 块 NVMe，旁接一张存储 ConnectX-7，下接 CPU 0。', 'PCIe switch on the CPU 0 side. It attaches four NVMe drives above, one storage ConnectX-7 beside it, and CPU 0 below.') });
  addBox({ title: tx('数据 NVMe 0', 'Data NVMe 0'), label: 'NVMe×4', x: -4.95, y: 3.12, z: 1.2, w: 0.78, h: 0.22, d: 0.32, color: C.board, kind: 'nvme', labelDy: -0.28,
    blurb: tx('CPU 0 一侧 4 块 NVMe。整机 8 块 3.84TB U.2 做数据缓存，这里收成一组。', 'Four NVMe drives on the CPU 0 side. The node has eight 3.84TB U.2 data-cache drives; they collapse into one group here.') });
  addBox({ title: tx('存储 ConnectX-7 · CPU 0', 'Storage ConnectX-7 · CPU 0'), label: tx('存储 0', 'Storage 0'), x: -3.8, y: 3.12, z: 0.25, w: 0.78, h: 0.22, d: 0.32, color: C.nic, kind: 'nic', labelDy: 0.3,
    blurb: tx('CPU 0 一侧的双口 ConnectX-7。默认以太网，也可以跑 InfiniBand。SuperPOD 用 InfiniBand 口进存储网，用以太网口进带内管理。', 'Dual-port ConnectX-7 on the CPU 0 side. Default is Ethernet; InfiniBand is also supported. SuperPOD uses the InfiniBand ports for storage and the Ethernet ports for in-band management.') });
  addBox({ title: tx('系统 NVMe', 'Boot NVMe'), label: tx('系统盘', 'Boot'), x: -3.8, y: 3.12, z: 1.2, w: 0.7, h: 0.22, d: 0.32, color: C.board, kind: 'nvme', labelDy: -0.28,
    blurb: tx('CPU 0 旁边的系统盘。2 块 1.92TB M.2，RAID 1。', 'Boot drives beside CPU 0. Two 1.92TB M.2 drives in RAID 1.') });
  addLink(-4.15, 2.25, 1.2, -4.95, 3.01, 0.25, 'pcie', false);
  addLink(-4.95, 3.12, 0.41, -4.95, 3.12, 1.04, 'pcie', false);
  addLink(-4.6, 3.12, 0.25, -4.19, 3.12, 0.25, 'pcie', false);
  addLink(-4.15, 2.25, 1.35, -3.8, 3.01, 1.2, 'pcie', false);

  addBox({ title: tx('PCIe 交换 1', 'PCIe switch 1'), label: 'PCIe 1', x: 4.95, y: 3.12, z: 0.25, w: 0.7, h: 0.22, d: 0.32, color: C.nvs, kind: 'pcie', labelDy: 0.3,
    blurb: tx('CPU 1 一侧的 PCIe 交换。上接另外 4 块 NVMe，旁接第二张存储 ConnectX-7，下接 CPU 1。', 'PCIe switch on the CPU 1 side. It attaches the other four NVMe drives above, the second storage ConnectX-7 beside it, and CPU 1 below.') });
  addBox({ title: tx('数据 NVMe 1', 'Data NVMe 1'), label: 'NVMe×4', x: 4.95, y: 3.12, z: 1.2, w: 0.78, h: 0.22, d: 0.32, color: C.board, kind: 'nvme', labelDy: -0.28,
    blurb: tx('CPU 1 一侧另外 4 块 NVMe。和左侧一起构成 8 块数据缓存盘。', 'The other four NVMe drives on the CPU 1 side. Together with the left side they make the eight data-cache drives.') });
  addBox({ title: tx('存储 ConnectX-7 · CPU 1', 'Storage ConnectX-7 · CPU 1'), label: tx('存储 1', 'Storage 1'), x: 3.8, y: 3.12, z: 0.25, w: 0.78, h: 0.22, d: 0.32, color: C.nic, kind: 'nic', labelDy: 0.3,
    blurb: tx('CPU 1 一侧的双口 ConnectX-7。和左侧那张一起承担存储和带内管理。', 'Dual-port ConnectX-7 on the CPU 1 side. Together with the left card it carries storage and in-band management.') });
  addBox({ title: '100 GbE', label: '100GbE', x: 3.8, y: 3.12, z: 1.2, w: 0.7, h: 0.22, d: 0.32, color: C.eth, kind: 'eth', labelDy: -0.28,
    blurb: tx('CPU 1 旁边的双口 100GbE 系统管理接口。', 'The dual-port 100GbE system-management interface beside CPU 1.') });
  addLink(4.15, 2.25, 1.2, 4.95, 3.01, 0.25, 'pcie', false);
  addLink(4.95, 3.12, 0.41, 4.95, 3.12, 1.04, 'pcie', false);
  addLink(4.6, 3.12, 0.25, 4.19, 3.12, 0.25, 'pcie', false);
  addLink(4.15, 2.25, 1.35, 3.8, 3.01, 1.2, 'pcie', false);

  addBox({ title: 'BMC', label: 'BMC', x: 4.15, y: 2.05, z: 2.4, w: 0.55, h: 0.22, d: 0.28, color: C.eth, kind: 'bmc', labelDy: -0.24,
    blurb: tx('带外管理。BMC 走 1 GbE RJ45，支持 Redfish、IPMI、SNMP。', 'Out-of-band management. The BMC uses 1 GbE RJ45 and supports Redfish, IPMI, and SNMP.') });
  addLink(4.15, 2.05, 1.63, 4.15, 2.05, 2.26, 'eth', false);

  addBox({ title: tx('QM9700 叶子', 'QM9700 leaf'), label: tx('8× 叶子', '8× leaf'), x: 0, y: 4.7, z: 1.15, w: 4.4, h: 0.38, d: 0.62, color: C.ib, kind: 'leaf',
    blurb: spec.leafBlurb });
  for (let i = 0; i < 8; i++) addLink(gx[i], 1.23, 2.42, (i - 3.5) * 0.48, 4.51, 1.15, 'ib', i === 1);

  addBox({ title: 'QM9700 Spine', label: 'Spine', x: -1.9, y: 6.15, z: 0.2, w: 1.7, h: 0.4, d: 0.58, color: C.ib, kind: 'spine',
    blurb: spec.spineBlurb });
  addLink(0, 4.89, 1.15, -1.9, 5.95, 0.2, 'ib', true);

  addBox({ title: tx('节点 B', 'Node B'), label: tx('节点 B', 'Node B'), x: 3.55, y: 4.7, z: 2.35, w: 1.25, h: 0.62, d: 0.62, color: C.peer, kind: 'peer',
    blurb: spec.peerBlurb });
  addLink(2.2, 4.7, 1.15, 2.92, 4.7, 2.35, 'ib', true);

  addBox({ title: tx('存储面 QM9700', 'Storage QM9700'), label: tx('存储', 'Storage'), x: 0.45, y: 6.15, z: 0.2, w: 1.45, h: 0.38, d: 0.55, color: C.ib, kind: 'storage',
    blurb: tx('存储网单独用 QM9700。SuperPOD 要求单机存储带宽超过 40 GB/s。', 'The storage fabric uses its own QM9700. SuperPOD requires more than 40 GB/s of storage bandwidth per node.') });
  addBox({ title: 'SN4600C', label: tx('带内', 'In-band'), x: 2.55, y: 6.15, z: -0.5, w: 1.35, h: 0.38, d: 0.5, color: C.eth, kind: 'eth',
    blurb: tx('带内管理走 SN4600C，64 口 100GbE。它接计算节点和管控节点，不承载 GPU 之间的计算流量。', 'In-band management uses SN4600C, 64-port 100GbE. It attaches compute and management nodes and does not carry GPU-to-GPU compute traffic.') });
  addBox({ title: 'SN2201', label: tx('带外', 'OOB'), x: -3.55, y: 6.15, z: -0.35, w: 1.25, h: 0.34, d: 0.46, color: C.eth, kind: 'eth',
    blurb: tx('带外管理走 SN2201，48 口 1GbE。BMC、交换机管理口和 PDU 都进这张网。', 'Out-of-band management uses SN2201, 48-port 1GbE. BMCs, switch management ports, and PDUs all enter this fabric.') });
  addLink(-3.8, 3.23, 0.25, 0.45, 5.96, 0.2, 'ib', false);
  addLink(3.8, 3.23, 0.25, 0.45, 5.96, 0.2, 'ib', false);
  addLink(-3.8, 3.23, 0.25, 2.55, 5.96, -0.5, 'eth', false);
  addLink(3.8, 3.23, 0.25, 2.55, 5.96, -0.5, 'eth', false);
  addLink(4.15, 2.16, 2.4, -3.55, 5.98, -0.35, 'eth', false);
}

function drawNvl72({ addBox, addLink, addTag }) {
  addTag(tx('超芯片', 'Superchip'), -4.4, 1.45, 1.2);
  addTag(tx('机柜内', 'In-rack'), -4.45, 3.85, -0.05);
  addTag(tx('机柜间', 'Between racks'), -4.4, 5.25, 0.2);
  addBox({ title: tx('其余计算托盘', 'Other compute trays'), label: '', x: 0, y: 1.2, z: 0.35, w: 6.6, h: 0.18, d: 0.7, color: C.tray, kind: 'tray',
    blurb: tx('机柜里一共 18 个计算托盘。前面这一层是其中一个，后面这块代表其余 17 个，结构相同、不是同一组线。', 'The rack has 18 compute trays. The front layer is one of them; the slab behind stands for the other 17. They share the same structure, not the same wires.') });

  const chips = [
    { title: 'Grace A', label: 'Grace', x: -3.15, kind: 'cpu', color: C.cpu, blurb: tx('第一颗 GB200 超级芯片上的 Grace CPU。它用 NVLink-C2C 连自己的两颗 B200。', 'Grace CPU on the first GB200 superchip. It uses NVLink-C2C to its two B200 GPUs.') },
    { title: 'B200 A0', label: 'B200', x: -1.9, kind: 'gpu', color: C.gpu, blurb: tx('B200，192GB HBM3e。托盘内走 C2C 到 Grace；机柜内 18 条 NVLink 5 分别接 18 颗 NVSwitch，双向 1.8 TB/s。', 'B200, 192GB HBM3e. In-tray it uses C2C to Grace; in-rack, 18 NVLink 5 links each attach one NVSwitch, 1.8 TB/s bidirectional.') },
    { title: 'B200 A1', label: 'B200', x: -0.7, kind: 'gpu', color: C.gpu, blurb: tx('同一颗超级芯片上的第二颗 B200，同样 18 条 NVLink 5，各去一颗交换芯片。', 'The second B200 on the same superchip, also 18 NVLink 5 links, one to each switch chip.') },
    { title: 'Grace B', label: 'Grace', x: 0.7, kind: 'cpu', color: C.cpu, blurb: tx('第二颗超级芯片的 Grace。两颗超级芯片之间还有 NVLink-C2C，整个托盘是一个操作系统。', 'Grace on the second superchip. The two superchips also share NVLink-C2C, and the whole tray is one operating system.') },
    { title: 'B200 B0', label: 'B200', x: 1.9, kind: 'gpu', color: C.gpu, blurb: tx('第二颗超级芯片的 B200。柜间计算由这颗 GPU 对应的 CX-7 进入 InfiniBand。', 'B200 on the second superchip. Inter-rack compute leaves through this GPU’s CX-7 onto InfiniBand.') },
    { title: 'B200 B1', label: 'B200', x: 3.15, kind: 'gpu', color: C.gpu, blurb: tx('托盘内第四颗 B200。四颗 GPU 一起进入同一个 72 卡 NVLink 域。', 'The fourth B200 in the tray. All four GPUs enter the same 72-GPU NVLink domain.') },
  ];
  const gpuX = [];
  for (const chip of chips) {
    addBox({ title: chip.title, label: chip.label, x: chip.x, y: 1.55, z: 1.55, w: 0.78, h: 0.4, d: 0.58, color: chip.color, kind: chip.kind, blurb: chip.blurb });
    if (chip.kind === 'gpu') gpuX.push(chip.x);
  }
  addLink(-3.15, 1.55, 1.55, -1.9, 1.55, 1.55, 'c2c', true);
  addLink(-3.15, 1.7, 1.55, -0.7, 1.7, 1.55, 'c2c', false);
  addLink(0.7, 1.55, 1.55, 1.9, 1.55, 1.55, 'c2c', false);
  addLink(0.7, 1.7, 1.55, 3.15, 1.7, 1.55, 'c2c', false);
  addLink(-3.15, 1.4, 1.55, 0.7, 1.4, 1.55, 'c2c', false);

  const swx = [];
  for (let i = 0; i < 9; i++) {
    const x = -3.6 + i * 0.9;
    swx.push(x);
    addBox({ title: tx(`交换托盘 ${i + 1}`, `Switch tray ${i + 1}`), label: i === 4 ? 'NVSwitch' : (i === 0 || i === 8 ? `${i + 1}` : ''), x, y: 3.2, z: 0.05, w: 0.62, h: 0.32, d: 0.48, color: C.nvs, kind: 'nvs',
      blurb: tx('一个 NVLink 交换托盘里有 2 颗交换芯片。9 个托盘共 18 颗。每颗 B200 向每一颗交换芯片各出 1 条 NVLink 5。', 'One NVLink switch tray holds 2 switch chips. Nine trays hold 18. Each B200 sends one NVLink 5 link to every switch chip.') });
  }
  for (const x of gpuX) {
    for (let s = 0; s < swx.length; s++) addLink(x, 1.75, 1.55, swx[s], 3.04, 0.05, 'nvlink', x === gpuX[0] && s === 4);
  }
  addLink(0, 1.29, 0.35, swx[2], 3.04, 0.05, 'nvlink', false);
  addLink(0, 1.29, 0.35, swx[6], 3.04, 0.05, 'nvlink', false);

  gpuX.forEach((x, i) => {
    addBox({ title: `CX-7 · GPU ${i}`, label: i === 0 ? 'CX-7' : '', x, y: 1.05, z: 2.55, w: 0.4, h: 0.22, d: 0.28, color: C.nic, kind: 'nic', labelDy: -0.28, labelDz: 0.2,
      blurb: tx('计算托盘 4 个 ConnectX-7，每颗 GPU 对应一个 400G NDR 口。两颗 Grace 各接两张 ConnectX-7。', 'A compute tray has 4 ConnectX-7 cards, one 400G NDR port per GPU. Each Grace attaches two ConnectX-7 cards.') });
    addLink(i < 2 ? -3.15 : 0.7, 1.4, 1.7, x, 1.16, 2.4, 'pcie', i === 0);
  });

  addBox({ title: tx('QM9700 叶子', 'QM9700 leaf'), label: tx('计算叶子', 'Compute leaf'), x: -0.3, y: 4.7, z: 1.2, w: 3.6, h: 0.36, d: 0.58, color: C.ib, kind: 'leaf',
    blurb: tx('柜间计算网是 Quantum-2 QM9700，按 rail 对齐。一个托盘出 4 条 NDR400，72 颗 GPU 就有 72 条出柜链路。', 'Inter-rack compute uses Quantum-2 QM9700, rail-aligned. One tray leaves on 4 NDR400 links, so 72 GPUs have 72 off-rack links.') });
  gpuX.forEach((x, i) => addLink(x, 1.16, 2.55, -0.3 + (i - 1.5) * 0.7, 4.52, 1.2, 'ib', i === 0));

  addBox({ title: 'QM9700 Spine', label: 'Spine', x: -1.9, y: 6.2, z: 0.25, w: 1.65, h: 0.4, d: 0.56, color: C.ib, kind: 'spine',
    blurb: tx('跨 rail、跨机柜的计算流量经过 Spine。柜内 GPU 互访不走这里，走后面的 NVLink 交换托盘。', 'Cross-rail and cross-rack compute traffic goes through the spine. In-rack GPU traffic uses the NVLink switch trays instead.') });
  addLink(-0.3, 4.88, 1.2, -1.9, 6.0, 0.25, 'ib', true);

  addBox({ title: tx('另一机柜', 'Other rack'), label: tx('机柜 B', 'Rack B'), x: 3.45, y: 4.7, z: 2.35, w: 1.2, h: 0.6, d: 0.6, color: C.peer, kind: 'peer',
    blurb: tx('第二个 NVL72。两个机柜的 GPU 不在同一个 NVLink 域里，计算流量要离开 NVSwitch，改走 InfiniBand。', 'A second NVL72. GPUs in the two racks are not in the same NVLink domain, so compute traffic leaves NVSwitch and uses InfiniBand.') });
  addLink(1.5, 4.7, 1.2, 2.85, 4.7, 2.35, 'ib', true);

  addBox({ title: 'BlueField-3', label: 'BF3', x: 0, y: 1.05, z: 2.55, w: 0.7, h: 0.22, d: 0.28, color: C.eth, kind: 'bf', labelDy: -0.28,
    blurb: tx('本托盘的 BlueField-3 走存储和带内管理。每托盘 2 个 BF3。两颗 Grace 各接一个 BF3。', 'This tray’s BlueField-3 carries storage and in-band management. Each tray has 2 BF3 cards. Each Grace attaches one BF3.') });
  addBox({ title: 'SN5600', label: 'SN5600', x: 1.15, y: 6.2, z: 0.15, w: 1.7, h: 0.38, d: 0.52, color: C.eth, kind: 'eth',
    blurb: tx('存储和带内管理走 Spectrum-4 SN5600，64 口 800GbE。它不承载 72 卡 NVLink 域里的 GPU 互访。', 'Storage and in-band management use Spectrum-4 SN5600, 64-port 800GbE. It does not carry GPU traffic inside the 72-GPU NVLink domain.') });
  addLink(-3.15, 1.4, 1.7, 0, 1.16, 2.4, 'pcie', false);
  addLink(0.7, 1.4, 1.7, 0, 1.16, 2.4, 'pcie', false);
  addLink(0, 1.16, 2.55, 1.15, 6.01, 0.15, 'eth', false);
}

function draw950Package({ addBox, addTrace }) {
  addBox({ title: tx('950DT 封装', '950DT package'), label: '950DT', x: 0, y: 0.18, z: 3.15, w: 3.7, h: 0.14, d: 1.42, color: C.board, kind: 'board',
    blurb: tx('展开的是一颗昇腾 950DT。从左到右是 IO Die、AI Die、AI Die、IO Die，片上内存挂在两颗 AI Die 的上下两侧。基板上的短条是 D2D 和 Memory Interface，用来说明卡内结构。虚线指向上面被展开的那颗 NPU。', 'This expands one Ascend 950DT. From left to right: IO Die, AI Die, AI Die, IO Die, with on-package memory above and below the two AI dies. Short bars on the substrate are D2D and Memory Interface, used to explain on-package structure. The dashed line points to the NPU being expanded above.') });
  addBox({ title: 'IO Die 0', label: 'IO', x: -1.48, y: 0.4, z: 3.15, w: 0.42, h: 0.16, d: 0.4, color: C.nvs, kind: 'io',
    blurb: tx('左侧 IO Die。对外出 9 个 x4 UB 口。整芯片 18 口：X 向 7 口做板内 Mesh，Y 向 7 口做跨板，交换向 4 口各进 1 个平面。', 'Left IO die. It exposes 9 x4 UB ports. The chip has 18 ports: 7 X-direction ports for in-board mesh, 7 Y-direction ports for cross-board links, and 4 switch ports, one per plane.') });
  addBox({ title: 'AI Die 0', label: 'AI', x: -0.52, y: 0.4, z: 3.15, w: 0.5, h: 0.16, d: 0.42, color: C.die, kind: 'die',
    blurb: tx('左侧 AI Die，负责计算。它经 D2D 连左侧 IO Die 和右侧 AI Die，并经 Memory Interface 接自己的两块片上内存。', 'Left AI die, used for compute. It connects over D2D to the left IO die and the right AI die, and over Memory Interface to its two on-package memory modules.') });
  addBox({ title: 'AI Die 1', label: 'AI', x: 0.52, y: 0.4, z: 3.15, w: 0.5, h: 0.16, d: 0.42, color: C.die, kind: 'die',
    blurb: tx('右侧 AI Die，和左侧对称。两颗 AI Die 之间走 D2D Clink，软件看到统一地址空间。', 'Right AI die, symmetric with the left. The two AI dies use D2D Clink, and software sees one address space.') });
  addBox({ title: 'IO Die 1', label: 'IO', x: 1.48, y: 0.4, z: 3.15, w: 0.42, h: 0.16, d: 0.4, color: C.nvs, kind: 'io',
    blurb: tx('右侧 IO Die。整芯片 18 个 UB 端口，双向合计约 2016GB/s；公开单卡灵衢规格是 1.68TB/s 双向。单颗 IO Die 内 9 个端口可以转发。', 'Right IO die. The chip has 18 UB ports, about 2016GB/s bidirectional; the public per-card Lingqu figure is 1.68TB/s bidirectional. One IO die can forward among its 9 ports.') });
  const gm = [
    { title: tx('片上内存 0', 'On-package memory 0'), x: -0.52, z: 2.58 },
    { title: tx('片上内存 1', 'On-package memory 1'), x: -0.52, z: 3.72 },
    { title: tx('片上内存 2', 'On-package memory 2'), x: 0.52, z: 2.58 },
    { title: tx('片上内存 3', 'On-package memory 3'), x: 0.52, z: 3.72 },
  ];
  gm.forEach((item, i) => {
    addBox({ title: item.title, label: i === 1 ? tx('内存', 'Memory') : (i === 3 ? '96GB' : ''), x: item.x, y: 0.4, z: item.z, w: 0.46, h: 0.12, d: 0.24, color: C.hbm, kind: 'hbm', labelDy: -0.22,
      blurb: tx('950DT 合封 4 个片上内存模块，96GB、4TB/s。内存挂在两颗 AI Die 的上下两侧，经 Memory Interface 接入。', '950DT packages 4 on-package memory modules, 96GB and 4TB/s. Memory sits above and below the two AI dies, attached through Memory Interface.') });
  });
  addTrace(-1.27, 0.28, 3.15, -0.77, 0.28, 3.15, 'd2d');
  addTrace(-0.27, 0.28, 3.15, 0.27, 0.28, 3.15, 'd2d');
  addTrace(0.77, 0.28, 3.15, 1.27, 0.28, 3.15, 'd2d');
  addTrace(-0.52, 0.29, 2.94, -0.52, 0.29, 2.70, 'mem');
  addTrace(-0.52, 0.29, 3.36, -0.52, 0.29, 3.60, 'mem');
  addTrace(0.52, 0.29, 2.94, 0.52, 0.29, 2.70, 'mem');
  addTrace(0.52, 0.29, 3.36, 0.52, 0.29, 3.60, 'mem');
}

function drawA5SidePlanes({ addBox, addLink }, fromX, fromY, fromZ, oobFrom, mode = 'pod') {
  const pc16 = mode === 'pc16';
  addBox({ title: tx('存储 Spine', 'Storage spine'), label: tx('存储 Spine', 'Storage spine'), x: -4.15, y: 6.52, z: 0.7, w: 1.05, h: 0.22, d: 0.3, color: C.storage, kind: 'spine',
    blurb: tx('存储面 Leaf 再上到存储区 Spine。', 'Storage-plane leaves rise to the storage-zone spine.') });
  addBox({ title: tx('存储 Leaf A', 'Storage leaf A'), label: tx('存储 A', 'Storage A'), x: -4.15, y: 6.16, z: 0.7, w: 0.92, h: 0.22, d: 0.3, color: C.storage, kind: 'eth',
    blurb: pc16
      ? tx('PC16 的 DCN 是 2×200Gbps。其中一个口进存储 Leaf，Leaf 再上到 Spine。', 'PC16 DCN is 2×200Gbps. One port enters a storage leaf, then the leaf rises to the spine.')
      : tx('每个 CPU 节点的 2×200GE 分别接到两台存储 Leaf，Leaf 再上到 Spine，上下行 1:1。', 'Each CPU node’s 2×200GE attaches to two storage leaves, then the leaves rise to the spine at 1:1 up and down.') });
  addBox({ title: tx('存储 Leaf B', 'Storage leaf B'), label: tx('存储 B', 'Storage B'), x: -4.15, y: 5.84, z: 0.7, w: 0.92, h: 0.22, d: 0.3, color: C.storage, kind: 'eth',
    blurb: pc16
      ? tx('DCN 的另一个 200Gbps 口也可以进第二台存储 Leaf。', 'The other 200Gbps DCN port can enter the second storage leaf.')
      : tx('存储面的第二台 Leaf。节点的另一个 200GE 口接到这里。', 'The second storage-plane leaf. The node’s other 200GE port attaches here.') });
  addBox({ title: tx('业务汇聚', 'Service aggregation'), label: tx('汇聚', 'Agg'), x: -4.15, y: 5.5, z: 0.7, w: 0.92, h: 0.22, d: 0.3, color: C.eth, kind: 'eth',
    blurb: tx('业务面两台接入交换机再上到汇聚交换机。', 'The two service-plane access switches rise to the aggregation switch.') });
  addBox({ title: tx('业务接入 A', 'Service access A'), label: tx('业务 A', 'Service A'), x: -4.15, y: 5.18, z: 0.7, w: 0.92, h: 0.22, d: 0.3, color: C.eth, kind: 'eth',
    blurb: pc16
      ? tx('PC16 业务和带内走 DCN 的 200Gbps，不使用 1D PoD 的 2×25GE。', 'PC16 service and in-band traffic uses the 200Gbps DCN, not the 1D PoD 2×25GE.')
      : tx('业务面含带内管理。默认每节点 2×25GE，分别接到两台接入交换机，再汇聚。', 'The service plane includes in-band management. The default is 2×25GE per node, one port to each of two access switches, then aggregation.') });
  addBox({ title: tx('业务接入 B', 'Service access B'), label: tx('业务 B', 'Service B'), x: -4.15, y: 4.86, z: 0.7, w: 0.92, h: 0.22, d: 0.3, color: C.eth, kind: 'eth',
    blurb: tx('业务面的第二台接入交换机。', 'The second service-plane access switch.') });
  addBox({ title: tx('带外管理', 'Out-of-band management'), label: tx('带外', 'OOB'), x: -4.15, y: 4.52, z: 0.7, w: 0.92, h: 0.22, d: 0.3, color: C.eth, kind: 'eth',
    blurb: tx('带外管理面走 GE 交换机，由 SMN 汇聚设备管理流量。', 'The out-of-band plane uses a GE switch. SMN aggregates device-management traffic.') });
  addLink(fromX, fromY, fromZ, -4.15, 6.05, 0.7, 'eth', false);
  addLink(fromX, fromY, fromZ, -4.15, 5.73, 0.7, 'eth', false);
  addLink(-4.15, 6.16, 0.7, -4.15, 6.41, 0.7, 'eth', false);
  addLink(-4.15, 5.84, 0.7, -4.15, 6.41, 0.7, 'eth', false);
  addLink(fromX, fromY, fromZ, -4.15, 5.07, 0.7, 'eth', false);
  addLink(fromX, fromY, fromZ, -4.15, 4.75, 0.7, 'eth', false);
  addLink(-4.15, 5.18, 0.7, -4.15, 5.39, 0.7, 'eth', false);
  addLink(-4.15, 4.86, 0.7, -4.15, 5.39, 0.7, 'eth', false);
  addLink(oobFrom.x, oobFrom.y, oobFrom.z, -4.15, 4.41, 0.7, 'eth', false);
}

function drawA5(api, opts = {}) {
  const { addBox, addLink, addPath, addTag, addCallout } = api;
  const scale = String(opts.scale || '1024') === '64' ? 64 : 1024;
  addTag(tx('卡内', 'On-package'), -4.4, 0.28, 2.7);
  addTag(tx('柜内', 'In-rack'), -4.45, 2.55, 0.2);
  addTag(scale === 64 ? tx('单柜', 'Single rack') : tx('柜间', 'Between racks'), -4.4, 5.15, 0.15);
  draw950Package(api);

  addBox({ title: tx('其余 CPU 板', 'Other CPU boards'), label: tx('其余 CPU 板 ×7', 'Other CPU boards ×7'), x: -1.85, y: 2.06, z: -0.92, w: 3.05, h: 0.2, d: 0.4, color: C.cpu, kind: 'cpu', labelDy: 0.22,
    blurb: tx('一柜 8 块 CPU 板，每板 2 颗鲲鹏 950 和 1 块 SDI。前面展开其中一块的 C1、C2，这块代表其余 7 块。CPU 经 H2D 连到对应 NPU 板，SDI 走存储和业务面，不走参数面。', 'One rack has 8 CPU boards, each with 2 Kunpeng 950 CPUs and 1 SDI. The front expands C1 and C2 on one board; this slab stands for the other 7. CPUs reach their NPU boards over H2D. SDI carries storage and service traffic, not the parameter plane.') });
  addBox({ title: tx('其余 NPU 板', 'Other NPU boards'), label: tx('其余 NPU 板 ×7', 'Other NPU boards ×7'), x: 1.85, y: 2.06, z: -0.92, w: 3.05, h: 0.2, d: 0.4, color: 0x3f6b22, kind: 'tray', labelDy: 0.22,
    blurb: tx('一柜 8 块 NPU 板，每板 8 颗 950DT。前面这一排是其中一块，这块代表其余 7 块。这些板经 H2D 接对应 CPU 板，跨板和参数面都上到 4 块正交交换板。', 'One rack has 8 NPU boards, 8×950DT each. The front row is one board; this slab stands for the other 7. These boards attach to their CPU boards over H2D, and both cross-board and parameter-plane traffic rise to the 4 orthogonal switch boards.') });
  addLink(-0.32, 2.06, -0.92, 0.32, 2.06, -0.92, 'ub', true);
  addTag(tx('H2D', 'H2D'), 0, 2.28, -0.92);

  addBox({ title: tx('NPU 板', 'NPU board'), label: '', x: 0, y: 1.43, z: 1.42, w: 6.0, h: 0.08, d: 0.56, color: C.board, kind: 'board',
    blurb: tx('展开的这一块 NPU 板，上面是 8 颗 950DT。板内 Mesh，跨板和参数面都先上到交换板。', 'This expanded NPU board holds 8×950DT. In-board traffic meshes; cross-board and parameter-plane traffic both rise to the switch boards first.') });
  addBox({ title: tx('鲲鹏 950 C2', 'Kunpeng 950 C2'), label: 'C2', x: -3.55, y: 1.68, z: 1.42, w: 0.7, h: 0.36, d: 0.5, color: C.cpu, kind: 'cpu',
    blurb: tx('这块 CPU 板上的第二颗鲲鹏 950。H2D 直连 D1、D2、D7、D8。单柜 16 颗 CPU、64 颗 NPU，CPU:NPU=1:4。每板 24 条 DDR5，每 NPU 对应主机内存 288GB。', 'The second Kunpeng 950 on this CPU board. H2D attaches directly to D1, D2, D7, and D8. One rack has 16 CPUs and 64 NPUs, CPU:NPU=1:4. Each board has 24 DDR5 DIMMs, and each NPU has 288GB of host memory.') });
  const nx = [];
  for (let i = 0; i < 8; i++) {
    const x = -2.55 + i * 0.72;
    nx.push(x);
    addBox({ title: `NPU D${i + 1}`, label: `D${i + 1}`, x, y: 1.68, z: 1.42, w: 0.58, h: 0.36, d: 0.48, color: C.gpu, kind: 'gpu',
      blurb: tx(`这块 NPU 板上的第 ${i + 1} 颗 950DT。板内与其他 7 卡 X 向 Mesh 直连，跨板经交换板 Clos，参数面再经交换板上到 1825。`, `950DT number ${i + 1} on this NPU board. In-board it meshes with the other 7 cards on X-direction links, crosses boards through switch-board Clos, and reaches 1825 through the same switch boards for the parameter plane.`) });
  }
  addBox({ title: tx('鲲鹏 950 C1', 'Kunpeng 950 C1'), label: 'C1', x: 3.5, y: 1.68, z: 1.42, w: 0.7, h: 0.36, d: 0.5, color: C.cpu, kind: 'cpu',
    blurb: tx('这块 CPU 板上的第一颗鲲鹏 950。H2D 直连 D3、D4、D5、D6，每 NPU 约 100GB/s。', 'The first Kunpeng 950 on this CPU board. H2D attaches directly to D3, D4, D5, and D6, about 100GB/s per NPU.') });
  addCallout(0, 0.25, 2.44, nx[3], 1.5, 1.42);
  for (let i = 0; i < 8; i++) {
    for (let j = i + 1; j < 8; j++) addLink(nx[i], 1.68, 1.66, nx[j], 1.68, 1.66, 'ub', false);
  }
  [0, 1, 6, 7].forEach((i, n) => addLink(-3.55, 1.68, 1.42, nx[i], 1.68, 1.42, 'ub', n === 0));
  [2, 3, 4, 5].forEach((i, n) => addLink(3.5, 1.68, 1.42, nx[i], 1.68, 1.42, 'ub', n === 0));
  addTag(tx('板内 350GB/s', 'In-board 350GB/s'), 0.15, 2.18, 1.72);
  addTag(tx('H2D 100GB/s', 'H2D 100GB/s'), -4.35, 1.42, 1.42);

  addBox({ title: 'SDI 6.0', label: 'SDI', x: -3.62, y: 1.22, z: 2.42, w: 0.68, h: 0.18, d: 0.26, color: C.eth, kind: 'nic', labelDy: -0.22,
    blurb: tx('每块 CPU 板 1 块 SDI 6.0，走 VPC、存储和业务面。存储 2×200GE，业务默认 2×25GE。', 'Each CPU board has one SDI 6.0 for VPC, storage, and the service plane. Storage is 2×200GE; the service plane defaults to 2×25GE.') });
  addLink(-3.55, 1.5, 1.55, -3.62, 1.28, 2.32, 'eth', false);

  const sfuX = [];
  for (let i = 0; i < 4; i++) {
    const x = -2.25 + i * 1.5;
    sfuX.push(x);
    addBox({ title: tx(`交换板 L1-${i + 1}`, `Switch board L1-${i + 1}`), label: `L1-${i + 1}`, x, y: 2.72, z: 0.08, w: 0.48, h: 0.92, d: 0.62, color: C.nvs, kind: 'l1',
      blurb: tx('柜内灵衢互联刀片，也是正交交换板。每块 20 颗互联芯片，承担柜内 Clos，并出 2 个光平面。每柜 4 块，合计 128 个 800G 口。单柜 64 卡时总线面留在这些交换板上。', 'In-rack Lingqu interconnect blade, also the orthogonal switch board. Each board has 20 fabric chips, carries in-rack Clos, and leaves on 2 optical planes. One rack has 4 boards and 128×800G ports. A single 64-card rack keeps the bus plane on these boards.') });
  }
  for (let i = 0; i < 8; i++) {
    for (let c = 0; c < 4; c++) addLink(nx[i], 1.86, 1.42, sfuX[c], 2.28, 0.08, 'ub', i === 3 && c === 1);
  }
  for (let c = 0; c < 4; c++) addLink(1.85, 2.16, -0.92, sfuX[c], 2.28, 0.08, 'ub', false);
  addTag(tx('跨板 400GB/s', 'Cross-board 400GB/s'), 3.15, 3.15, 0.35);

  addBox({ title: tx('1825 网卡板 A', '1825 NIC board A'), label: tx('参数面 1825 A', 'Param 1825 A'), x: -2.42, y: 1.22, z: 2.48, w: 1.08, h: 0.2, d: 0.26, color: C.param, kind: 'nic', labelDy: -0.24,
    blurb: tx('第一块参数面网卡板。8 卡规格每 NPU 约 200G，16 卡规格约 400G。NPU 经交换板到达这里，再转成 RoCE 出柜。', 'The first parameter-plane NIC board. The 8-NIC build is about 200G per NPU; the 16-NIC build is about 400G. NPUs reach this board through the switch boards, then leave as RoCE.') });
  addBox({ title: tx('1825 网卡板 B', '1825 NIC board B'), label: tx('参数面 1825 B', 'Param 1825 B'), x: 2.42, y: 1.22, z: 2.48, w: 1.08, h: 0.2, d: 0.26, color: C.param, kind: 'nic', labelDy: -0.24,
    blurb: tx('第二块 1825 板。每颗 NPU 对接两块板上的网卡，一块故障切到另一块。CPU 到 1825 只走 H2N 管控。', 'The second 1825 board. Each NPU attaches NICs on both boards and fails over if one fails. CPU-to-1825 is H2N control only.') });
  for (let c = 0; c < 4; c++) {
    const x = sfuX[c];
    addPath([[x, 2.22, 0.42], [x, 1.92, 1.95], [-2.42, 1.32, 2.48]], 'ub', c === 0);
    addPath([[x, 2.22, 0.42], [x, 1.92, 1.95], [2.42, 1.32, 2.48]], 'ub', c === 1);
  }
  addLink(-3.55, 1.5, 1.67, -2.42, 1.28, 2.48, 'ub', false);
  addLink(3.5, 1.5, 1.67, 2.42, 1.28, 2.48, 'ub', false);
  addTag(tx('参数面 25GB/s', 'Param 25GB/s'), -2.85, 3.55, 1.35);

  addBox({ title: 'SMN', label: 'SMN', x: 3.55, y: 2.55, z: 1.85, w: 0.7, h: 0.28, d: 0.32, color: C.eth, kind: 'eth',
    blurb: tx('柜内管理板。带内管理 NPU、CPU 和交换芯片，带外汇聚到 GE 交换机。', 'In-rack management board. It manages NPUs, CPUs, and switch chips in-band, and aggregates out-of-band traffic onto a GE switch.') });
  addLink(sfuX[3], 2.4, 0.2, 3.55, 2.55, 1.85, 'ub', false);

  if (scale === 1024) {
    addBox({ title: tx('平面 1 · L2 A', 'Plane 1 · L2 A'), label: 'L2 A', x: -1.7, y: 4.55, z: 0.85, w: 1.35, h: 0.36, d: 0.5, color: 0x1aa6b8, kind: 'l2',
      blurb: tx('灵衢互联柜里的 L2（5808），每台 128 口。一个平面接两台 L2。光模块按 2+2 同时工作、互为备份。公开组网页按 16 台 L2、2 个互联柜画 1024 卡。', 'L2 (5808) in the Lingqu interconnect rack, 128 ports each. One plane attaches two L2 devices. Optical modules use 2+2, both working and backing each other up. The public networking page draws 1024 cards with 16 L2 devices and 2 interconnect racks.') });
    addBox({ title: tx('平面 1 · L2 B', 'Plane 1 · L2 B'), label: 'L2 B', x: 0.15, y: 4.55, z: 0.85, w: 1.35, h: 0.36, d: 0.5, color: 0x1aa6b8, kind: 'l2',
      blurb: tx('平面 1 的第二台 L2。刀片端口和 L2 按奇偶口对应，相邻两口成对连接。', 'The second L2 of plane 1. Blade ports and L2 ports pair odd with even, and adjacent ports connect as a pair.') });
    addBox({ title: tx('其余平面 L2', 'Other-plane L2'), label: 'L2 ×14', x: 1.85, y: 4.55, z: 0.35, w: 1.25, h: 0.32, d: 0.46, color: 0x1aa6b8, kind: 'l2',
      blurb: tx('1024 卡一共 16 台 L2、8 个平面。这里收成一块，代表平面 2 到平面 8。', '1024 cards use 16 L2 devices and 8 planes. This box collapses planes 2 through 8.') });
    addLink(sfuX[0], 3.18, 0.02, -1.7, 4.37, 0.78, 'ub', true);
    addLink(sfuX[0], 3.18, 0.16, -1.7, 4.37, 0.95, 'ub', false);
    addLink(sfuX[0], 3.18, 0.02, 0.15, 4.37, 0.78, 'ub', false);
    addLink(sfuX[0], 3.18, 0.16, 0.15, 4.37, 0.95, 'ub', false);
    addLink(sfuX[0], 3.18, 0.08, 1.85, 4.39, 0.35, 'ub', false);
    for (let i = 1; i < 4; i++) addLink(sfuX[i], 3.18, 0.08, 1.85, 4.39, 0.35, 'ub', false);
    addTag(tx('出框 200GB/s', 'Off-rack 200GB/s'), -3.15, 3.85, 0.15);

    addBox({ title: tx('计算柜 B', 'Compute rack B'), label: tx('计算柜 B', 'Compute rack B'), x: 3.45, y: 4.55, z: 2.15, w: 1.2, h: 0.55, d: 0.55, color: C.peer, kind: 'peer',
      blurb: tx('同一超节点里的另一台计算柜，同样 64 卡。各计算柜都经自己的交换板上到同一组 L2。', 'Another compute rack in the same SuperPoD, also 64 cards. Every compute rack rises through its own switch boards to the same L2 group.') });
    addLink(-1.7, 4.55, 1.1, 2.85, 4.55, 2.15, 'ub', false);
    addLink(0.15, 4.55, 1.1, 2.85, 4.55, 2.15, 'ub', true);
    addLink(1.85, 4.55, 0.58, 2.85, 4.55, 2.15, 'ub', false);
  } else {
    addBox({ title: tx('单柜总线面', 'Single-rack bus plane'), label: tx('柜内闭环', 'In-rack only'), x: 0, y: 4.35, z: 0.35, w: 2.4, h: 0.32, d: 0.42, color: 0x1aa6b8, kind: 'l2',
      blurb: tx('单柜 64 卡时，跨板流量留在柜内 4 块交换板上，不接入灵衢互联柜的 L2。切到 1024 卡视图可以看到出框超平面。', 'A single 64-card rack keeps cross-board traffic on the 4 in-rack switch boards and does not attach L2 in the Lingqu interconnect rack. Switch to the 1024-card view to see the off-rack superplane.') });
    for (let i = 0; i < 4; i++) addLink(sfuX[i], 3.18, 0.08, 0, 4.19, 0.35, 'ub', i === 1);
  }

  addTag(tx('参数面 RoCE', 'Param RoCE'), -1.15, 6.38, 0.2);
  addBox({ title: tx('参数面 Leaf', 'Parameter-plane leaf'), label: 'RoCE Leaf', x: 0, y: 6.05, z: 0.2, w: 1.45, h: 0.34, d: 0.48, color: C.param, kind: 'leaf',
    blurb: tx('跨超节点的参数面。每柜出 16 或 32 个 800G RoCE 口，对应 8 卡或 16 卡 1825 规格。Leaf 上行不收敛。', 'Parameter plane across SuperPoDs. Each rack leaves through 16 or 32 800G RoCE ports, matching the 8-NIC or 16-NIC 1825 build. Leaf uplinks are non-converged.') });
  addBox({ title: tx('参数面 Spine', 'Parameter-plane spine'), label: 'Spine', x: 1.70, y: 6.05, z: 0.2, w: 1.30, h: 0.34, d: 0.48, color: C.param, kind: 'spine',
    blurb: tx('中大规模参数面用 Leaf-Spine，带宽 1:1。同一台 Leaf 到每台 Spine 的链路数相同。形态比对材料写 PoD 集群约 64K。', 'Medium and large parameter planes use Leaf-Spine at 1:1 bandwidth. Each leaf has the same number of links to every spine. The form-factor comparison puts the PoD cluster at about 64K.') });
  addBox({ title: tx('另一超节点', 'Other SuperPoD'), label: tx('超节点 B', 'SuperPoD B'), x: 3.25, y: 6.05, z: 0.15, w: 1.25, h: 0.34, d: 0.48, color: C.peer, kind: 'peer',
    blurb: tx('另一个超节点。它和本超节点之间的梯度同步走参数面，不进入对方的灵衢域。', 'Another SuperPoD. Gradient sync between SuperPoDs uses the parameter plane and does not enter the other Lingqu domain.') });
  addPath([
    [-2.42, 1.32, 2.48],
    [-2.78, 5.48, 1.20],
    [0.0, 5.88, 0.20],
  ], 'roce', true);
  addPath([
    [2.42, 1.32, 2.48],
    [2.78, 5.48, 1.20],
    [0.0, 5.88, 0.20],
  ], 'roce', false);
  addLink(0.725, 6.05, 0.2, 1.05, 6.05, 0.2, 'roce', true);
  addLink(2.35, 6.05, 0.2, 2.625, 6.05, 0.15, 'roce', false);

  drawA5SidePlanes(api, -3.62, 1.28, 2.42, { x: 3.55, y: 2.55, z: 1.85 });
}

function drawA5Pc16(api) {
  const { addBox, addLink, addPath, addTag, addCallout } = api;
  addTag(tx('卡内', 'On-package'), -4.4, 0.28, 2.7);
  addTag(tx('节点内', 'In-node'), -4.45, 2.55, 0.2);
  addTag(tx('超平面', 'Superplane'), -4.4, 5.15, 0.15);
  draw950Package(api);

  addBox({ title: tx('其余 PC16 节点', 'Other PC16 nodes'), label: tx('其余节点', 'Other nodes'), x: 0, y: 1.05, z: -0.15, w: 6.2, h: 0.14, d: 0.4, color: C.tray, kind: 'tray', labelDy: 0.22,
    blurb: tx('128 卡超平面由多个 16 卡节点组成。前面展开其中一个节点，后面这块代表其余节点。', 'The 128-card superplane is built from multiple 16-card nodes. The front expands one node; the slab behind stands for the others.') });

  addBox({ title: tx('鲲鹏 950 A', 'Kunpeng 950 A'), label: 'CPU', x: -3.7, y: 1.85, z: 1.35, w: 0.68, h: 0.34, d: 0.46, color: C.cpu, kind: 'cpu',
    blurb: tx('PC16 单节点 2 颗 CPU、16 颗 950DT，CPU:NPU=1:8。H2D 约 50GB/s，每 NPU 主机内存约 144GB。', 'A PC16 node has 2 CPUs and 16×950DT, CPU:NPU=1:8. H2D is about 50GB/s, and host memory is about 144GB per NPU.') });
  const rows = [[], []];
  for (let r = 0; r < 2; r++) {
    for (let i = 0; i < 8; i++) {
      const x = -2.55 + i * 0.72;
      const y = r === 0 ? 2.12 : 1.52;
      rows[r].push(x);
      addBox({ title: `NPU ${r * 8 + i}`, label: (i === 0 || i === 7) ? `N${r * 8 + i}` : '', x, y, z: 1.35, w: 0.56, h: 0.3, d: 0.4, color: C.gpu, kind: 'gpu',
        blurb: tx('PC16 节点内的一颗 950DT。节点内 Mesh，出节点后进入 128 卡超平面。', 'One 950DT in the PC16 node. In-node traffic meshes; off-node traffic enters the 128-card superplane.') });
    }
    for (let i = 0; i < 8; i++) {
      for (let j = i + 1; j < 8; j++) addLink(rows[r][i], r === 0 ? 2.12 : 1.52, 1.55, rows[r][j], r === 0 ? 2.12 : 1.52, 1.55, 'ub', false);
    }
  }
  addBox({ title: tx('鲲鹏 950 B', 'Kunpeng 950 B'), label: 'CPU', x: 3.7, y: 1.85, z: 1.35, w: 0.68, h: 0.34, d: 0.46, color: C.cpu, kind: 'cpu',
    blurb: tx('同一 PC16 节点上的第二颗鲲鹏 950。', 'The second Kunpeng 950 on the same PC16 node.') });
  addCallout(0, 0.25, 2.44, rows[1][3], 1.38, 1.35);
  for (let i = 0; i < 8; i++) {
    addLink(-3.7, 1.85, 1.35, rows[0][i], 2.12, 1.35, 'ub', i === 0);
    addLink(3.7, 1.85, 1.35, rows[1][i], 1.52, 1.35, 'ub', false);
  }
  addTag(tx('H2D 50GB/s', 'H2D 50GB/s'), -4.4, 1.55, 1.35);

  const l1x = [];
  for (let i = 0; i < 4; i++) {
    const x = -2.25 + i * 1.5;
    l1x.push(x);
    addBox({ title: tx(`超平面 L1-${i + 1}`, `Superplane L1-${i + 1}`), label: `L1-${i + 1}`, x, y: 3.15, z: 0.1, w: 1.15, h: 0.32, d: 0.46, color: C.nvs, kind: 'l1',
      blurb: tx('PC16 超平面做到 128 卡，少一层 L2。出框约 400GB/s，高于 1D PoD 的 200GB/s。', 'The PC16 superplane reaches 128 cards and drops the L2 layer. Off-node bandwidth is about 400GB/s, higher than the 1D PoD 200GB/s.') });
  }
  for (let i = 0; i < 8; i++) {
    for (let c = 0; c < 4; c++) addLink(rows[0][i], 2.28, 1.35, l1x[c], 2.99, 0.1, 'ub', i === 2 && c === 1);
  }
  for (let i = 0; i < 8; i++) {
    for (let c = 0; c < 4; c++) {
      addPath([
        [rows[1][i], 1.38, 1.55],
        [rows[1][i], 1.22, 1.95],
        [l1x[c], 2.99, 0.1],
      ], 'ub', false);
    }
  }
  for (let c = 0; c < 4; c++) addLink(0, 1.12, -0.15, l1x[c], 2.99, 0.1, 'ub', false);
  addTag(tx('出框 400GB/s', 'Off-node 400GB/s'), 3.15, 3.45, 0.2);

  addBox({ title: tx('UBG 接入', 'UBG access'), label: 'UBG', x: -2.4, y: 1.18, z: 2.4, w: 1.2, h: 0.22, d: 0.3, color: C.param, kind: 'nic',
    blurb: tx('PC16 参数面走 UBG，约 50GB/s，高于 PoD 的 25GB/s RoCE，但集群规模更小。', 'The PC16 parameter plane uses UBG at about 50GB/s, higher than the PoD 25GB/s RoCE, with a smaller cluster scale.') });
  addBox({ title: tx('参数面 TOR', 'Parameter-plane TOR'), label: 'UBG TOR', x: -1.7, y: 4.55, z: 0.55, w: 1.4, h: 0.34, d: 0.46, color: C.param, kind: 'leaf',
    blurb: tx('PC16 参数面 TOR。形态比对材料写集群约 16K。', 'PC16 parameter-plane TOR. The form-factor comparison puts cluster scale at about 16K.') });
  addBox({ title: tx('参数面 Spine', 'Parameter-plane spine'), label: 'Spine', x: 0.2, y: 4.55, z: 0.55, w: 1.3, h: 0.34, d: 0.46, color: C.param, kind: 'spine',
    blurb: tx('PC16 参数面 Spine，两层组网。', 'PC16 parameter-plane spine, a two-layer fabric.') });
  addBox({ title: tx('另一超节点', 'Other SuperPoD'), label: tx('超节点 B', 'SuperPoD B'), x: 2.0, y: 4.55, z: 0.45, w: 1.3, h: 0.34, d: 0.46, color: C.peer, kind: 'peer',
    blurb: tx('另一个 PC16 超节点。跨超节点走 UBG 参数面。', 'Another PC16 SuperPoD. Cross-SuperPoD traffic uses the UBG parameter plane.') });
  addLink(rows[0][3], 2.12, 1.45, -2.4, 1.28, 2.4, 'ub', true);
  addLink(-2.4, 1.28, 2.4, -1.7, 4.38, 0.55, 'roce', true);
  addLink(-1.0, 4.55, 0.55, -0.45, 4.55, 0.55, 'roce', true);
  addLink(0.85, 4.55, 0.55, 1.35, 4.55, 0.45, 'roce', false);
  addTag(tx('参数面 50GB/s', 'Param 50GB/s'), -3.55, 1.18, 2.55);

  addBox({ title: 'SDI / DCN', label: 'DCN', x: 2.5, y: 1.18, z: 2.4, w: 1.05, h: 0.22, d: 0.3, color: C.eth, kind: 'eth',
    blurb: tx('DCN 网卡约 2×200Gbps，走存储和业务，不进入超平面。', 'The DCN NIC is about 2×200Gbps for storage and service traffic, and does not enter the superplane.') });
  addLink(-3.7, 1.7, 1.5, 2.5, 1.28, 2.4, 'eth', false);
  drawA5SidePlanes(api, 2.5, 1.28, 2.4, { x: 3.7, y: 1.85, z: 1.35 }, 'pc16');
}

function drawGb300({ addBox, addLink, addTag }) {
  addTag(tx('超芯片', 'Superchip'), -4.4, 1.45, 1.2);
  addTag(tx('机柜内', 'In-rack'), -4.45, 3.85, -0.05);
  addTag(tx('机柜间', 'Between racks'), -4.4, 5.25, 0.2);
  addBox({ title: tx('其余计算托盘', 'Other compute trays'), label: '', x: 0, y: 1.2, z: 0.35, w: 6.6, h: 0.18, d: 0.7, color: C.tray, kind: 'tray',
    blurb: tx('机柜里一共 18 个计算托盘。前面这一层是其中一个，后面这块代表其余 17 个。', 'The rack has 18 compute trays. The front layer is one of them; the slab behind stands for the other 17.') });

  const chips = [
    { title: 'Grace A', label: 'Grace', x: -3.15, kind: 'cpu', color: C.cpu, blurb: tx('第一颗 GB300 超级芯片上的 Grace。CPU 0 用 C2C 连 GPU 0 和 GPU 1。', 'Grace on the first GB300 superchip. CPU 0 uses C2C to GPU 0 and GPU 1.') },
    { title: 'B300 A0', label: 'B300', x: -1.9, kind: 'gpu', color: C.gpu, blurb: tx('B300，单卡 288GB。托盘 4 卡合计 1152GB。机柜内 18 条 NVLink 5，双向 1.8 TB/s。', 'B300, 288GB per card. Four cards in a tray total 1152GB. In-rack it has 18 NVLink 5 links, 1.8 TB/s bidirectional.') },
    { title: 'B300 A1', label: 'B300', x: -0.7, kind: 'gpu', color: C.gpu, blurb: tx('同一颗超级芯片上的第二颗 B300。', 'The second B300 on the same superchip.') },
    { title: 'Grace B', label: 'Grace', x: 0.7, kind: 'cpu', color: C.cpu, blurb: tx('第二颗超级芯片的 Grace。两颗超级芯片之间走 NVLink-C2C，整个托盘是一个操作系统。', 'Grace on the second superchip. The two superchips use NVLink-C2C, and the whole tray is one operating system.') },
    { title: 'B300 B0', label: 'B300', x: 1.9, kind: 'gpu', color: C.gpu, blurb: tx('第二颗超级芯片的 B300。柜间计算由对应的 ConnectX-8 进入 Quantum-X800。', 'B300 on the second superchip. Inter-rack compute leaves through the matching ConnectX-8 onto Quantum-X800.') },
    { title: 'B300 B1', label: 'B300', x: 3.15, kind: 'gpu', color: C.gpu, blurb: tx('托盘内第四颗 B300。四颗 GPU 一起进入同一个 72 卡 NVLink 域。', 'The fourth B300 in the tray. All four GPUs enter the same 72-GPU NVLink domain.') },
  ];
  const gpuX = [];
  for (const chip of chips) {
    addBox({ title: chip.title, label: chip.label, x: chip.x, y: 1.55, z: 1.55, w: 0.78, h: 0.4, d: 0.58, color: chip.color, kind: chip.kind, blurb: chip.blurb });
    if (chip.kind === 'gpu') gpuX.push(chip.x);
  }
  addLink(-3.15, 1.55, 1.55, -1.9, 1.55, 1.55, 'c2c', true);
  addLink(-3.15, 1.7, 1.55, -0.7, 1.7, 1.55, 'c2c', false);
  addLink(0.7, 1.55, 1.55, 1.9, 1.55, 1.55, 'c2c', false);
  addLink(0.7, 1.7, 1.55, 3.15, 1.7, 1.55, 'c2c', false);
  addLink(-3.15, 1.4, 1.55, 0.7, 1.4, 1.55, 'c2c', false);

  const swx = [];
  for (let i = 0; i < 9; i++) {
    const x = -3.6 + i * 0.9;
    swx.push(x);
    addBox({ title: tx(`交换托盘 ${i + 1}`, `Switch tray ${i + 1}`), label: i === 4 ? 'NVSwitch' : (i === 0 || i === 8 ? `${i + 1}` : ''), x, y: 3.2, z: 0.05, w: 0.62, h: 0.32, d: 0.48, color: C.nvs, kind: 'nvs',
      blurb: tx('一个 NVLink 交换托盘里有 2 颗交换芯片。9 个托盘共 18 颗。每颗 B300 向每一颗交换芯片各出 1 条 NVLink 5。', 'One NVLink switch tray holds 2 switch chips. Nine trays hold 18. Each B300 sends one NVLink 5 link to every switch chip.') });
  }
  for (const x of gpuX) {
    for (let s = 0; s < swx.length; s++) addLink(x, 1.75, 1.55, swx[s], 3.04, 0.05, 'nvlink', x === gpuX[0] && s === 4);
  }
  addLink(0, 1.29, 0.35, swx[2], 3.04, 0.05, 'nvlink', false);
  addLink(0, 1.29, 0.35, swx[6], 3.04, 0.05, 'nvlink', false);

  gpuX.forEach((x, i) => {
    addBox({ title: `CX-8 · GPU ${i}`, label: i === 0 ? 'CX-8' : '', x, y: 1.05, z: 2.55, w: 0.4, h: 0.22, d: 0.28, color: C.nic, kind: 'nic', labelDy: -0.28, labelDz: 0.2,
      blurb: tx('计算托盘 4 个 ConnectX-8，每颗 GPU 对应一个 800G 口。两颗 Grace 各接一对 ConnectX-8。', 'A compute tray has 4 ConnectX-8 cards, one 800G port per GPU. Each Grace attaches a pair of ConnectX-8 cards.') });
    addLink(i < 2 ? -3.15 : 0.7, 1.4, 1.7, x, 1.16, 2.4, 'pcie', i === 0);
  });

  addBox({ title: tx('Q3400 叶子', 'Q3400 leaf'), label: tx('计算叶子', 'Compute leaf'), x: -0.3, y: 4.7, z: 1.2, w: 3.6, h: 0.36, d: 0.58, color: C.ib, kind: 'leaf',
    blurb: tx('柜间计算网是 Quantum-X800 Q3400，按 rail 对齐。一个 SU 是 8 个机柜。同一 rail 一跳，跨 rail 走 Spine。', 'Inter-rack compute uses Quantum-X800 Q3400, rail-aligned. One SU is 8 racks. Same-rail traffic is one hop; cross-rail traffic goes through the spine.') });
  gpuX.forEach((x, i) => addLink(x, 1.16, 2.55, -0.3 + (i - 1.5) * 0.7, 4.52, 1.2, 'ib', i === 0));

  addBox({ title: 'Q3400 Spine', label: 'Spine', x: -1.9, y: 6.2, z: 0.25, w: 1.65, h: 0.4, d: 0.56, color: C.ib, kind: 'spine',
    blurb: tx('跨 rail、跨机柜的计算流量经过 Spine。柜内 GPU 互访走 NVLink 交换托盘。', 'Cross-rail and cross-rack compute traffic goes through the spine. In-rack GPU traffic uses the NVLink switch trays.') });
  addLink(-0.3, 4.88, 1.2, -1.9, 6.0, 0.25, 'ib', true);

  addBox({ title: tx('另一机柜', 'Other rack'), label: tx('机柜 B', 'Rack B'), x: 3.45, y: 4.7, z: 2.35, w: 1.2, h: 0.6, d: 0.6, color: C.peer, kind: 'peer',
    blurb: tx('第二个 GB300 NVL72。两个机柜不在同一个 NVLink 域里，计算流量改走 InfiniBand。', 'A second GB300 NVL72. The two racks are not in the same NVLink domain, so compute traffic uses InfiniBand.') });
  addLink(1.5, 4.7, 1.2, 2.85, 4.7, 2.35, 'ib', true);

  addBox({ title: 'BlueField-3', label: 'BF3', x: 0, y: 1.05, z: 2.55, w: 0.7, h: 0.22, d: 0.28, color: C.eth, kind: 'bf', labelDy: -0.28,
    blurb: tx('本托盘的 BlueField-3，2×400Gb/s，走存储和带内管理。', 'This tray’s BlueField-3 runs at 2×400Gb/s for storage and in-band management.') });
  addBox({ title: 'SN5600', label: 'SN5600', x: 1.15, y: 6.2, z: 0.15, w: 1.7, h: 0.38, d: 0.52, color: C.eth, kind: 'eth',
    blurb: tx('存储和带内管理走 Spectrum-4 SN5600。它不承载 72 卡 NVLink 域里的 GPU 互访。', 'Storage and in-band management use Spectrum-4 SN5600. It does not carry GPU traffic inside the 72-GPU NVLink domain.') });
  addLink(0.7, 1.55, 1.7, 0, 1.16, 2.4, 'pcie', false);
  addLink(0, 1.16, 2.55, 1.15, 6.01, 0.15, 'eth', false);
}

function linkColor(kind) {
  if (kind === 'nvlink') return 0x76b900;
  if (kind === 'c2c' || kind === 'd2d') return 0xd6e86a;
  if (kind === 'ub') return 0x3ad0d8;
  if (kind === 'ib' || kind === 'roce') return 0xff8a2a;
  if (kind === 'eth') return 0xc4a0ff;
  if (kind === 'mem') return 0xd46a86;
  return 0xb7c0c8;
}

function traceColor(kind) {
  if (kind === 'mem') return 0xf2b6c6;
  if (kind === 'd2d') return 0xd6e86a;
  if (kind === 'nvlink') return 0x76b900;
  if (kind === 'ub') return 0x3ad0d8;
  return 0xc5d0c0;
}

function makeApi(root, links, materials) {
  const labels = [];
  function material(hex) {
    const m = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.46, metalness: 0.12 });
    materials.push(m);
    return m;
  }
  function addBox(spec) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(spec.w, spec.h, spec.d), material(spec.color));
    mesh.position.set(spec.x, spec.y, spec.z);
    mesh.userData = { title: spec.title, blurb: spec.blurb, kind: spec.kind };
    const edgeMat = new THREE.LineBasicMaterial({ color: 0xe7f0e2, transparent: true, opacity: 0.42 });
    materials.push(edgeMat);
    mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry), edgeMat));
    root.add(mesh);
    if (spec.label) labels.push({ text: spec.label, pos: new THREE.Vector3(spec.x, spec.y + (spec.labelDy ?? spec.h / 2 + 0.16), spec.z + (spec.labelDz ?? 0)), kind: spec.kind });
    return mesh;
  }
  function addPath(coords, kind, flow) {
    const points = coords.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
    const mat = new THREE.LineBasicMaterial({ color: linkColor(kind), transparent: true, opacity: kind === 'nvlink' || kind === 'ub' ? 0.62 : 0.92 });
    materials.push(mat);
    root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), mat));
    links.push({ a: points[0], b: points[points.length - 1], points, kind, flow: !!flow });
  }
  function addLink(ax, ay, az, bx, by, bz, kind, flow) {
    addPath([[ax, ay, az], [bx, by, bz]], kind, flow);
  }
  function addTrace(ax, ay, az, bx, by, bz, kind) {
    const a = new THREE.Vector3(ax, ay, az);
    const b = new THREE.Vector3(bx, by, bz);
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    if (len < 1e-4) return;
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(len, 0.05, kind === 'mem' ? 0.2 : 0.09),
      new THREE.MeshStandardMaterial({ color: traceColor(kind), roughness: 0.38, metalness: 0.08, emissive: traceColor(kind), emissiveIntensity: 0.18 }),
    );
    materials.push(mesh.material);
    mesh.position.copy(a).add(b).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir.normalize());
    root.add(mesh);
  }
  function addCallout(ax, ay, az, bx, by, bz) {
    const a = new THREE.Vector3(ax, ay, az);
    const b = new THREE.Vector3(bx, by, bz);
    const mat = new THREE.LineDashedMaterial({ color: 0xc5d0c0, dashSize: 0.14, gapSize: 0.09, transparent: true, opacity: 0.78 });
    materials.push(mat);
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, b]), mat);
    line.computeLineDistances();
    root.add(line);
  }
  function addTag(text, x, y, z) {
    labels.push({ text, pos: new THREE.Vector3(x, y, z), kind: 'band' });
  }
  return { addBox, addLink, addPath, addTag, addTrace, addCallout, labels };
}

export function systemList() {
  return Object.entries(SYSTEMS).map(([id, sys]) => ({
    id,
    name: loc(sys.name),
    short: loc(sys.short),
    tagline: loc(sys.tagline),
  }));
}

export function buildSystem(id, opts = {}) {
  const sys = SYSTEMS[id] || SYSTEMS['hgx-h100'];
  const root = new THREE.Group();
  const links = [];
  const materials = [];
  const api = makeApi(root, links, materials);
  sys.draw(api, opts);
  const scale = String(opts.scale || '1024') === '64' ? 64 : 1024;
  const tagline = id === 'a5-950'
    ? (scale === 64
      ? tx('单柜 64 NPU · 柜内交换板闭环', 'Single rack · 64 NPU · in-rack switch boards')
      : tx('1024 NPU · 柜内交换板 · 柜间 L2', '1024 NPU · in-rack switch boards · L2 between racks'))
    : loc(sys.tagline);
  return {
    id,
    root,
    links,
    labels: api.labels,
    materials,
    name: loc(sys.name),
    short: loc(sys.short),
    tagline,
    summary: loc(sys.summary),
    sources: loc(sys.sources),
    notes: loc(sys.notes),
    scale: id === 'a5-950' ? String(scale) : '',
  };
}
