// Minimal state gate. Caller owns AbortController, network, authorization and UI.
export function createRequestGate() {
  let current = 0;
  return {
    begin() { return ++current; },
    invalidate() { current++; },
    accepts(id) { return id === current && id > 0; }
  };
}
export function actionState({ loading=false, pending=false, error=null, empty=false, saved=false }) {
  if (pending) return { kind: 'pending', label: '等待确认', disabled: true };
  if (loading) return { kind: 'loading', label: '加载中', disabled: true };
  if (error) return { kind: 'error', label: '查询或重试', disabled: false };
  if (saved) return { kind: 'saved', label: '已保存', disabled: false };
  if (empty) return { kind: 'empty', label: '暂无内容', disabled: false };
  return { kind: 'ready', label: '继续', disabled: false };
}
