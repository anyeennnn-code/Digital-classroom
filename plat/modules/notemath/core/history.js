NM.def('core/history', function (__req, __exp) {
/** Ngăn xếp hoàn tác / làm lại dựa trên ảnh chụp (snapshot) tài liệu. */
function createHistory({ limit = 100 } = {}) {
  let undoStack = [];
  let redoStack = [];
  return {
    push(snapshot) {
      undoStack.push(snapshot);
      if (undoStack.length > limit) undoStack.shift();
      redoStack = [];
    },
    undo(current) {
      if (!undoStack.length) return null;
      redoStack.push(current);
      return undoStack.pop();
    },
    redo(current) {
      if (!redoStack.length) return null;
      undoStack.push(current);
      return redoStack.pop();
    },
    clear() { undoStack = []; redoStack = []; },
    canUndo: () => undoStack.length > 0,
    canRedo: () => redoStack.length > 0,
    size: () => ({ undo: undoStack.length, redo: redoStack.length }),
  };
}
Object.assign(__exp, { createHistory });
});
