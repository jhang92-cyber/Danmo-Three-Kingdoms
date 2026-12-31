/**
 * Phaser 3 輕量行為樹系統
 * 用法：在 Scene 的 update 中呼叫 tree.tick(context)
 */

export const Status = {
  SUCCESS: 'SUCCESS',
  FAILURE: 'FAILURE',
  RUNNING: 'RUNNING'
};

export class Node {
  tick(context) {
    throw new Error('tick() must be implemented');
  }
}

export class Selector extends Node {
  constructor(children = []) {
    super();
    this.children = children;
  }

  tick(context) {
    for (const child of this.children) {
      const status = child.tick(context);
      if (status !== Status.FAILURE) {
        return status;
      }
    }
    return Status.FAILURE;
  }
}

export class Sequence extends Node {
  constructor(children = []) {
    super();
    this.children = children;
  }

  tick(context) {
    for (const child of this.children) {
      const status = child.tick(context);
      if (status !== Status.SUCCESS) {
        return status;
      }
    }
    return Status.SUCCESS;
  }
}

export class Condition extends Node {
  constructor(fn) {
    super();
    this.fn = fn;
  }

  tick(context) {
    return this.fn(context) ? Status.SUCCESS : Status.FAILURE;
  }
}

export class Action extends Node {
  constructor(fn) {
    super();
    this.fn = fn;
  }

  tick(context) {
    return this.fn(context);
  }
}

export class BehaviorTree {
  constructor(root) {
    this.root = root;
  }

  tick(context) {
    return this.root.tick(context);
  }
}

// ==================== Decorator 節點 ====================

/** 反轉子節點結果（Success ↔ Failure），Running 不變 */
export class Inverter extends Node {
  constructor(child) {
    super();
    this.child = child;
  }

  tick(context) {
    const status = this.child.tick(context);
    if (status === Status.SUCCESS) return Status.FAILURE;
    if (status === Status.FAILURE) return Status.SUCCESS;
    return status;
  }
}

/** 無論子節點結果為何，都回傳 Success（Running 除外） */
export class Succeeder extends Node {
  constructor(child) {
    super();
    this.child = child;
  }

  tick(context) {
    const status = this.child.tick(context);
    return status === Status.RUNNING ? Status.RUNNING : Status.SUCCESS;
  }
}

/** 無論子節點結果為何，都回傳 Failure（Running 除外） */
export class Failer extends Node {
  constructor(child) {
    super();
    this.child = child;
  }

  tick(context) {
    const status = this.child.tick(context);
    return status === Status.RUNNING ? Status.RUNNING : Status.FAILURE;
  }
}

/** 重複執行子節點指定次數 */
export class Repeater extends Node {
  constructor(child, times = 1) {
    super();
    this.child = child;
    this.times = times;
    this.count = 0;
  }

  tick(context) {
    if (this.count >= this.times) {
      this.count = 0;
      return Status.SUCCESS;
    }

    const status = this.child.tick(context);
    if (status === Status.RUNNING) return Status.RUNNING;

    this.count++;
    if (this.count >= this.times) {
      this.count = 0;
      return Status.SUCCESS;
    }
    return Status.RUNNING;
  }
}

/** 一直執行直到子節點回傳 Failure */
export class UntilFail extends Node {
  constructor(child) {
    super();
    this.child = child;
  }

  tick(context) {
    const status = this.child.tick(context);
    if (status === Status.FAILURE) return Status.SUCCESS;
    return Status.RUNNING;
  }
}

/** 冷卻裝飾器：子節點成功後進入冷卻 */
export class Cooldown extends Node {
  constructor(child, cooldownMs = 1000) {
    super();
    this.child = child;
    this.cooldownMs = cooldownMs;
    this.lastSuccessTime = 0;
  }

  tick(context) {
    const now = context.time || Date.now();
    if (now - this.lastSuccessTime < this.cooldownMs) {
      return Status.FAILURE;
    }

    const status = this.child.tick(context);
    if (status === Status.SUCCESS) {
      this.lastSuccessTime = now;
    }
    return status;
  }
}
