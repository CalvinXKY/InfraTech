import * as THREE from 'three';
import { getLang, tx } from './i18n.js?v=36';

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
    tagline: { zh: '64 NPU · 柜内灵衢 · 柜间 L1/L2', en: '64 NPU · in-rack Lingqu · L1/L2 between racks' },
    summary: { zh: '一台 A5 计算柜：卡内是 950DT 的 AI Die、IO Die 和片上内存，柜内 8 个计算节点经正交灵衢全电互联，多柜时由柜内 L1 刀片上到灵衢互联柜的 L2。跨超节点的参数面改走 RoCE。', en: 'One A5 compute rack: the package holds 950DT AI dies, IO dies, and on-package memory. Eight compute nodes inside the rack use orthogonal all-electrical Lingqu. Multi-rack systems go from in-rack L1 blades to L2 in the Lingqu interconnect racks. Cross-SuperPoD parameter traffic uses RoCE.' },
    sources: [
      { title: { zh: 'A5 超节点介绍', en: 'A5 SuperPoD introduction' }, url: 'https://support.huaweicloud.com/resmgmt-modelarts/resmgmt-a5_0002.html', note: { zh: '950DT 合封 2 个 AI Die、2 个 IO Die、4 个片上内存模块，96GB、4TB/s。单柜 16 个鲲鹏 950 加 64 个 950DT，柜内全电互联，OD 正交架构。', en: '950DT packages 2 AI dies, 2 IO dies, and 4 on-package memory modules, 96GB and 4TB/s. One rack has 16 Kunpeng 950 CPUs and 64 950DT chips, all-electrical in-rack interconnect, and an OD orthogonal layout.' } },
      { title: { zh: 'A5 的组网拓扑', en: 'A5 networking topology' }, url: 'https://support.huaweicloud.com/resmgmt-modelarts/resmgmt-a5_0003.html', note: { zh: '每柜 64 组 NPU、4 块灵衢互联刀片，每块 32 口，共 128 个 800G，分成 8 个平面。单柜 64 卡时流量留在柜内 L1。1024 卡是 16 个计算柜加 2 个灵衢互联柜。', en: 'Each rack has 64 NPU groups and 4 Lingqu interconnect blades, 32 ports each, 128×800G in 8 planes. A single 64-card rack keeps traffic on in-rack L1. 1024 cards use 16 compute racks plus 2 Lingqu interconnect racks.' } },
      { title: { zh: '昇腾 950 NPU 架构白皮书', en: 'Ascend 950 NPU architecture white paper' }, url: 'https://public-download.obs.cn-east-2.myhuaweicloud.com/ascend/%E6%98%87%E8%85%BE950%20NPU%E6%9E%B6%E6%9E%84%E7%99%BD%E7%9A%AE%E4%B9%A6.pdf#page=14', note: { zh: '左右 IO Die、中间两颗 AI Die，片上内存经 Memory Interface 挂在 AI Die 上下。Die 之间走 D2D Clink。18 个 UB 端口，双向 2016GB/s。单颗 IO Die 内 9 个端口可转发。950 之间有直连，各卡再上到 Switch。', en: 'IO dies on the sides, two AI dies in the middle, on-package memory above and below each AI die through Memory Interface. Dies connect with D2D Clink. 18 UB ports, 2016GB/s bidirectional. One IO die can forward among 9 ports. 950 chips have direct links, and each chip also uplinks to switches.' } },
      { title: { zh: 'LightCounting · Atlas 950 SuperPoD', en: 'LightCounting · Atlas 950 SuperPoD' }, url: 'https://www.lightcounting.com/newsletter/en/july-2026-atlas-950-superpod-achieves-all-optical-interconnection-with-superior-cost-and-power-efficiency-450', note: { zh: '每个计算托盘内 8 颗 NPU 用电链路 Mesh 互联，柜内 8 个托盘再经正交背板 Clos 互联。', en: '8 NPUs in each compute tray mesh over electrical links, and the 8 trays in a rack then Clos-connect through the orthogonal backplane.' } },
    ],
    notes: [
      { zh: '每柜 8 个计算节点、64 组 NPU、16 个鲲鹏。图上按每节点 8 卡、2 颗 CPU 画出。', en: 'Each rack has 8 compute nodes, 64 NPU groups, and 16 Kunpeng CPUs. The drawing uses 8 cards and 2 CPUs per node.' },
      { zh: '计算柜内有互联芯片、8 个 NPU、8 个 CPU、4 块 L1 刀片和 2 台 IO 转换刀片。图上按一个节点展开 8 卡和 2 颗 CPU，其余 7 个节点收到后面。每颗 NPU 画到 4 组互联芯片，进入柜内灵衢。', en: 'The compute rack has fabric chips, 8 NPUs, 8 CPUs, 4 L1 blades, and 2 IO conversion blades. The drawing expands one node as 8 cards and 2 CPUs and collapses the other 7 nodes behind it. Each NPU is drawn to 4 fabric-chip groups and enters the in-rack Lingqu.' },
      { zh: '一柜画成 8 个 NPU 和 8 个 CPU。单柜 16 个鲲鹏、64 个 950DT。展开的那个节点按 8 卡加 2 颗 CPU 画。上半部是 NPU 接到 L1 刀片上的 2、8、8、2 互联芯片，再出柜到 L2。下半部是 CPU 接到两侧各 2 颗互联芯片，以及两台 IO 转换刀片上的 UB 网卡，再出参数面。', en: 'One rack is drawn as 8 NPUs and 8 CPUs. Each rack has 16 Kunpeng CPUs and 64 950DT chips. The expanded node is drawn as 8 cards plus 2 CPUs. The upper half takes NPUs to the 2, 8, 8, 2 fabric chips on the L1 blades, then off-rack to L2. The lower half takes CPUs to two fabric chips on each side and to the UB NICs on the two IO conversion blades, then out to the parameter plane.' },
      { zh: '950 之间有直连，各卡再上到 Switch。计算托盘内 8 卡 Mesh。图上 8 卡之间按 Mesh 画出，每对卡一条线，同时每颗 NPU 再扇入 L1 侧互联芯片。', en: '950 chips have direct links, and each chip also uplinks to switches. An 8-card mesh sits inside a compute tray. The drawing shows a mesh among the 8 cards, one line per pair, and also fans each NPU into the L1-side fabric chips.' },
      { zh: '存储面是计算节点的 2×200GE，接到存储 Leaf。业务面和带外也从计算节点出去。', en: 'Storage uses 2×200GE from each compute node to storage leaves. Service and out-of-band also leave from the compute node.' },
      { zh: '跨超节点的参数面走灵衢 IO 转换刀片，出 RoCE。', en: 'The cross-SuperPoD parameter plane leaves through Lingqu IO conversion blades over RoCE.' },
      { zh: '1024 卡用 2 个灵衢互联柜，每柜 8 台 L2、每台 128 口。图上画出互联柜这一侧的 L2。', en: '1024 cards use 2 Lingqu interconnect racks, 8 L2 devices per rack, 128 ports each. The drawing shows L2 on the interconnect-rack side.' },
      { zh: '950DT 片上内存 96GB、4TB/s。', en: '950DT on-package memory is 96GB at 4TB/s.' },
      { zh: '参数面每柜出 16 或 32 个 800G RoCE 口。每台 IO 转换刀片 8 个 UB 网卡。存储面每节点 2×200GE，两个口分别接两台 Leaf。业务面默认每节点 2×25GE，接到两台接入交换机。带外是 GE 交换机。', en: 'The parameter plane leaves each rack through 16 or 32 800G RoCE ports. Each IO conversion blade has 8 UB NICs. Storage uses 2×200GE per node, one port to each of two leaves. The service plane defaults to 2×25GE per node into two access switches. Out-of-band uses a GE switch.' },
      { zh: '每块 L1 刀片承担 2 个平面，每个平面接两台 L2。图上把平面 1 画在 L1-1，这块刀片的另一个平面和其他刀片一起收到「其余平面 L2」。', en: 'Each L1 blade carries 2 planes, and each plane attaches to two L2 devices. The drawing places plane 1 on L1-1; the other plane on that blade and the other blades collapse into “other-plane L2”.' },
    ],
    draw(api) { drawA5(api); },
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

function drawA5({ addBox, addLink, addTag, addTrace, addCallout }) {
  addTag(tx('卡内', 'On-package'), -4.4, 0.28, 2.7);
  addTag(tx('柜内', 'In-rack'), -4.45, 2.55, 0.2);
  addTag(tx('柜间', 'Between racks'), -4.4, 5.15, 0.15);

  addBox({ title: tx('950DT 封装', '950DT package'), label: '950DT', x: 0, y: 0.18, z: 3.15, w: 3.7, h: 0.14, d: 1.42, color: C.board, kind: 'board',
    blurb: tx('展开的是一颗昇腾 950DT。从左到右是 IO Die、AI Die、AI Die、IO Die，片上内存挂在两颗 AI Die 的上下两侧。基板上的短条是 D2D 和 Memory Interface，用来说明卡内结构。虚线指向上面被展开的那颗 NPU。', 'This expands one Ascend 950DT. From left to right: IO Die, AI Die, AI Die, IO Die, with on-package memory above and below the two AI dies. Short bars on the substrate are D2D and Memory Interface, used to explain on-package structure. The dashed line points to the NPU being expanded above.') });
  addBox({ title: 'IO Die 0', label: 'IO', x: -1.48, y: 0.4, z: 3.15, w: 0.42, h: 0.16, d: 0.4, color: C.nvs, kind: 'io',
    blurb: tx('左侧 IO Die。上面有 HiLink、UB 控制器和 PCIe 控制器。它经 D2D 连到左侧 AI Die，对外出 9 个 x4 端口。', 'Left IO die. It holds HiLink, the UB controller, and the PCIe controller. It connects over D2D to the left AI die and exposes 9 x4 ports.') });
  addBox({ title: 'AI Die 0', label: 'AI', x: -0.52, y: 0.4, z: 3.15, w: 0.5, h: 0.16, d: 0.42, color: C.die, kind: 'die',
    blurb: tx('左侧 AI Die，负责计算。它经 D2D 连左侧 IO Die 和右侧 AI Die，并经 Memory Interface 接自己的两块片上内存。', 'Left AI die, used for compute. It connects over D2D to the left IO die and the right AI die, and over Memory Interface to its two on-package memory modules.') });
  addBox({ title: 'AI Die 1', label: 'AI', x: 0.52, y: 0.4, z: 3.15, w: 0.5, h: 0.16, d: 0.42, color: C.die, kind: 'die',
    blurb: tx('右侧 AI Die，和左侧对称。两颗 AI Die 之间走 D2D Clink，软件看到统一地址空间。', 'Right AI die, symmetric with the left. The two AI dies use D2D Clink, and software sees one address space.') });
  addBox({ title: 'IO Die 1', label: 'IO', x: 1.48, y: 0.4, z: 3.15, w: 0.42, h: 0.16, d: 0.4, color: C.nvs, kind: 'io',
    blurb: tx('右侧 IO Die。整芯片 18 个 UB 端口，双向合计 2016GB/s。单颗 IO Die 内 9 个端口可以转发，转发流量不必进入计算 Die。', 'Right IO die. The chip has 18 UB ports, 2016GB/s bidirectional. One IO die can forward among its 9 ports without entering the compute die.') });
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

  addBox({ title: tx('其余计算节点', 'Other compute nodes'), label: '', x: 0, y: 1.12, z: 0.28, w: 6.4, h: 0.16, d: 0.5, color: C.tray, kind: 'tray',
    blurb: tx('一柜 8 个计算节点。前面这一排是其中一个，后面这块代表其余 7 个，同样接入柜内互联芯片。', 'One rack has 8 compute nodes. The front row is one of them; the slab behind stands for the other 7, which also attach the in-rack fabric chips.') });

  addBox({ title: tx('鲲鹏 950 A', 'Kunpeng 950 A'), label: 'CPU', x: -3.55, y: 1.72, z: 1.35, w: 0.7, h: 0.36, d: 0.5, color: C.cpu, kind: 'cpu',
    blurb: tx('单柜 16 个鲲鹏 950、8 个计算节点。图上按每节点 2 颗 CPU 画出。CPU 与 NPU 走柜内灵衢，存储面和业务面也从计算节点出去。', 'One rack has 16 Kunpeng 950 CPUs and 8 compute nodes. The drawing uses 2 CPUs per node. CPU and NPU traffic uses in-rack Lingqu; storage and service planes also leave from the compute node.') });
  const nx = [];
  for (let i = 0; i < 8; i++) {
    const x = -2.55 + i * 0.72;
    nx.push(x);
    addBox({ title: `NPU ${i}`, label: `N${i}`, x, y: 1.72, z: 1.35, w: 0.58, h: 0.36, d: 0.48, color: C.gpu, kind: 'gpu',
      blurb: tx(`计算节点内的第 ${i} 颗 950DT。节点内与其他 950 直连，再扇入柜内互联芯片，然后上到 L1 刀片。`, `950DT number ${i} in the compute node. Inside the node it links directly to the other 950 chips, then fans into the in-rack fabric chips and up to the L1 blades.`) });
  }
  addBox({ title: tx('鲲鹏 950 B', 'Kunpeng 950 B'), label: 'CPU', x: 3.5, y: 1.72, z: 1.35, w: 0.7, h: 0.36, d: 0.5, color: C.cpu, kind: 'cpu',
    blurb: tx('同一计算节点上的第二颗鲲鹏 950。', 'The second Kunpeng 950 on the same compute node.') });
  addCallout(0, 0.25, 2.44, nx[3], 1.54, 1.35);
  for (let i = 0; i < 8; i++) {
    for (let j = i + 1; j < 8; j++) addLink(nx[i], 1.72, 1.60, nx[j], 1.72, 1.60, 'ub', false);
  }

  const chipX = [-2.35, -0.8, 0.8, 2.35];
  const chipLabel = [tx('2 芯', '2 chips'), tx('8 芯', '8 chips'), tx('8 芯', '8 chips'), tx('2 芯', '2 chips')];
  chipX.forEach((x, i) => {
    addBox({ title: tx(`互联芯片 ${i + 1}`, `Fabric chip group ${i + 1}`), label: chipLabel[i], x, y: 2.28, z: 0.45, w: 1.15, h: 0.24, d: 0.4, color: C.nvs, kind: 'fabric',
      blurb: tx('L1 刀片上的互联芯片分成 2、8、8、2 四组。NPU 先接到这些芯片，再上到灵衢互联刀片。', 'The L1-blade fabric chips form four groups of 2, 8, 8, and 2. NPUs attach these chips first, then rise to the Lingqu interconnect blades.') });
  });
  for (let i = 0; i < 8; i++) {
    for (let c = 0; c < 4; c++) addLink(nx[i], 1.9, 1.35, chipX[c], 2.16, 0.45, 'ub', i === 2 && c === 1);
  }
  for (let c = 0; c < 4; c++) addLink(0, 1.2, 0.28, chipX[c], 2.16, 0.45, 'ub', false);

  addBox({ title: tx('IO 侧互联芯片 A', 'IO-side fabric chips A'), label: tx('2 芯', '2 chips'), x: -2.35, y: 1.18, z: 2.18, w: 0.85, h: 0.18, d: 0.28, color: C.nvs, kind: 'fabric', labelDy: -0.22,
    blurb: tx('计算柜下半部左侧 2 颗互联芯片。CPU 接到这一侧，再进入灵衢 IO 转换刀片。', 'Two fabric chips on the lower-left of the compute rack. CPUs attach this side, then enter the Lingqu IO conversion blades.') });
  addBox({ title: tx('UB 网卡 A', 'UB NIC A'), label: tx('UB 网卡', 'UB NIC'), x: -0.8, y: 1.18, z: 2.18, w: 0.95, h: 0.18, d: 0.28, color: C.nic, kind: 'nic', labelDy: -0.22,
    blurb: tx('灵衢 IO 转换刀片 1 上的 UB 网卡。每台刀片 8 个 UB 网卡，图上收成一块。', 'UB NICs on Lingqu IO conversion blade 1. Each blade has 8 UB NICs; the drawing collapses them into one box.') });
  addBox({ title: tx('UB 网卡 B', 'UB NIC B'), label: tx('UB 网卡', 'UB NIC'), x: 0.8, y: 1.18, z: 2.18, w: 0.95, h: 0.18, d: 0.28, color: C.nic, kind: 'nic', labelDy: -0.22,
    blurb: tx('灵衢 IO 转换刀片 2 上的 UB 网卡。参数面从这里转成 RoCE 出柜。', 'UB NICs on Lingqu IO conversion blade 2. The parameter plane converts to RoCE here and leaves the rack.') });
  addBox({ title: tx('IO 侧互联芯片 B', 'IO-side fabric chips B'), label: tx('2 芯', '2 chips'), x: 2.35, y: 1.18, z: 2.18, w: 0.85, h: 0.18, d: 0.28, color: C.nvs, kind: 'fabric', labelDy: -0.22,
    blurb: tx('计算柜下半部右侧 2 颗互联芯片。CPU 接到这一侧。', 'Two fabric chips on the lower-right of the compute rack. CPUs attach this side.') });
  addLink(-3.55, 1.54, 1.5, -2.35, 1.18, 2.18, 'ub', false);
  addLink(-3.55, 1.54, 1.5, -0.8, 1.18, 2.18, 'ub', false);
  addLink(3.5, 1.54, 1.5, 2.35, 1.18, 2.18, 'ub', false);
  addLink(3.5, 1.54, 1.5, 0.8, 1.18, 2.18, 'ub', false);
  addLink(-2.35, 1.18, 2.18, -0.8, 1.18, 2.18, 'ub', false);
  addLink(2.35, 1.18, 2.18, 0.8, 1.18, 2.18, 'ub', false);
  addLink(0, 1.2, 0.28, -2.35, 1.18, 2.18, 'ub', false);
  addLink(0, 1.2, 0.28, 2.35, 1.18, 2.18, 'ub', false);

  const l1x = [];
  for (let i = 0; i < 4; i++) {
    const x = -2.25 + i * 1.5;
    l1x.push(x);
    addBox({ title: tx(`灵衢互联刀片 ${i + 1}`, `Lingqu interconnect blade ${i + 1}`), label: `L1-${i + 1}`, x, y: 3.2, z: 0.05, w: 1.15, h: 0.32, d: 0.46, color: C.nvs, kind: 'l1',
      blurb: tx('计算柜内的 L1。每柜 4 块，每块 32 个接口，合计 128 个 800G 口，分成 8 个平面，每块刀片承担 2 个平面。单柜 64 卡时流量留在柜内 L1。', 'L1 inside the compute rack. Each rack has 4 blades, 32 ports each, 128×800G ports in 8 planes, 2 planes per blade. A single 64-card rack keeps traffic on in-rack L1.') });
    addLink(chipX[i], 2.4, 0.45, x, 3.04, 0.05, 'ub', i === 1);
  }

  addBox({ title: tx('灵衢 IO 转换刀片 A', 'Lingqu IO conversion blade A'), label: tx('IO 刀片', 'IO blade'), x: -3.15, y: 1.02, z: 2.62, w: 1.15, h: 0.22, d: 0.3, color: C.nic, kind: 'io', labelDy: -0.26,
    blurb: tx('每柜 2 台灵衢 IO 转换刀片，把 UB 转成 RoCE。刀片上有 UB 网卡和 16 个光模块。每台 8 个 UB 网卡。', 'Each rack has 2 Lingqu IO conversion blades that convert UB to RoCE. The blade has UB NICs and 16 optical modules. Each blade has 8 UB NICs.') });
  addBox({ title: tx('灵衢 IO 转换刀片 B', 'Lingqu IO conversion blade B'), label: tx('IO 刀片', 'IO blade'), x: 3.15, y: 1.02, z: 2.62, w: 1.15, h: 0.22, d: 0.3, color: C.nic, kind: 'io', labelDy: -0.26,
    blurb: tx('第二台 IO 转换刀片。参数面从这里出柜，和总线面的 L1/L2 不是同一张网。', 'The second IO conversion blade. The parameter plane leaves the rack here and is a different fabric from the L1/L2 bus plane.') });
  addLink(-0.8, 1.18, 2.3, -3.15, 1.13, 2.48, 'ub', false);
  addLink(0.8, 1.18, 2.3, 3.15, 1.13, 2.48, 'ub', true);
  addLink(-2.35, 1.18, 2.3, -3.15, 1.13, 2.48, 'ub', false);
  addLink(2.35, 1.18, 2.3, 3.15, 1.13, 2.48, 'ub', false);

  addBox({ title: tx('平面 1 · L2 A', 'Plane 1 · L2 A'), label: 'L2 A', x: -1.7, y: 4.55, z: 0.85, w: 1.35, h: 0.36, d: 0.5, color: 0x1aa6b8, kind: 'l2',
    blurb: tx('灵衢互联柜里的 L2，每台 128 口。一个平面接两台 L2。同一互联柜里的两台设备组成一个平面。光模块按 2+2 保护。', 'L2 in the Lingqu interconnect rack, 128 ports each. One plane attaches two L2 devices. Two devices in the same interconnect rack form one plane. Optical modules use 2+2 protection.') });
  addBox({ title: tx('平面 1 · L2 B', 'Plane 1 · L2 B'), label: 'L2 B', x: 0.15, y: 4.55, z: 0.85, w: 1.35, h: 0.36, d: 0.5, color: 0x1aa6b8, kind: 'l2',
    blurb: tx('平面 1 的第二台 L2。刀片端口和 L2 按奇偶口对应，相邻两口成对连接。', 'The second L2 of plane 1. Blade ports and L2 ports pair odd with even, and adjacent ports connect as a pair.') });
  addBox({ title: tx('其余平面 L2', 'Other-plane L2'), label: 'L2 ×14', x: 1.85, y: 4.55, z: 0.35, w: 1.25, h: 0.32, d: 0.46, color: 0x1aa6b8, kind: 'l2',
    blurb: tx('1024 卡一共 16 台 L2、8 个平面。这里收成一块，代表平面 2 到平面 8。', '1024 cards use 16 L2 devices and 8 planes. This box collapses planes 2 through 8.') });
  addLink(l1x[0], 3.36, 0.05, -1.7, 4.37, 0.85, 'ub', true);
  addLink(l1x[0], 3.36, 0.05, 0.15, 4.37, 0.85, 'ub', false);
  addLink(l1x[0], 3.36, 0.05, 1.85, 4.39, 0.35, 'ub', false);
  for (let i = 1; i < 4; i++) addLink(l1x[i], 3.36, 0.05, 1.85, 4.39, 0.35, 'ub', false);

  addBox({ title: tx('计算柜 B', 'Compute rack B'), label: tx('计算柜 B', 'Compute rack B'), x: 3.45, y: 4.55, z: 2.15, w: 1.2, h: 0.55, d: 0.55, color: C.peer, kind: 'peer',
    blurb: tx('同一超节点里的另一台计算柜，同样 64 卡。各计算柜都经自己的 L1 上到同一组 L2。', 'Another compute rack in the same SuperPoD, also 64 cards. Every compute rack rises through its own L1 to the same L2 group.') });
  addLink(-1.7, 4.55, 1.1, 2.85, 4.55, 2.15, 'ub', false);
  addLink(0.15, 4.55, 1.1, 2.85, 4.55, 2.15, 'ub', true);
  addLink(1.85, 4.55, 0.58, 2.85, 4.55, 2.15, 'ub', false);

  addBox({ title: tx('参数面 Leaf', 'Parameter-plane leaf'), label: 'RoCE Leaf', x: -1.85, y: 6.05, z: 0.2, w: 1.55, h: 0.34, d: 0.48, color: C.ib, kind: 'leaf',
    blurb: tx('跨超节点的参数面。每柜出 16 或 32 个 800G RoCE 口，Leaf 上行不收敛。小规模可以只做一层。', 'Parameter plane across SuperPoDs. Each rack leaves through 16 or 32 800G RoCE ports, and leaf uplinks are non-converged. Small deployments can use one layer.') });
  addBox({ title: tx('参数面 Spine', 'Parameter-plane spine'), label: 'Spine', x: 0.05, y: 6.05, z: 0.2, w: 1.35, h: 0.34, d: 0.48, color: C.ib, kind: 'spine',
    blurb: tx('中大规模参数面用 Leaf-Spine，带宽 1:1。同一台 Leaf 到每台 Spine 的链路数相同。', 'Medium and large parameter planes use Leaf-Spine at 1:1 bandwidth. Each leaf has the same number of links to every spine.') });
  addBox({ title: tx('另一超节点', 'Other SuperPoD'), label: tx('超节点 B', 'SuperPoD B'), x: 1.85, y: 6.05, z: 0.15, w: 1.35, h: 0.34, d: 0.48, color: C.peer, kind: 'peer',
    blurb: tx('另一个超节点。它和本超节点之间的梯度同步走参数面，不进入对方的 1024 卡灵衢域。', 'Another SuperPoD. Gradient sync between SuperPoDs uses the parameter plane and does not enter the other 1024-card Lingqu domain.') });
  addLink(-3.15, 1.13, 2.62, -1.85, 5.88, 0.2, 'roce', true);
  addLink(3.15, 1.13, 2.62, -1.85, 5.88, 0.2, 'roce', false);
  addLink(3.45, 4.55, 2.15, -1.85, 5.88, 0.2, 'roce', false);
  addLink(-1.85, 6.05, 0.2, 0.05, 6.05, 0.2, 'roce', true);
  addLink(0.05, 6.05, 0.2, 1.85, 6.05, 0.15, 'roce', false);

  addBox({ title: tx('存储 Spine', 'Storage spine'), label: tx('存储 Spine', 'Storage spine'), x: -4.15, y: 6.52, z: 0.7, w: 1.05, h: 0.22, d: 0.3, color: C.ib, kind: 'spine',
    blurb: tx('存储面 Leaf 再上到存储区 Spine。', 'Storage-plane leaves rise to the storage-zone spine.') });
  addBox({ title: tx('存储 Leaf A', 'Storage leaf A'), label: tx('存储 A', 'Storage A'), x: -4.15, y: 6.16, z: 0.7, w: 0.92, h: 0.22, d: 0.3, color: C.ib, kind: 'eth',
    blurb: tx('每个计算节点的 2×200GE 分别接到两台存储 Leaf，Leaf 再上到 Spine，上下行 1:1。', 'Each compute node’s 2×200GE attaches to two storage leaves, then the leaves rise to the spine at 1:1 up and down.') });
  addBox({ title: tx('存储 Leaf B', 'Storage leaf B'), label: tx('存储 B', 'Storage B'), x: -4.15, y: 5.84, z: 0.7, w: 0.92, h: 0.22, d: 0.3, color: C.ib, kind: 'eth',
    blurb: tx('存储面的第二台 Leaf。计算节点的另一个 200GE 口接到这里。', 'The second storage-plane leaf. The compute node’s other 200GE port attaches here.') });
  addBox({ title: tx('业务汇聚', 'Service aggregation'), label: tx('汇聚', 'Agg'), x: -4.15, y: 5.5, z: 0.7, w: 0.92, h: 0.22, d: 0.3, color: C.eth, kind: 'eth',
    blurb: tx('业务面两台接入交换机再上到汇聚交换机。', 'The two service-plane access switches rise to the aggregation switch.') });
  addBox({ title: tx('业务接入 A', 'Service access A'), label: tx('业务 A', 'Service A'), x: -4.15, y: 5.18, z: 0.7, w: 0.92, h: 0.22, d: 0.3, color: C.eth, kind: 'eth',
    blurb: tx('业务面含带内管理。默认每节点 2×25GE，分别接到两台接入交换机，再汇聚。', 'The service plane includes in-band management. The default is 2×25GE per node, one port to each of two access switches, then aggregation.') });
  addBox({ title: tx('业务接入 B', 'Service access B'), label: tx('业务 B', 'Service B'), x: -4.15, y: 4.86, z: 0.7, w: 0.92, h: 0.22, d: 0.3, color: C.eth, kind: 'eth',
    blurb: tx('业务面的第二台接入交换机。', 'The second service-plane access switch.') });
  addBox({ title: tx('带外管理', 'Out-of-band management'), label: tx('带外', 'OOB'), x: -4.15, y: 4.52, z: 0.7, w: 0.92, h: 0.22, d: 0.3, color: C.eth, kind: 'eth',
    blurb: tx('带外管理面走 GE 交换机，承载设备管理流量。', 'The out-of-band plane uses a GE switch and carries device-management traffic.') });
  addLink(-3.55, 1.9, 1.35, -4.15, 6.05, 0.7, 'eth', false);
  addLink(-3.55, 1.9, 1.35, -4.15, 5.73, 0.7, 'eth', false);
  addLink(-4.15, 6.16, 0.7, -4.15, 6.41, 0.7, 'eth', false);
  addLink(-4.15, 5.84, 0.7, -4.15, 6.41, 0.7, 'eth', false);
  addLink(-3.55, 1.9, 1.35, -4.15, 5.07, 0.7, 'eth', false);
  addLink(-3.55, 1.9, 1.35, -4.15, 4.75, 0.7, 'eth', false);
  addLink(-4.15, 5.18, 0.7, -4.15, 5.39, 0.7, 'eth', false);
  addLink(-4.15, 4.86, 0.7, -4.15, 5.39, 0.7, 'eth', false);
  addLink(-3.55, 1.9, 1.35, -4.15, 4.41, 0.7, 'eth', false);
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
    { title: 'Grace B', label: 'Grace', x: 0.7, kind: 'cpu', color: C.cpu, blurb: tx('第二颗超级芯片的 Grace。两颗 CPU 之间是 CLink，整个托盘是一个操作系统。', 'Grace on the second superchip. The two CPUs use CLink, and the whole tray is one operating system.') },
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
  function addLink(ax, ay, az, bx, by, bz, kind, flow) {
    const a = new THREE.Vector3(ax, ay, az);
    const b = new THREE.Vector3(bx, by, bz);
    const mat = new THREE.LineBasicMaterial({ color: linkColor(kind), transparent: true, opacity: kind === 'nvlink' || kind === 'ub' ? 0.62 : 0.92 });
    materials.push(mat);
    root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, b]), mat));
    links.push({ a, b, kind, flow: !!flow });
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
  return { addBox, addLink, addTag, addTrace, addCallout, labels };
}

export function systemList() {
  return Object.entries(SYSTEMS).map(([id, sys]) => ({
    id,
    name: loc(sys.name),
    short: loc(sys.short),
    tagline: loc(sys.tagline),
  }));
}

export function buildSystem(id) {
  const sys = SYSTEMS[id] || SYSTEMS['hgx-h100'];
  const root = new THREE.Group();
  const links = [];
  const materials = [];
  const api = makeApi(root, links, materials);
  sys.draw(api);
  return {
    id,
    root,
    links,
    labels: api.labels,
    materials,
    name: loc(sys.name),
    short: loc(sys.short),
    tagline: loc(sys.tagline),
    summary: loc(sys.summary),
    sources: loc(sys.sources),
    notes: loc(sys.notes),
  };
}
