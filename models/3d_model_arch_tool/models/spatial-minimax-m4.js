const L = -2.35, R = 2.45;
const STACK_R = L + 1.45;
const SAT_L = R - 1.08;

function box(id, label, x, y, w, h, color, part, extra = {}) {
  return { id, label, x, y, w, h, color, branch: extra.branch || '', part, layer: extra.layer || 0, kind: extra.kind || 'box', size: extra.size || 13, ...extra };
}
function edge(id, source, target, role, path, extra = {}) {
  return { id, source, target, role, path, ...extra };
}

export const minimaxM4Spatial = {
  side: 1,
  root: 'diagram_minimax_m4',
  nodes: [
    box('text_embedding', 'Text\nembedding', L, 1.12, 3.0, 0.95, 'F5D6D7', 'embedding'),
    box('residual_input', '', L, 2.52, 3.1, 0.4, 'E3E6EB', '', { kind: 'text', size: 12 }),
    box('embedding', 'RMSNorm residual', L, 3.48, 3.0, 0.62, 'F5D6D7', 'residual'),
    box('encoder_msa2_0', 'MSA2', L, 4.9, 2.9, 0.64, 'CDE8F4', 'attention', { layer: 0 }),
    box('encoder_dense0', 'Dense FFN', L, 5.84, 2.9, 0.64, '64B4D5', 'ffn', { layer: 0, dense: true }),
    box('encoder_msa2', 'MSA2', L, 7.5, 2.9, 0.64, 'CDE8F4', 'attention', { layer: 2 }),
    box('encoder_dense_la', 'Dense FFN', L, 8.44, 2.9, 0.64, '64B4D5', 'ffn', { layer: 2, dense: true }),
    box('encoder_msa2_moe', 'MSA2', L, 10.35, 2.9, 0.64, 'CDE8F4', 'attention', { layer: 4 }),
    box('encoder_moe', 'MoE', L, 11.3, 2.9, 0.64, 'E3E6EB', 'ffn', { layer: 4 }),
    box('hybrid_note', '64 × (MSA2 + MoE)', R, 12.7, 2.5, 0.32, 'E3E6EB', '', { kind: 'text', size: 12 }),
    box('target_head', 'Output head', L, 14.85, 3.0, 0.7, 'D8D8E9', 'head', { layer: 67 }),
    box('output', 'Output tokens', L, 16.3, 3.0, 0.65, 'E3E6EB', 'head', { kind: 'text' }),

    box('vision_encoder', 'ViT-H\n~631M', R, 0.0, 2.15, 0.78, 'E7E1F0', 'vision'),
    box('vision_embedding', 'Vision\nprojector', R, 1.12, 2.15, 0.78, 'F5D6D7', 'vision'),
    box('candidate_pool', 'Index\nlookahead', R, 7.5, 2.15, 0.88, 'D8D8E9', 'indexer'),
    box('shared_kv', 'Shared KV\n1 × 256', R, 10.35, 2.15, 0.84, 'E9EDF0', 'memory'),
    box('dspark', 'DSpark ×5', R, 14.85, 2.15, 0.85, 'D8D8E9', 'speed', { branch: 'auxiliary' }),
  ],
  edges: [
    edge('vision_input', 'vision_encoder', 'embedding', 'conditional', [[R, 0.39], [R, 2.2], [L, 2.2], [L, 3.17]]),
    edge('text_in', 'text_embedding', 'embedding', 'flow', [[L, 1.6], [L, 3.17]]),
    edge('res_in', 'embedding', 'encoder_msa2_0', 'residual', [[L, 3.79], [L, 4.58]]),
    edge('msa0', 'encoder_msa2_0', 'encoder_dense0', 'flow', [[L, 5.22], [L, 5.52]]),
    edge('dense0', 'encoder_dense0', 'encoder_msa2', 'flow', [[L, 6.16], [L, 7.18]]),
    edge('msa', 'encoder_msa2', 'encoder_dense_la', 'flow', [[L, 7.82], [L, 8.12]]),
    edge('dense_la', 'encoder_dense_la', 'encoder_msa2_moe', 'flow', [[L, 8.76], [L, 10.03]]),
    edge('msa_moe', 'encoder_msa2_moe', 'encoder_moe', 'flow', [[L, 10.67], [L, 10.98]]),
    edge('to_head', 'encoder_moe', 'target_head', 'flow', [[L, 11.62], [L, 14.5]]),
    edge('head_out', 'target_head', 'output', 'flow', [[L, 15.2], [L, 15.95]]),
    edge('index_la', 'candidate_pool', 'encoder_msa2', 'indexer', [[SAT_L, 7.5], [STACK_R, 7.5]]),
    edge('kv', 'shared_kv', 'encoder_msa2_moe', 'indexer', [[SAT_L, 10.35], [STACK_R, 10.35]]),
    edge('draft', 'target_head', 'dspark', 'draft', [[L + 1.5, 14.85], [SAT_L, 14.85]]),
  ],
  frames: [
    { id: 'early_pair', x: L, y: 5.37, w: 3.15, h: 2.1, label: '×2', tx: L - 2.05, ty: 5.37, branch: '', layer: 0, dashed: true },
    { id: 'dense_lookahead', x: L, y: 7.97, w: 3.15, h: 2.1, label: '×2', tx: L - 2.05, ty: 7.97, branch: '', layer: 2, dashed: true },
    { id: 'moe_cell', x: L, y: 10.825, w: 3.35, h: 2.3, label: '×64', tx: L - 2.05, ty: 10.825, branch: '', layer: 4, dashed: false },
  ],
  bounds: [-5.2, 4.6, -0.65, 17.5],
};
