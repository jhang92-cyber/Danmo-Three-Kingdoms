/**
 * 敵方 AI 範例（使用 BehaviorTree）
 * 可直接在 Phaser Scene 中使用
 */

import { BehaviorTree, Selector, Sequence, Condition, Action, Status } from './BehaviorTree.js';

export function createEnemyBehaviorTree() {
  return new BehaviorTree(
    new Selector([
      // 1. 處理控制狀態
      new Sequence([
        new Condition(ctx => ctx.enemy.isControlled()),
        new Action(ctx => handleControlState(ctx.enemy))
      ]),

      // 2. 精英／Boss 技能
      new Sequence([
        new Condition(ctx => ctx.enemy.isEliteOrBoss?.()),
        new Condition(ctx => ctx.enemy.skillReady),
        new Condition(ctx => shouldCastSkill(ctx.enemy)),
        new Action(ctx => {
          ctx.enemy.castSkill();
          return Status.SUCCESS;
        })
      ]),

      // 3. 正常移動
      new Sequence([
        new Action(ctx => {
          moveAlongPath(ctx.enemy);
          return Status.SUCCESS;
        }),
        new Condition(ctx => ctx.enemy.reachedEnd),
        new Action(ctx => {
          ctx.onReachEnd?.(ctx.enemy);
          return Status.SUCCESS;
        })
      ])
    ])
  );
}

function handleControlState(enemy) {
  if (enemy.stunned) {
    enemy.body?.setVelocity(0, 0);
    return Status.SUCCESS;
  }
  if (enemy.knockback) {
    // 簡單擊退範例
    enemy.body?.setVelocity(enemy.knockback.x, enemy.knockback.y);
    return Status.SUCCESS;
  }
  if (enemy.silenced) {
    return Status.FAILURE; // 仍可移動
  }
  return Status.FAILURE;
}

function shouldCastSkill(enemy) {
  if (enemy.hpPercent < 0.4) return true;
  if (enemy.nearbyAllies >= 3) return true;
  return enemy.skillReady;
}

function moveAlongPath(enemy) {
  if (!enemy.path || enemy.pathIndex >= enemy.path.length) {
    enemy.reachedEnd = true;
    return;
  }

  const target = enemy.path[enemy.pathIndex];
  const speed = enemy.speed * (enemy.slowMultiplier || 1);

  // Phaser 範例移動（需依實際專案調整）
  const angle = Phaser.Math.Angle.Between(enemy.x, enemy.y, target.x, target.y);
  enemy.body?.setVelocity(
    Math.cos(angle) * speed,
    Math.sin(angle) * speed
  );

  if (Phaser.Math.Distance.Between(enemy.x, enemy.y, target.x, target.y) < 10) {
    enemy.pathIndex++;
  }
}

/**
 * 使用範例（在 Phaser Scene 中）
 *
 * create() {
 *   this.enemyTree = createEnemyBehaviorTree();
 * }
 *
 * update(time, delta) {
 *   this.enemies.forEach(enemy => {
 *     this.enemyTree.tick({
 *       enemy,
 *       onReachEnd: (e) => {
 *         this.playerLives--;
 *         e.destroy();
 *       }
 *     });
 *   });
 * }
 */
