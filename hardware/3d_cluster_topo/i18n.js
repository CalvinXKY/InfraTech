const KEY = 'cluster-lang';

const UI = {
  zh: {
    title: '加速卡互联拓扑',
    description: 'InfraTech 加速卡互联拓扑：对照 A5 1D PoD、A5 PC16、H200、H100、GB200 和 GB300 的卡内、节点内与机器之间连线。',
    github: '打开 GitHub 上的 hardware 目录',
    overview: '总览',
    sources: '来源',
    langSwitch: 'EN',
    langAria: 'Switch to English',
    closeChip: '关闭说明',
    pause: '暂停',
    play: '流动',
    pauseAria: '暂停链路动画',
    playAria: '播放链路动画',
    pkg: '卡内走线',
    lead: '展开指示',
    bend: '折线拐角（绕行连通）',
    nvlink: 'NVLink',
    c2c: 'C2C / D2D',
    ub: '灵衢',
    ib: 'IB / RoCE 计算',
    eth: '以太网',
    pcie: 'PCIe',
    leftTopo: '左侧拓扑',
    rightTopo: '右侧拓扑',
    a5Scale: 'A5 规模',
    a5Scale64: '单柜 64',
    a5Scale1024: '超节点 1024',
    sourceTitle: '构图依据',
    close: '关闭',
    sourceIntro: '芯片基板上的短条是卡内走线，用来说明 GPU/NPU 内部结构。虚线表示把其中一颗卡展开。节点内和机器之间用网络连线。折线拐角只表示绕开器件继续连通，拐角上没有额外设备。重复的交换机和计算节点用一块盒子表示。',
  },
  en: {
    title: 'Accelerator interconnect topology',
    description: 'InfraTech accelerator interconnect topology: compare on-package, in-node, and inter-node links for A5 1D PoD, A5 PC16, H200, H100, GB200, and GB300.',
    github: 'Open the hardware folder on GitHub',
    overview: 'Overview',
    sources: 'Sources',
    langSwitch: '中文',
    langAria: '切换到中文',
    closeChip: 'Close details',
    pause: 'Pause',
    play: 'Flow',
    pauseAria: 'Pause link animation',
    playAria: 'Play link animation',
    pkg: 'On-package traces',
    lead: 'Exploded callout',
    bend: 'Route corner (still connected)',
    nvlink: 'NVLink',
    c2c: 'C2C / D2D',
    ub: 'Unified Bus',
    ib: 'IB / RoCE compute',
    eth: 'Ethernet',
    pcie: 'PCIe',
    leftTopo: 'Left topology',
    rightTopo: 'Right topology',
    a5Scale: 'A5 scale',
    a5Scale64: 'Rack 64',
    a5Scale1024: 'SuperPoD 1024',
    sourceTitle: 'How this drawing is built',
    close: 'Close',
    sourceIntro: 'Short bars on the package are on-package traces that explain GPU/NPU internals. Dashed lines mark which card is exploded. Network links are used inside a node and between machines. A polyline corner only routes around a box and stays connected; there is no extra device at the corner. Repeated switches and compute nodes are collapsed into one box.',
  },
};

let lang = localStorage.getItem(KEY) === 'en' ? 'en' : 'zh';

export function getLang() {
  return lang;
}

export function setLang(next) {
  lang = next === 'en' ? 'en' : 'zh';
  localStorage.setItem(KEY, lang);
}

export function t(key) {
  return UI[lang][key] || UI.zh[key] || key;
}

export function tx(zh, en) {
  return lang === 'en' ? en : zh;
}
