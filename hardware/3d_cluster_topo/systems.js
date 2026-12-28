import * as THREE from 'three';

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
    name: 'DGX H100 节点',
    short: 'H100 节点',
    tagline: '8 H100 · 80GB · 4 NVSwitch',
    summary: '一台 DGX H100：卡内是 80GB HBM3 和 18 条 NVLink，节点内按用户指南拓扑图分成 CPU 0 与 CPU 1 两侧，8 颗 GPU 经 4 颗 NVSwitch 全互连，节点之间走 8 条 ConnectX-7 和 Quantum-2 InfiniBand。',
    sources: [
      { title: 'DGX H100/H200 用户指南 · 系统介绍', url: 'https://docs.nvidia.com/dgx/dgxh100-user-guide/introduction-to-dgxh100.html', note: '8 颗 H100，合计 640GB。2 颗 Xeon 8480C，4 颗 NVSwitch，GPU 双向 900 GB/s。计算网是 8 张单口 ConnectX-7，存储和带内是 2 张双口 ConnectX-7。拓扑图按 CPU 0 / CPU 1 两侧画出 PCIe 交换、NVMe、网络模块、GPU 和 NVSwitch。' },
      { title: 'Fabric Manager · HGX H100 拓扑', url: 'https://docs.nvidia.com/hgx-platforms/fabric-manager-user-guide/index.html', note: '每颗 GPU 18 条 NVLink：两颗交换机各 5 条，另两颗各 4 条。这一代底座不能再用 NVLink 拼成两块底板。' },
      { title: 'DGX SuperPOD H100 参考架构', url: 'https://docs.nvidia.com/dgx-superpod/reference-architecture-scalable-infrastructure-h100/latest/network-fabrics.html', note: '每台 8 条 NDR400 计算 rail，QM9700 叶子加 Spine 的全二分胖树。同一 rail 一跳，跨 rail 走 Spine。' },
      { title: 'HGX H100/H200/B200 · 组件', url: 'https://docs.nvidia.com/reference-architectures/hgx-ai-factory-h100-h200-b200/components', note: 'H100 SXM 单卡 80GB HBM3，带宽 3.35 TB/s。HGX H100/H200 底座是第三代 NVSwitch 加第四代 NVLink，GPU 双向 900 GB/s，8 卡合计 7.2 TB/s。' },
    ],
    notes: [
      '用户指南这一页同时覆盖 DGX H100 和 DGX H200。机内拓扑图是同一张，差别在 GPU：H100 单卡 80GB HBM3，8 卡合计 640GB。',
      '拓扑图把每侧 4 块数据盘收成一组 NVMe，CPU 0 旁边另有一块 NVMe。用户指南写的是 8 块 3.84TB U.2 做数据缓存，外加 2 块 1.92TB M.2 做系统盘。图上按拓扑图收成两侧各一组数据盘，系统盘画在 CPU 0 一侧。',
      '拓扑图每侧画 1 张存储 ConnectX-7。用户指南写整机 2 张双口 ConnectX-7。网络模块表把 GPU 0–3 归到 CPU 0，GPU 4–7 归到 CPU 1，每颗 GPU 对应一张计算 ConnectX-7。',
      '拓扑图把每颗 GPU 的 NVLink 收成一束，再进 4 颗 NVSwitch。电气上每颗 GPU 的 18 条链路分到 4 颗交换机：两颗各 5 条，另两颗各 4 条。图上每颗 GPU 画到 4 颗 NVSwitch。4 颗 NVSwitch 再经底部那颗 PCIe 交换接到 CPU 0。',
      'SuperPOD 写 CPU 托盘上 BMC 旁边的 LAN 口不用。带内管理走存储和带内 ConnectX-7 的以太网口，带外走 BMC。8 条计算 rail 收成一块叶子，节点 B 代表第二台同样的 DGX H100。',
    ],
    draw(api) { drawH100(api); },
  },
  'dgx-h200': {
    name: 'DGX H200 节点',
    short: 'H200 节点',
    tagline: '8 H200 · 141GB · 4 NVSwitch',
    summary: '一台 DGX H200：卡内是 141GB HBM3e 和 18 条 NVLink，节点内按用户指南拓扑图分成 CPU 0 与 CPU 1 两侧，8 颗 GPU 经 4 颗 NVSwitch 全互连，节点之间走 8 条 ConnectX-7 和 Quantum-2 InfiniBand。',
    sources: [
      { title: 'DGX H100/H200 用户指南 · 系统介绍', url: 'https://docs.nvidia.com/dgx/dgxh100-user-guide/introduction-to-dgxh100.html', note: '8 颗 H200，合计 1,128GB。2 颗 Xeon 8480C，4 颗 NVSwitch，GPU 双向 900 GB/s。计算网是 8 张单口 ConnectX-7，存储和带内是 2 张双口 ConnectX-7。拓扑图按 CPU 0 / CPU 1 两侧画出 PCIe 交换、NVMe、网络模块、GPU 和 NVSwitch。' },
      { title: 'DGX SuperPOD H200 · 网络平面', url: 'https://docs.nvidia.com/dgx-superpod/reference-architecture/scalable-infrastructure-h200/latest/network-fabrics.html', note: '每台 8 条 NDR400 计算 rail。计算和存储用 QM9700，带内管理用 SN4600C，带外用 SN2201。一个 SU 里同 rail 一跳，跨 rail 走 Spine。' },
      { title: 'HGX H100/H200/B200 · 组件', url: 'https://docs.nvidia.com/reference-architectures/hgx-ai-factory-h100-h200-b200/components', note: 'H200 SXM 单卡 141GB HBM3e，带宽 4.8 TB/s。HGX H100/H200 底座是第三代 NVSwitch 加第四代 NVLink，GPU 双向 900 GB/s，8 卡合计 7.2 TB/s。' },
    ],
    notes: [
      '用户指南这一页同时覆盖 DGX H100 和 DGX H200。机内拓扑图是同一张，差别在 GPU：H200 单卡 141GB HBM3e，8 卡合计 1,128GB。',
      '拓扑图把每侧 4 块数据盘收成一组 NVMe，CPU 0 旁边另有一块 NVMe。用户指南写的是 8 块 3.84TB U.2 做数据缓存，外加 2 块 1.92TB M.2 做系统盘。图上按拓扑图收成两侧各一组数据盘，系统盘画在 CPU 0 一侧。',
      '拓扑图每侧画 1 张存储 ConnectX-7。用户指南写整机 2 张双口 ConnectX-7。网络模块表把 GPU 0–3 归到 CPU 0，GPU 4–7 归到 CPU 1，每颗 GPU 对应一张计算 ConnectX-7。',
      '拓扑图把每颗 GPU 的 NVLink 收成一束，再进 4 颗 NVSwitch。电气上每颗 GPU 的 18 条链路分到 4 颗交换机。图上每颗 GPU 画到 4 颗 NVSwitch。4 颗 NVSwitch 再经底部那颗 PCIe 交换接到 CPU 0。',
      'SuperPOD 写 CPU 托盘上 BMC 旁边的 LAN 口不用。带内管理走存储和带内 ConnectX-7 的以太网口，带外走 BMC。8 条计算 rail 收成一块叶子，节点 B 代表第二台同样的 DGX H200。',
    ],
    draw(api) { drawH200(api); },
  },
  nvl72: {
    name: 'GB200 NVL72',
    short: 'NVL72',
    tagline: '72 GPU · 机柜 NVLink · IB 出柜',
    summary: '一个 GB200 NVL72 机柜：托盘内是 Grace 与 B200 的 NVLink-C2C，机柜内 72 颗 GPU 经 18 颗 NVSwitch 合成一个 NVLink 域，机柜之间走 ConnectX-7 和 InfiniBand。',
    sources: [
      { title: 'DGX GB200 SuperPOD · 网络', url: 'https://docs.nvidia.com/dgx-superpod/reference-architecture-scalable-infrastructure-gb200/latest/network-fabrics.html', note: '18 个计算托盘、9 个 NVLink 交换托盘。每颗 B200 有 18 条 NVLink 5，各接一颗交换芯片，双向 1.8 TB/s。' },
      { title: 'DGX GB200 SuperPOD · 组件', url: 'https://docs.nvidia.com/dgx-superpod/reference-architecture-scalable-infrastructure-gb200/latest/dgx-superpod-components.html', note: '每个计算托盘是两颗 GB200 超级芯片（2 Grace + 4 B200），NVLink-C2C 900 GB/s，4 个 CX-7 和 2 个 BlueField-3。' },
      { title: 'DGX GB200 网络说明', url: 'https://docs.nvidia.com/dgx/dgxgb200-user-guide/networking.html', note: 'NVLink 负责柜内扩展，InfiniBand 负责柜间计算，以太网负责存储、管理和对外连接。' },
    ],
    notes: [
      '硬件总表里写过「每系统 8 条 NDR400」，计算托盘正文和用户指南写的是每托盘 4 个 CX-7。本图按托盘，一颗 GPU 一个 400G 口。',
      '组件页写每托盘 2 个 BlueField-3、2×200Gb/s；硬件表写 2 个双口 400G。图上收成一块 BF3，线从本托盘的 Grace 出去。',
      '用户指南框图写 CPU 0 和 CPU 1 各接两张 ConnectX-7。计算口按 GPU 与网卡 1 对 1 来用，物理上挂在 CPU 的 PCIe 上。',
      '每颗 B200 向 18 颗交换芯片各出 1 条 NVLink 5。图上每颗 GPU 画到 9 个交换托盘，每个托盘代表其中 2 颗交换芯片。',
    ],
    draw(api) { drawNvl72(api); },
  },
  'a5-950': {
    name: '华为 A5 超节点',
    short: 'A5 超节点',
    tagline: '64 NPU · 柜内灵衢 · 柜间 L1/L2',
    summary: '一台 A5 计算柜：卡内是 950DT 的 AI Die、IO Die 和片上内存，柜内 8 个计算节点经正交灵衢全电互联，多柜时由柜内 L1 刀片上到灵衢互联柜的 L2。跨超节点的参数面改走 RoCE。',
    sources: [
      { title: 'A5 超节点介绍', url: 'https://support.huaweicloud.com/resmgmt-modelarts/resmgmt-a5_0002.html', note: '950DT 合封 2 个 AI Die、2 个 IO Die、4 个片上内存模块，96GB、4TB/s。单柜 16 个鲲鹏 950 加 64 个 950DT，柜内全电互联，OD 正交架构。' },
      { title: 'A5 的组网拓扑', url: 'https://support.huaweicloud.com/resmgmt-modelarts/resmgmt-a5_0003.html', note: '每柜 64 组 NPU、4 块灵衢互联刀片，每块 32 口，共 128 个 800G，分成 8 个平面。单柜不必接 L2。1024 卡按该页是 16 个计算柜加 2 个灵衢互联柜。' },
      { title: '昇腾 950 NPU 架构白皮书', url: 'https://public-download.obs.cn-east-2.myhuaweicloud.com/ascend/%E6%98%87%E8%85%BE950%20NPU%E6%9E%B6%E6%9E%84%E7%99%BD%E7%9A%AE%E4%B9%A6.pdf#page=14', note: '图 3-1：左右 IO Die、中间两颗 AI Die，片上内存经 Memory Interface 挂在 AI Die 上下。Die 之间走 D2D Clink。18 个 UB 端口，双向 2016GB/s。单颗 IO Die 内 9 个端口可转发。图 4-17 画出 950 之间的直连，以及各卡上到 Switch 的 Clos。图 4-20 是 UB Switch 转以太网，图 4-21 是芯片经 UBoE 接入以太。' },
      { title: 'LightCounting · Atlas 950 SuperPoD', url: 'https://www.lightcounting.com/newsletter/en/july-2026-atlas-950-superpod-achieves-all-optical-interconnection-with-superior-cost-and-power-efficiency-450', note: '现场报道写每个计算托盘内 8 颗 NPU 用电链路 Mesh 互联，柜内 8 个托盘再经正交背板 Clos 互联。' },
    ],
    notes: [
      '组网页写每柜 8 个计算节点、64 组 NPU，产品介绍写 16 个鲲鹏。图上按每节点 8 卡、2 颗 CPU 画出，这两页没有单独写每节点的卡数和 CPU 数。',
      '组网图 1 画出计算柜内的互联芯片、8 个 NPU、8 个 CPU、4 块 L1 刀片和 2 台 IO 转换刀片。图上按一个节点展开 8 卡和 2 颗 CPU，其余 7 个节点收到后面。每颗 NPU 画到 4 组互联芯片，表示它进入柜内灵衢；这不是逐口落点。',
      '组网图 1 把一柜画成 8 个 NPU 和 8 个 CPU。产品介绍写单柜 16 个鲲鹏、64 个 950DT。展开的那个节点仍按 8 卡加 2 颗 CPU 画。图 1 上半部是 NPU 接到 L1 刀片上的 2、8、8、2 互联芯片，再出柜到 L2。下半部是 CPU 接到两侧各 2 颗互联芯片，以及两台 IO 转换刀片上的 UB 网卡，再出参数面。',
      '白皮书图 4-17 画出 950 之间的直连，以及各卡上到 Switch 的 Clos。公开报道也写计算托盘内 8 卡 Mesh。华为云组网图没有给出节点内逐口接法。图上 8 卡之间按 Mesh 示意，每对卡一条线，同时每颗 NPU 再扇入 L1 侧互联芯片。两颗 CPU 之间没有直连线。',
      '白皮书图 4-19 写 950 可以经 UB 直接访问存储资源池。A5 组网页把存储面画成计算节点的 2×200GE，接到存储 Leaf。图上按 A5 组网页画存储、业务和带外，不另画白皮书里的通用存储池。',
      '白皮书图 4-20 是超节点经 UB Switch 转以太网，图 4-21 是芯片经 UBoE 直接进以太交换机。A5 组网图把跨超节点的参数面画成灵衢 IO 转换刀片出 RoCE，图上按 A5 组网图走 IO 转换刀片。',
      '华为云组网页写 1024 卡用 2 个灵衢互联柜，每柜 8 台 L2、每台 128 口。同一套 ModelArts PDF 把互联柜写成 4 块刀片，但除法仍按每柜 8 台。昇腾产品页写的是 16 个计算柜加 4 个灵衢互联柜。本图按华为云组网页，画出互联柜这一侧的 L2。',
      '产品介绍写 950DT 片上内存 96GB。白皮书把 950DT 上限写成 144GB，规格表是 144/96GB。图上用 A5 产品页的 96GB。',
      '参数面每柜出 16 或 32 个 800G RoCE 口。图上按组网页示例，每台 IO 转换刀片 8 个 UB 网卡。存储面每节点 2×200GE，两个口分别接两台 Leaf。业务面默认每节点 2×25GE，接到两台接入交换机。带外是 GE 交换机。',
      '每块 L1 刀片承担 2 个平面，每个平面接两台 L2。组网页没有写平面 1 落在第几块刀片上。图上把平面 1 画在 L1-1，这块刀片的另一个平面和其他刀片一起收到「其余平面 L2」。',
    ],
    draw(api) { drawA5(api); },
  },
  gb300: {
    name: 'GB300 NVL72',
    short: 'GB300',
    tagline: '72 B300 · 机柜 NVLink · XDR 出柜',
    summary: '一个 DGX GB300 NVL72 机柜：托盘内是 Grace 与 B300 的 NVLink-C2C，机柜内 72 颗 GPU 经 18 颗 NVSwitch 合成一个 NVLink 域，机柜之间走 ConnectX-8 和 Quantum-X800 InfiniBand。',
    sources: [
      { title: 'DGX SuperPOD GB300 参考架构', url: 'https://docs.nvidia.com/pdf/dgx-spod-gb300-ra.pdf', note: '18 个计算托盘、9 个 NVLink 交换托盘。每颗 B300 有 18 条 NVLink 5，各接一颗交换芯片，双向 1.8 TB/s。托盘内 C2C 为 900 GB/s。每托盘 4 个 ConnectX-8，800 Gb/s，计算网用 Q3400。一个 SU 是 8 个机柜，8 台叶子、4 条 rail。' },
      { title: 'DGX GB 机架系统 · 硬件', url: 'https://docs.nvidia.com/dgx/dgxgb200-user-guide/hardware.html', note: 'GB300 计算托盘是 2 颗 Grace、4 颗 Blackwell GPU，计算网 4 个 ConnectX-8 单口 800G。框图写每颗 CPU 接一对 ConnectX-8，CPU 1 再接 BlueField-3。' },
      { title: 'DGX GB 机架系统 · 网络端口', url: 'https://docs.nvidia.com/dgx/dgxgb200-user-guide/networking.html', note: 'GB300 端口表只列出右侧一个 BlueField-3 的两个口。GB200 同一页列出左右两个 BlueField-3。' },
      { title: 'GB300 NVL72 企业参考架构组件', url: 'https://docs.nvidia.com/reference-architectures/nvl72-ai-factory/components', note: '4 颗 B300 合计 1152GB HBM3，单卡按 288GB。每托盘 1 个双口 BlueField-3 B3240。企业参考架构的柜间计算网是 Spectrum-X，ConnectX-8 按双口 800 Gb/s 使用。' },
    ],
    notes: [
      'SuperPOD 参考架构写每托盘 1 个 BlueField-3、2×400Gb/s。机架硬件表写的是 2 个 BlueField-3 双口 400G。用户指南的 GB300 端口表只列出右侧一个 BlueField-3。本图按 SuperPOD 参考架构画 1 个。',
      '参考架构正文有一处写成 NVL32，同一段又写 72 GPU 同一 NVLink 域。18 个托盘乘每托盘 4 卡是 72，图按 72 卡画。',
      '硬件总表写「每系统 4 条 Quantum X-800」。计算托盘正文和用户指南写的是每托盘 4 个 ConnectX-8。本图按托盘，一颗 GPU 一个 800G 口。',
      '企业参考架构把柜间计算网写成 Spectrum-X，并把 ConnectX-8 拆成双平面 2×400G。本图按 DGX SuperPOD 参考架构，走 Quantum-X800 InfiniBand。',
      '9 个交换托盘上共 18 颗 NVSwitch。SuperPOD 拓扑图写每卡接到全部 18 颗交换芯片。图上每颗 GPU 画到 9 个交换托盘，每个托盘代表其中 2 颗交换芯片。',
      '存储和带内管理从本托盘的 BlueField-3 进入 SN5600。计算 ConnectX-8 挂在 Grace 的 PCIe 上。',
    ],
    draw(api) { drawGb300(api); },
  },
};

function drawH100(api) {
  drawHopper(api, {
    gpu: 'H100',
    memTitle: 'HBM3',
    memLabel: '80GB',
    memBlurb: 'DGX H100 的配置是 80GB HBM3，带宽 3.35 TB/s。8 卡合计 640GB。官方拓扑图没有单列堆叠层数。',
    dieBlurb: 'H100 计算芯片。HBM3 和 NVLink 都从这里引出。图上不拆 SM。',
    peerBlurb: '第二台 DGX H100。它的 8 条 rail 进入同一组叶子，同号 GPU 只隔一台叶子交换机。',
    leafBlurb: 'DGX SuperPOD H100 的计算叶子是 QM9700，一条 rail 一台。同一 rail 上、同一组节点之间一跳可达。图上 8 台收成一块。',
    spineBlurb: '跨 rail 的计算流量在 Spine 转发。SuperPOD H100 的计算平面是 rail 对齐的无阻塞胖树。',
  });
}

function drawH200(api) {
  drawHopper(api, {
    gpu: 'H200',
    memTitle: 'HBM3e',
    memLabel: '141GB',
    memBlurb: 'H200 SXM 是 141GB HBM3e，带宽 4.8 TB/s。8 卡合计 1,128GB。官方拓扑图没有单列堆叠层数。',
    dieBlurb: 'H200 计算芯片。HBM3e 和 NVLink 都从这里引出。图上不拆 SM。',
    peerBlurb: '第二台 DGX H200。它的 8 条 rail 进入同一组叶子，同号 GPU 只隔一台叶子交换机。',
    leafBlurb: 'DGX SuperPOD H200 的计算叶子是 QM9700，一条 rail 一台。同一 rail 上、同一组节点之间一跳可达。图上 8 台收成一块。',
    spineBlurb: '跨 rail 的计算流量在 Spine 转发。SuperPOD H200 的计算平面是 rail 对齐的无阻塞胖树。',
  });
}

function drawHopper({ addBox, addLink, addTag, addTrace, addCallout }, spec) {
  addTag('卡内', -4.4, 0.28, 2.6);
  addTag('节点内', -4.45, 2.95, 0.15);
  addTag('节点间', -4.4, 5.25, 0.15);

  addBox({ title: `${spec.gpu} 封装`, label: 'SXM', x: 0, y: 0.2, z: 3.15, w: 2.55, h: 0.18, d: 0.95, color: C.board, kind: 'board',
    blurb: `展开的是一颗 ${spec.gpu} SXM。基板上的短条是芯片、HBM 和 NVLink 口之间的封装走线，用来说明卡内结构。虚线指向上面那一排里被展开的那颗 GPU，不是网络连线。` });
  addBox({ title: 'GPU 芯片', label: 'Die', x: -0.62, y: 0.4, z: 3.15, w: 0.46, h: 0.18, d: 0.42, color: C.die, kind: 'die',
    blurb: spec.dieBlurb });
  addBox({ title: spec.memTitle, label: spec.memLabel, x: 0.62, y: 0.38, z: 3.15, w: 0.7, h: 0.14, d: 0.55, color: C.hbm, kind: 'hbm',
    blurb: spec.memBlurb });
  addBox({ title: 'NVLink 口', label: '18 条', x: 0, y: 0.3, z: 3.62, w: 1.2, h: 0.08, d: 0.1, color: C.nvs, kind: 'port', labelDy: -0.2,
    blurb: `每颗 ${spec.gpu} 有 18 条第四代 NVLink，双向合计 900 GB/s。这些线留在 HGX 底座上。` });
  addTrace(-0.39, 0.31, 3.15, 0.27, 0.31, 3.15, 'mem');
  addTrace(-0.62, 0.31, 3.36, 0, 0.31, 3.57, 'nvlink');

  addBox({ title: 'CPU 0', label: 'CPU 0', x: -4.15, y: 2.05, z: 1.35, w: 0.78, h: 0.4, d: 0.55, color: C.cpu, kind: 'cpu',
    blurb: 'Xeon 8480C。拓扑图里 CPU 0 接左侧 PCIe 交换、系统盘 NVMe，以及 GPU 0 到 GPU 3 的 4 张计算 ConnectX-7。' });
  addBox({ title: 'CPU 1', label: 'CPU 1', x: 4.15, y: 2.05, z: 1.35, w: 0.78, h: 0.4, d: 0.55, color: C.cpu, kind: 'cpu',
    blurb: '第二颗 Xeon 8480C。拓扑图里 CPU 1 接右侧 PCIe 交换、100 GbE，以及 GPU 4 到 GPU 7 的 4 张计算 ConnectX-7。' });
  addLink(-4.15, 2.25, 1.35, 4.15, 2.25, 1.35, 'c2c', true);

  const gx = [];
  for (let i = 0; i < 8; i++) {
    const x = -2.52 + i * 0.72;
    gx.push(x);
    addBox({ title: `GPU ${i}`, label: `G${i}`, x, y: 1.85, z: 1.35, w: 0.62, h: 0.4, d: 0.56, color: C.gpu, kind: 'gpu',
      blurb: i < 4
        ? `GPU ${i}。拓扑图把它画在 CPU 0 一侧：先接到自己的 ConnectX-7 网络模块，再经 NVLink 进入 4 颗 NVSwitch。`
        : `GPU ${i}。拓扑图把它画在 CPU 1 一侧：先接到自己的 ConnectX-7 网络模块，再经 NVLink 进入 4 颗 NVSwitch。` });
  }
  addCallout(0, 0.29, 2.67, gx[3], 1.65, 1.35);

  for (let i = 0; i < 8; i++) {
    addBox({ title: `CX-7 网络模块 · GPU ${i}`, label: i % 2 === 0 ? `M${i}` : '', x: gx[i], y: 1.12, z: 2.42, w: 0.4, h: 0.22, d: 0.28, color: C.nic, kind: 'nic', labelDy: -0.28, labelDz: 0.2,
      blurb: `计算网 ConnectX-7，单口 400 Gb/s。用户指南网络模块表把 GPU ${i} 固定到这一张卡，再经 OSFP 引出。` });
    addLink(gx[i], 1.65, 1.63, gx[i], 1.23, 2.28, 'pcie', i === 1);
    addLink(i < 4 ? -4.15 : 4.15, 1.85, 1.55, gx[i], 1.23, 2.28, 'pcie', false);
  }

  const sx = [];
  for (let i = 0; i < 4; i++) {
    const x = -1.8 + i * 1.2;
    sx.push(x);
    addBox({ title: `NVSwitch ${i + 1}`, label: `SW${i + 1}`, x, y: 3.08, z: 0.12, w: 0.78, h: 0.34, d: 0.5, color: C.nvs, kind: 'nvs',
      blurb: '第三代 NVSwitch。拓扑图画了 4 颗，GPU 0–3 的线束落在左侧两颗，GPU 4–7 的线束落在右侧两颗。每颗 GPU 的 18 条 NVLink 分到这 4 颗交换机。' });
  }
  for (let g = 0; g < 8; g++) {
    for (let s = 0; s < 4; s++) addLink(gx[g], 2.05, 1.35, sx[s], 2.91, 0.12, 'nvlink', g === 1 && s === 1);
  }

  addBox({ title: 'NVSwitch PCIe 交换', label: 'PCIe', x: 0, y: 3.62, z: -0.35, w: 1.15, h: 0.22, d: 0.36, color: C.nvs, kind: 'pcie',
    blurb: '拓扑图底部那颗 PCIe 交换。4 颗 NVSwitch 都接到这里，再沿中间的 PCIe 上到 CPU 0。' });
  for (let s = 0; s < 4; s++) addLink(sx[s], 3.25, 0.12, 0, 3.51, -0.35, 'pcie', s === 1);
  addLink(-4.15, 2.25, 1.2, 0, 3.51, -0.35, 'pcie', false);

  addBox({ title: 'PCIe 交换 0', label: 'PCIe 0', x: -4.95, y: 3.12, z: 0.25, w: 0.7, h: 0.22, d: 0.32, color: C.nvs, kind: 'pcie', labelDy: 0.3,
    blurb: 'CPU 0 一侧的 PCIe 交换。拓扑图里它上接 4 块 NVMe，旁接一张存储 ConnectX-7，下接 CPU 0。' });
  addBox({ title: '数据 NVMe 0', label: 'NVMe×4', x: -4.95, y: 3.12, z: 1.2, w: 0.78, h: 0.22, d: 0.32, color: C.board, kind: 'nvme', labelDy: -0.28,
    blurb: '拓扑图在 CPU 0 一侧画了 4 块 NVMe。用户指南写整机 8 块 3.84TB U.2 做数据缓存，这里收成一组。' });
  addBox({ title: '存储 ConnectX-7 · CPU 0', label: '存储 0', x: -3.8, y: 3.12, z: 0.25, w: 0.78, h: 0.22, d: 0.32, color: C.nic, kind: 'nic', labelDy: 0.3,
    blurb: 'CPU 0 一侧的双口 ConnectX-7。默认以太网，也可以跑 InfiniBand。SuperPOD 用 InfiniBand 口进存储网，用以太网口进带内管理。' });
  addBox({ title: '系统 NVMe', label: '系统盘', x: -3.8, y: 3.12, z: 1.2, w: 0.7, h: 0.22, d: 0.32, color: C.board, kind: 'nvme', labelDy: -0.28,
    blurb: '拓扑图在 CPU 0 旁边画了一块 NVMe。用户指南写 2 块 1.92TB M.2 做系统盘，RAID 1。' });
  addLink(-4.15, 2.25, 1.2, -4.95, 3.01, 0.25, 'pcie', false);
  addLink(-4.95, 3.12, 0.41, -4.95, 3.12, 1.04, 'pcie', false);
  addLink(-4.6, 3.12, 0.25, -4.19, 3.12, 0.25, 'pcie', false);
  addLink(-4.15, 2.25, 1.35, -3.8, 3.01, 1.2, 'pcie', false);

  addBox({ title: 'PCIe 交换 1', label: 'PCIe 1', x: 4.95, y: 3.12, z: 0.25, w: 0.7, h: 0.22, d: 0.32, color: C.nvs, kind: 'pcie', labelDy: 0.3,
    blurb: 'CPU 1 一侧的 PCIe 交换。拓扑图里它上接另外 4 块 NVMe，旁接第二张存储 ConnectX-7，下接 CPU 1。' });
  addBox({ title: '数据 NVMe 1', label: 'NVMe×4', x: 4.95, y: 3.12, z: 1.2, w: 0.78, h: 0.22, d: 0.32, color: C.board, kind: 'nvme', labelDy: -0.28,
    blurb: '拓扑图在 CPU 1 一侧画了另外 4 块 NVMe。和左侧一起构成 8 块数据缓存盘。' });
  addBox({ title: '存储 ConnectX-7 · CPU 1', label: '存储 1', x: 3.8, y: 3.12, z: 0.25, w: 0.78, h: 0.22, d: 0.32, color: C.nic, kind: 'nic', labelDy: 0.3,
    blurb: 'CPU 1 一侧的双口 ConnectX-7。和左侧那张一起承担存储和带内管理。' });
  addBox({ title: '100 GbE', label: '100GbE', x: 3.8, y: 3.12, z: 1.2, w: 0.7, h: 0.22, d: 0.32, color: C.eth, kind: 'eth', labelDy: -0.28,
    blurb: '拓扑图在 CPU 1 旁边画了 100 GbE。用户指南写这是双口 100GbE 系统管理接口。SuperPOD 参考架构写 BMC 旁边的 LAN 口不用。' });
  addLink(4.15, 2.25, 1.2, 4.95, 3.01, 0.25, 'pcie', false);
  addLink(4.95, 3.12, 0.41, 4.95, 3.12, 1.04, 'pcie', false);
  addLink(4.6, 3.12, 0.25, 4.19, 3.12, 0.25, 'pcie', false);
  addLink(4.15, 2.25, 1.35, 3.8, 3.01, 1.2, 'pcie', false);

  addBox({ title: 'BMC', label: 'BMC', x: 4.15, y: 2.05, z: 2.4, w: 0.55, h: 0.22, d: 0.28, color: C.eth, kind: 'bmc', labelDy: -0.24,
    blurb: '带外管理。用户指南写 BMC 走 1 GbE RJ45，支持 Redfish、IPMI、SNMP。' });
  addLink(4.15, 2.05, 1.63, 4.15, 2.05, 2.26, 'eth', false);

  addBox({ title: 'QM9700 叶子', label: '8× 叶子', x: 0, y: 4.7, z: 1.15, w: 4.4, h: 0.38, d: 0.62, color: C.ib, kind: 'leaf',
    blurb: spec.leafBlurb });
  for (let i = 0; i < 8; i++) addLink(gx[i], 1.23, 2.42, (i - 3.5) * 0.48, 4.51, 1.15, 'ib', i === 1);

  addBox({ title: 'QM9700 Spine', label: 'Spine', x: -1.9, y: 6.15, z: 0.2, w: 1.7, h: 0.4, d: 0.58, color: C.ib, kind: 'spine',
    blurb: spec.spineBlurb });
  addLink(0, 4.89, 1.15, -1.9, 5.95, 0.2, 'ib', true);

  addBox({ title: '节点 B', label: '节点 B', x: 3.55, y: 4.7, z: 2.35, w: 1.25, h: 0.62, d: 0.62, color: C.peer, kind: 'peer',
    blurb: spec.peerBlurb });
  addLink(2.2, 4.7, 1.15, 2.92, 4.7, 2.35, 'ib', true);

  addBox({ title: '存储面 QM9700', label: '存储', x: 0.45, y: 6.15, z: 0.2, w: 1.45, h: 0.38, d: 0.55, color: C.ib, kind: 'storage',
    blurb: '存储网单独用 QM9700。SuperPOD 要求单机存储带宽超过 40 GB/s。' });
  addBox({ title: 'SN4600C', label: '带内', x: 2.55, y: 6.15, z: -0.5, w: 1.35, h: 0.38, d: 0.5, color: C.eth, kind: 'eth',
    blurb: '带内管理走 SN4600C，64 口 100GbE。它接计算节点和管控节点，不承载 GPU 之间的计算流量。' });
  addBox({ title: 'SN2201', label: '带外', x: -3.55, y: 6.15, z: -0.35, w: 1.25, h: 0.34, d: 0.46, color: C.eth, kind: 'eth',
    blurb: '带外管理走 SN2201，48 口 1GbE。BMC、交换机管理口和 PDU 都进这张网。' });
  addLink(-3.8, 3.23, 0.25, 0.45, 5.96, 0.2, 'ib', false);
  addLink(3.8, 3.23, 0.25, 0.45, 5.96, 0.2, 'ib', false);
  addLink(-3.8, 3.23, 0.25, 2.55, 5.96, -0.5, 'eth', false);
  addLink(3.8, 3.23, 0.25, 2.55, 5.96, -0.5, 'eth', false);
  addLink(4.15, 2.16, 2.4, -3.55, 5.98, -0.35, 'eth', false);
}

function drawNvl72({ addBox, addLink, addTag }) {
  addTag('超芯片', -4.4, 1.45, 1.2);
  addTag('机柜内', -4.45, 3.85, -0.05);
  addTag('机柜间', -4.4, 5.25, 0.2);
  addBox({ title: '其余计算托盘', label: '', x: 0, y: 1.2, z: 0.35, w: 6.6, h: 0.18, d: 0.7, color: C.tray, kind: 'tray',
    blurb: '机柜里一共 18 个计算托盘。前面这一层是其中一个，后面这块代表其余 17 个，结构相同、不是同一组线。' });

  const chips = [
    { title: 'Grace A', label: 'Grace', x: -3.15, kind: 'cpu', color: C.cpu, blurb: '第一颗 GB200 超级芯片上的 Grace CPU。它用 NVLink-C2C 连自己的两颗 B200。' },
    { title: 'B200 A0', label: 'B200', x: -1.9, kind: 'gpu', color: C.gpu, blurb: 'B200，192GB HBM3e。托盘内走 C2C 到 Grace；机柜内 18 条 NVLink 5 分别接 18 颗 NVSwitch，双向 1.8 TB/s。' },
    { title: 'B200 A1', label: 'B200', x: -0.7, kind: 'gpu', color: C.gpu, blurb: '同一颗超级芯片上的第二颗 B200，同样 18 条 NVLink 5，各去一颗交换芯片。' },
    { title: 'Grace B', label: 'Grace', x: 0.7, kind: 'cpu', color: C.cpu, blurb: '第二颗超级芯片的 Grace。两颗超级芯片之间还有 NVLink-C2C，整个托盘是一个操作系统。带宽图上不另标。' },
    { title: 'B200 B0', label: 'B200', x: 1.9, kind: 'gpu', color: C.gpu, blurb: '第二颗超级芯片的 B200。柜间计算由这颗 GPU 对应的 CX-7 进入 InfiniBand。' },
    { title: 'B200 B1', label: 'B200', x: 3.15, kind: 'gpu', color: C.gpu, blurb: '托盘内第四颗 B200。四颗 GPU 一起进入同一个 72 卡 NVLink 域。' },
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
    addBox({ title: `交换托盘 ${i + 1}`, label: i === 4 ? 'NVSwitch' : (i === 0 || i === 8 ? `${i + 1}` : ''), x, y: 3.2, z: 0.05, w: 0.62, h: 0.32, d: 0.48, color: C.nvs, kind: 'nvs',
      blurb: '一个 NVLink 交换托盘里有 2 颗交换芯片。9 个托盘共 18 颗。每颗 B200 向每一颗交换芯片各出 1 条 NVLink 5。' });
  }
  for (const x of gpuX) {
    for (let s = 0; s < swx.length; s++) addLink(x, 1.75, 1.55, swx[s], 3.04, 0.05, 'nvlink', x === gpuX[0] && s === 4);
  }
  addLink(0, 1.29, 0.35, swx[2], 3.04, 0.05, 'nvlink', false);
  addLink(0, 1.29, 0.35, swx[6], 3.04, 0.05, 'nvlink', false);

  gpuX.forEach((x, i) => {
    addBox({ title: `CX-7 · GPU ${i}`, label: i === 0 ? 'CX-7' : '', x, y: 1.05, z: 2.55, w: 0.4, h: 0.22, d: 0.28, color: C.nic, kind: 'nic', labelDy: -0.28, labelDz: 0.2,
      blurb: '计算托盘 4 个 ConnectX-7，每颗 GPU 对应一个 400G NDR 口。用户指南框图写两颗 Grace 各接两张 ConnectX-7。' });
    addLink(i < 2 ? -3.15 : 0.7, 1.4, 1.7, x, 1.16, 2.4, 'pcie', i === 0);
  });

  addBox({ title: 'QM9700 叶子', label: '计算叶子', x: -0.3, y: 4.7, z: 1.2, w: 3.6, h: 0.36, d: 0.58, color: C.ib, kind: 'leaf',
    blurb: '柜间计算网是 Quantum-2 QM9700，按 rail 对齐。一个托盘出 4 条 NDR400，72 颗 GPU 就有 72 条出柜链路。' });
  gpuX.forEach((x, i) => addLink(x, 1.16, 2.55, -0.3 + (i - 1.5) * 0.7, 4.52, 1.2, 'ib', i === 0));

  addBox({ title: 'QM9700 Spine', label: 'Spine', x: -1.9, y: 6.2, z: 0.25, w: 1.65, h: 0.4, d: 0.56, color: C.ib, kind: 'spine',
    blurb: '跨 rail、跨机柜的计算流量经过 Spine。柜内 GPU 互访不走这里，走后面的 NVLink 交换托盘。' });
  addLink(-0.3, 4.88, 1.2, -1.9, 6.0, 0.25, 'ib', true);

  addBox({ title: '另一机柜', label: '机柜 B', x: 3.45, y: 4.7, z: 2.35, w: 1.2, h: 0.6, d: 0.6, color: C.peer, kind: 'peer',
    blurb: '第二个 NVL72。两个机柜的 GPU 不在同一个 NVLink 域里，计算流量要离开 NVSwitch，改走 InfiniBand。' });
  addLink(1.5, 4.7, 1.2, 2.85, 4.7, 2.35, 'ib', true);

  addBox({ title: 'BlueField-3', label: 'BF3', x: 0, y: 1.05, z: 2.55, w: 0.7, h: 0.22, d: 0.28, color: C.eth, kind: 'bf', labelDy: -0.28,
    blurb: '本托盘的 BlueField-3 走存储和带内管理，不走计算 InfiniBand。组件页写每托盘 2 个 BF3、合计 2×200Gb/s。用户指南框图写两颗 Grace 各接一个 BF3。' });
  addBox({ title: 'SN5600', label: 'SN5600', x: 1.15, y: 6.2, z: 0.15, w: 1.7, h: 0.38, d: 0.52, color: C.eth, kind: 'eth',
    blurb: '存储和带内管理走 Spectrum-4 SN5600，64 口 800GbE。它不承载 72 卡 NVLink 域里的 GPU 互访。' });
  addLink(-3.15, 1.4, 1.7, 0, 1.16, 2.4, 'pcie', false);
  addLink(0.7, 1.4, 1.7, 0, 1.16, 2.4, 'pcie', false);
  addLink(0, 1.16, 2.55, 1.15, 6.01, 0.15, 'eth', false);
}

function drawA5({ addBox, addLink, addTag, addTrace, addCallout }) {
  addTag('卡内', -4.4, 0.28, 2.7);
  addTag('柜内', -4.45, 2.55, 0.2);
  addTag('柜间', -4.4, 5.15, 0.15);

  addBox({ title: '950DT 封装', label: '950DT', x: 0, y: 0.18, z: 3.15, w: 3.7, h: 0.14, d: 1.42, color: C.board, kind: 'board',
    blurb: '展开的是一颗昇腾 950DT。白皮书图 3-1 从左到右是 IO Die、AI Die、AI Die、IO Die，片上内存挂在两颗 AI Die 的上下两侧。基板上的短条是 D2D 和 Memory Interface，用来说明卡内结构。虚线指向上面被展开的那颗 NPU，不是柜内灵衢。' });
  addBox({ title: 'IO Die 0', label: 'IO', x: -1.48, y: 0.4, z: 3.15, w: 0.42, h: 0.16, d: 0.4, color: C.nvs, kind: 'io',
    blurb: '左侧 IO Die。图 3-1 画出 HiLink、UB 控制器和 PCIe 控制器。它经 D2D 连到左侧 AI Die，对外出 9 个 x4 端口。' });
  addBox({ title: 'AI Die 0', label: 'AI', x: -0.52, y: 0.4, z: 3.15, w: 0.5, h: 0.16, d: 0.42, color: C.die, kind: 'die',
    blurb: '左侧 AI Die，负责计算。它经 D2D 连左侧 IO Die 和右侧 AI Die，并经 Memory Interface 接自己的两块片上内存。' });
  addBox({ title: 'AI Die 1', label: 'AI', x: 0.52, y: 0.4, z: 3.15, w: 0.5, h: 0.16, d: 0.42, color: C.die, kind: 'die',
    blurb: '右侧 AI Die，和左侧对称。两颗 AI Die 之间走 D2D Clink，软件看到统一地址空间。' });
  addBox({ title: 'IO Die 1', label: 'IO', x: 1.48, y: 0.4, z: 3.15, w: 0.42, h: 0.16, d: 0.4, color: C.nvs, kind: 'io',
    blurb: '右侧 IO Die。整芯片 18 个 UB 端口，双向合计 2016GB/s。单颗 IO Die 内 9 个端口可以转发，转发流量不必进入计算 Die。' });
  const gm = [
    { title: '片上内存 0', x: -0.52, z: 2.58 },
    { title: '片上内存 1', x: -0.52, z: 3.72 },
    { title: '片上内存 2', x: 0.52, z: 2.58 },
    { title: '片上内存 3', x: 0.52, z: 3.72 },
  ];
  gm.forEach((item, i) => {
    addBox({ title: item.title, label: i === 1 ? '内存' : (i === 3 ? '96GB' : ''), x: item.x, y: 0.4, z: item.z, w: 0.46, h: 0.12, d: 0.24, color: C.hbm, kind: 'hbm', labelDy: -0.22,
      blurb: 'A5 产品介绍写 950DT 合封 4 个片上内存模块，96GB、4TB/s。图 3-1 把内存画在两颗 AI Die 的上下两侧，经 Memory Interface 接入。' });
  });
  addTrace(-1.27, 0.28, 3.15, -0.77, 0.28, 3.15, 'd2d');
  addTrace(-0.27, 0.28, 3.15, 0.27, 0.28, 3.15, 'd2d');
  addTrace(0.77, 0.28, 3.15, 1.27, 0.28, 3.15, 'd2d');
  addTrace(-0.52, 0.29, 2.94, -0.52, 0.29, 2.70, 'mem');
  addTrace(-0.52, 0.29, 3.36, -0.52, 0.29, 3.60, 'mem');
  addTrace(0.52, 0.29, 2.94, 0.52, 0.29, 2.70, 'mem');
  addTrace(0.52, 0.29, 3.36, 0.52, 0.29, 3.60, 'mem');

  addBox({ title: '其余计算节点', label: '', x: 0, y: 1.12, z: 0.28, w: 6.4, h: 0.16, d: 0.5, color: C.tray, kind: 'tray',
    blurb: '一柜 8 个计算节点。前面这一排是其中一个，后面这块代表其余 7 个，同样接入柜内互联芯片。' });

  addBox({ title: '鲲鹏 950 A', label: 'CPU', x: -3.55, y: 1.72, z: 1.35, w: 0.7, h: 0.36, d: 0.5, color: C.cpu, kind: 'cpu',
    blurb: '单柜 16 个鲲鹏 950、8 个计算节点。图上按每节点 2 颗 CPU 画出。CPU 与 NPU 走柜内灵衢，存储面和业务面也从计算节点出去。' });
  const nx = [];
  for (let i = 0; i < 8; i++) {
    const x = -2.55 + i * 0.72;
    nx.push(x);
    addBox({ title: `NPU ${i}`, label: `N${i}`, x, y: 1.72, z: 1.35, w: 0.58, h: 0.36, d: 0.48, color: C.gpu, kind: 'gpu',
      blurb: `计算节点内的第 ${i} 颗 950DT。白皮书图 4-17 画出 950 之间的直连，以及各卡上到 Switch。组网图 1 里，NPU 再扇入柜内互联芯片，然后上到 L1 刀片。逐口落点没有公布。` });
  }
  addBox({ title: '鲲鹏 950 B', label: 'CPU', x: 3.5, y: 1.72, z: 1.35, w: 0.7, h: 0.36, d: 0.5, color: C.cpu, kind: 'cpu',
    blurb: '同一计算节点上的第二颗鲲鹏 950。' });
  addCallout(0, 0.25, 2.44, nx[3], 1.54, 1.35);
  for (let i = 0; i < 8; i++) {
    for (let j = i + 1; j < 8; j++) addLink(nx[i], 1.72, 1.60, nx[j], 1.72, 1.60, 'ub', false);
  }

  const chipX = [-2.35, -0.8, 0.8, 2.35];
  const chipLabel = ['2 芯', '8 芯', '8 芯', '2 芯'];
  chipX.forEach((x, i) => {
    addBox({ title: `互联芯片 ${i + 1}`, label: chipLabel[i], x, y: 2.28, z: 0.45, w: 1.15, h: 0.24, d: 0.4, color: C.nvs, kind: 'fabric',
      blurb: '组网图 1 把 L1 刀片上的互联芯片画成 2、8、8、2 四组。NPU 先接到这些芯片，再上到灵衢互联刀片。资料没有给出每颗 NPU 的逐口落点。' });
  });
  for (let i = 0; i < 8; i++) {
    for (let c = 0; c < 4; c++) addLink(nx[i], 1.9, 1.35, chipX[c], 2.16, 0.45, 'ub', i === 2 && c === 1);
  }
  for (let c = 0; c < 4; c++) addLink(0, 1.2, 0.28, chipX[c], 2.16, 0.45, 'ub', false);

  addBox({ title: 'IO 侧互联芯片 A', label: '2 芯', x: -2.35, y: 1.18, z: 2.18, w: 0.85, h: 0.18, d: 0.28, color: C.nvs, kind: 'fabric', labelDy: -0.22,
    blurb: '组网图 1 在计算柜下半部左侧画了 2 颗互联芯片。CPU 的黑线接到这一侧，再进入灵衢 IO 转换刀片。' });
  addBox({ title: 'UB 网卡 A', label: 'UB 网卡', x: -0.8, y: 1.18, z: 2.18, w: 0.95, h: 0.18, d: 0.28, color: C.nic, kind: 'nic', labelDy: -0.22,
    blurb: '组网图 1 在灵衢 IO 转换刀片 1 上画出 UB 网卡。示例是每台刀片 8 个 UB 网卡，图上收成一块。' });
  addBox({ title: 'UB 网卡 B', label: 'UB 网卡', x: 0.8, y: 1.18, z: 2.18, w: 0.95, h: 0.18, d: 0.28, color: C.nic, kind: 'nic', labelDy: -0.22,
    blurb: '组网图 1 在灵衢 IO 转换刀片 2 上画出 UB 网卡。参数面从这里转成 RoCE 出柜。' });
  addBox({ title: 'IO 侧互联芯片 B', label: '2 芯', x: 2.35, y: 1.18, z: 2.18, w: 0.85, h: 0.18, d: 0.28, color: C.nvs, kind: 'fabric', labelDy: -0.22,
    blurb: '组网图 1 在计算柜下半部右侧画了 2 颗互联芯片。CPU 的黑线接到这一侧。' });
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
    addBox({ title: `灵衢互联刀片 ${i + 1}`, label: `L1-${i + 1}`, x, y: 3.2, z: 0.05, w: 1.15, h: 0.32, d: 0.46, color: C.nvs, kind: 'l1',
      blurb: '计算柜内的 L1。每柜 4 块，每块 32 个接口，合计 128 个 800G 口，分成 8 个平面，每块刀片承担 2 个平面。单柜 64 卡时不必再接 L2。' });
    addLink(chipX[i], 2.4, 0.45, x, 3.04, 0.05, 'ub', i === 1);
  }

  addBox({ title: '灵衢 IO 转换刀片 A', label: 'IO 刀片', x: -3.15, y: 1.02, z: 2.62, w: 1.15, h: 0.22, d: 0.3, color: C.nic, kind: 'io', labelDy: -0.26,
    blurb: '每柜 2 台灵衢 IO 转换刀片，把 UB 转成 RoCE。组网图 1 画出刀片上的 UB 网卡和 16 个光模块。示例是每台 8 个 UB 网卡。' });
  addBox({ title: '灵衢 IO 转换刀片 B', label: 'IO 刀片', x: 3.15, y: 1.02, z: 2.62, w: 1.15, h: 0.22, d: 0.3, color: C.nic, kind: 'io', labelDy: -0.26,
    blurb: '第二台 IO 转换刀片。参数面从这里出柜，和总线面的 L1/L2 不是同一张网。' });
  addLink(-0.8, 1.18, 2.3, -3.15, 1.13, 2.48, 'ub', false);
  addLink(0.8, 1.18, 2.3, 3.15, 1.13, 2.48, 'ub', true);
  addLink(-2.35, 1.18, 2.3, -3.15, 1.13, 2.48, 'ub', false);
  addLink(2.35, 1.18, 2.3, 3.15, 1.13, 2.48, 'ub', false);

  addBox({ title: '平面 1 · L2 A', label: 'L2 A', x: -1.7, y: 4.55, z: 0.85, w: 1.35, h: 0.36, d: 0.5, color: 0x1aa6b8, kind: 'l2',
    blurb: '灵衢互联柜里的 L2，每台 128 口。一个平面接两台 L2。组网页的例子是同一互联柜里的两台设备组成一个平面。光模块按 2+2 保护。' });
  addBox({ title: '平面 1 · L2 B', label: 'L2 B', x: 0.15, y: 4.55, z: 0.85, w: 1.35, h: 0.36, d: 0.5, color: 0x1aa6b8, kind: 'l2',
    blurb: '平面 1 的第二台 L2。刀片端口和 L2 按奇偶口对应，相邻两口成对连接。' });
  addBox({ title: '其余平面 L2', label: 'L2 ×14', x: 1.85, y: 4.55, z: 0.35, w: 1.25, h: 0.32, d: 0.46, color: 0x1aa6b8, kind: 'l2',
    blurb: '1024 卡一共 16 台 L2、8 个平面。这里收成一块，代表平面 2 到平面 8。' });
  addLink(l1x[0], 3.36, 0.05, -1.7, 4.37, 0.85, 'ub', true);
  addLink(l1x[0], 3.36, 0.05, 0.15, 4.37, 0.85, 'ub', false);
  addLink(l1x[0], 3.36, 0.05, 1.85, 4.39, 0.35, 'ub', false);
  for (let i = 1; i < 4; i++) addLink(l1x[i], 3.36, 0.05, 1.85, 4.39, 0.35, 'ub', false);

  addBox({ title: '计算柜 B', label: '计算柜 B', x: 3.45, y: 4.55, z: 2.15, w: 1.2, h: 0.55, d: 0.55, color: C.peer, kind: 'peer',
    blurb: '同一超节点里的另一台计算柜，同样 64 卡。组网图 1 里各计算柜都经自己的 L1 上到同一组 L2。' });
  addLink(-1.7, 4.55, 1.1, 2.85, 4.55, 2.15, 'ub', false);
  addLink(0.15, 4.55, 1.1, 2.85, 4.55, 2.15, 'ub', true);
  addLink(1.85, 4.55, 0.58, 2.85, 4.55, 2.15, 'ub', false);

  addBox({ title: '参数面 Leaf', label: 'RoCE Leaf', x: -1.85, y: 6.05, z: 0.2, w: 1.55, h: 0.34, d: 0.48, color: C.ib, kind: 'leaf',
    blurb: '跨超节点的参数面。每柜出 16 或 32 个 800G RoCE 口，Leaf 上行不收敛。小规模可以只做一层。' });
  addBox({ title: '参数面 Spine', label: 'Spine', x: 0.05, y: 6.05, z: 0.2, w: 1.35, h: 0.34, d: 0.48, color: C.ib, kind: 'spine',
    blurb: '中大规模参数面用 Leaf-Spine，带宽 1:1。同一台 Leaf 到每台 Spine 的链路数相同。' });
  addBox({ title: '另一超节点', label: '超节点 B', x: 1.85, y: 6.05, z: 0.15, w: 1.35, h: 0.34, d: 0.48, color: C.peer, kind: 'peer',
    blurb: '另一个超节点。它和本超节点之间的梯度同步走参数面，不进入对方的 1024 卡灵衢域。' });
  addLink(-3.15, 1.13, 2.62, -1.85, 5.88, 0.2, 'roce', true);
  addLink(3.15, 1.13, 2.62, -1.85, 5.88, 0.2, 'roce', false);
  addLink(3.45, 4.55, 2.15, -1.85, 5.88, 0.2, 'roce', false);
  addLink(-1.85, 6.05, 0.2, 0.05, 6.05, 0.2, 'roce', true);
  addLink(0.05, 6.05, 0.2, 1.85, 6.05, 0.15, 'roce', false);

  addBox({ title: '存储 Spine', label: '存储 Spine', x: -4.15, y: 6.52, z: 0.7, w: 1.05, h: 0.22, d: 0.3, color: C.ib, kind: 'spine',
    blurb: '存储面图里 Leaf 再上到存储区 Spine。计算节点不直接接 Spine。' });
  addBox({ title: '存储 Leaf A', label: '存储 A', x: -4.15, y: 6.16, z: 0.7, w: 0.92, h: 0.22, d: 0.3, color: C.ib, kind: 'eth',
    blurb: '存储面图把每个计算节点的 2×200GE 分别接到两台 Leaf，Leaf 再上到 Spine，上下行 1:1。' });
  addBox({ title: '存储 Leaf B', label: '存储 B', x: -4.15, y: 5.84, z: 0.7, w: 0.92, h: 0.22, d: 0.3, color: C.ib, kind: 'eth',
    blurb: '存储面的第二台 Leaf。计算节点的另一个 200GE 口接到这里。' });
  addBox({ title: '业务汇聚', label: '汇聚', x: -4.15, y: 5.5, z: 0.7, w: 0.92, h: 0.22, d: 0.3, color: C.eth, kind: 'eth',
    blurb: '业务面图里两台接入交换机再上到汇聚交换机。' });
  addBox({ title: '业务接入 A', label: '业务 A', x: -4.15, y: 5.18, z: 0.7, w: 0.92, h: 0.22, d: 0.3, color: C.eth, kind: 'eth',
    blurb: '业务面含带内管理。默认每节点 2×25GE，分别接到两台接入交换机，再汇聚。' });
  addBox({ title: '业务接入 B', label: '业务 B', x: -4.15, y: 4.86, z: 0.7, w: 0.92, h: 0.22, d: 0.3, color: C.eth, kind: 'eth',
    blurb: '业务面的第二台接入交换机。' });
  addBox({ title: '带外管理', label: '带外', x: -4.15, y: 4.52, z: 0.7, w: 0.92, h: 0.22, d: 0.3, color: C.eth, kind: 'eth',
    blurb: '带外管理面走 GE 交换机，只承载设备管理流量。整体组网图把它和管理节点分开画出。' });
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
  addTag('超芯片', -4.4, 1.45, 1.2);
  addTag('机柜内', -4.45, 3.85, -0.05);
  addTag('机柜间', -4.4, 5.25, 0.2);
  addBox({ title: '其余计算托盘', label: '', x: 0, y: 1.2, z: 0.35, w: 6.6, h: 0.18, d: 0.7, color: C.tray, kind: 'tray',
    blurb: '机柜里一共 18 个计算托盘。前面这一层是其中一个，后面这块代表其余 17 个。' });

  const chips = [
    { title: 'Grace A', label: 'Grace', x: -3.15, kind: 'cpu', color: C.cpu, blurb: '第一颗 GB300 超级芯片上的 Grace。框图里 CPU 0 用 C2C 连 GPU 0 和 GPU 1。' },
    { title: 'B300 A0', label: 'B300', x: -1.9, kind: 'gpu', color: C.gpu, blurb: 'B300。企业参考架构写 4 卡合计 1152GB，单卡按 288GB。机柜内 18 条 NVLink 5，双向 1.8 TB/s。' },
    { title: 'B300 A1', label: 'B300', x: -0.7, kind: 'gpu', color: C.gpu, blurb: '同一颗超级芯片上的第二颗 B300。' },
    { title: 'Grace B', label: 'Grace', x: 0.7, kind: 'cpu', color: C.cpu, blurb: '第二颗超级芯片的 Grace。两颗 CPU 之间是 CLink，整个托盘是一个操作系统。' },
    { title: 'B300 B0', label: 'B300', x: 1.9, kind: 'gpu', color: C.gpu, blurb: '第二颗超级芯片的 B300。柜间计算由对应的 ConnectX-8 进入 Quantum-X800。' },
    { title: 'B300 B1', label: 'B300', x: 3.15, kind: 'gpu', color: C.gpu, blurb: '托盘内第四颗 B300。四颗 GPU 一起进入同一个 72 卡 NVLink 域。' },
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
    addBox({ title: `交换托盘 ${i + 1}`, label: i === 4 ? 'NVSwitch' : (i === 0 || i === 8 ? `${i + 1}` : ''), x, y: 3.2, z: 0.05, w: 0.62, h: 0.32, d: 0.48, color: C.nvs, kind: 'nvs',
      blurb: '一个 NVLink 交换托盘里有 2 颗交换芯片。9 个托盘共 18 颗。每颗 B300 向每一颗交换芯片各出 1 条 NVLink 5。' });
  }
  for (const x of gpuX) {
    for (let s = 0; s < swx.length; s++) addLink(x, 1.75, 1.55, swx[s], 3.04, 0.05, 'nvlink', x === gpuX[0] && s === 4);
  }
  addLink(0, 1.29, 0.35, swx[2], 3.04, 0.05, 'nvlink', false);
  addLink(0, 1.29, 0.35, swx[6], 3.04, 0.05, 'nvlink', false);

  gpuX.forEach((x, i) => {
    addBox({ title: `CX-8 · GPU ${i}`, label: i === 0 ? 'CX-8' : '', x, y: 1.05, z: 2.55, w: 0.4, h: 0.22, d: 0.28, color: C.nic, kind: 'nic', labelDy: -0.28, labelDz: 0.2,
      blurb: '计算托盘 4 个 ConnectX-8，每颗 GPU 对应一个 800G 口。用户指南框图写两颗 Grace 各接一对 ConnectX-8。' });
    addLink(i < 2 ? -3.15 : 0.7, 1.4, 1.7, x, 1.16, 2.4, 'pcie', i === 0);
  });

  addBox({ title: 'Q3400 叶子', label: '计算叶子', x: -0.3, y: 4.7, z: 1.2, w: 3.6, h: 0.36, d: 0.58, color: C.ib, kind: 'leaf',
    blurb: '柜间计算网是 Quantum-X800 Q3400，按 rail 对齐。一个 SU 是 8 个机柜。同一 rail 一跳，跨 rail 走 Spine。' });
  gpuX.forEach((x, i) => addLink(x, 1.16, 2.55, -0.3 + (i - 1.5) * 0.7, 4.52, 1.2, 'ib', i === 0));

  addBox({ title: 'Q3400 Spine', label: 'Spine', x: -1.9, y: 6.2, z: 0.25, w: 1.65, h: 0.4, d: 0.56, color: C.ib, kind: 'spine',
    blurb: '跨 rail、跨机柜的计算流量经过 Spine。柜内 GPU 互访走 NVLink 交换托盘。' });
  addLink(-0.3, 4.88, 1.2, -1.9, 6.0, 0.25, 'ib', true);

  addBox({ title: '另一机柜', label: '机柜 B', x: 3.45, y: 4.7, z: 2.35, w: 1.2, h: 0.6, d: 0.6, color: C.peer, kind: 'peer',
    blurb: '第二个 GB300 NVL72。两个机柜不在同一个 NVLink 域里，计算流量改走 InfiniBand。' });
  addLink(1.5, 4.7, 1.2, 2.85, 4.7, 2.35, 'ib', true);

  addBox({ title: 'BlueField-3', label: 'BF3', x: 0, y: 1.05, z: 2.55, w: 0.7, h: 0.22, d: 0.28, color: C.eth, kind: 'bf', labelDy: -0.28,
    blurb: 'SuperPOD 参考架构写每托盘 1 个 BlueField-3，2×400Gb/s，走存储和带内管理。硬件表另写 2 个，见来源说明。' });
  addBox({ title: 'SN5600', label: 'SN5600', x: 1.15, y: 6.2, z: 0.15, w: 1.7, h: 0.38, d: 0.52, color: C.eth, kind: 'eth',
    blurb: '存储和带内管理走 Spectrum-4 SN5600。它不承载 72 卡 NVLink 域里的 GPU 互访。' });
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
  return Object.entries(SYSTEMS).map(([id, sys]) => ({ id, name: sys.name, short: sys.short, tagline: sys.tagline }));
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
    name: sys.name,
    short: sys.short,
    tagline: sys.tagline,
    summary: sys.summary,
    sources: sys.sources,
    notes: sys.notes,
  };
}
