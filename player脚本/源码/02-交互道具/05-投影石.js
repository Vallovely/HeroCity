// sheet10 投影石
function interact(event) {
    var player = event.player;
    var item1 = player.mainhandItem;

    // 1. 基本守卫
    if (!item1 || item1.isEmpty()) return;
    if (player.world.getName() != 'world') return;
    if (event.type != 2) return;
   // if (!item1.displayName.contains('投影石')) return;
    if (!event.target) return; // 必须点到实体/方块

    var lore = item1.getLore();
    if (!lore || lore.length == 0) return;

    // 2. 用普通 for 循环，下标是数字
    for (var i = 0; i < lore.length; i++) {
        if (lore[i].contains("为你作战")) {
            //player.message("debug: matched line " + i + " / total " + lore.length);

            // 3. 关键修复：判断下一行存在
            if (i + 1 >= lore.length) {
                player.message("§cLore 格式错误：'为你作战' 必须是倒数第二行");
                return;
            }

            var nextLore = lore[i + 1];
            // 去掉前缀后 trim，避免 § 格式符和空格导致克隆名不匹配
            var cleanLore = nextLore.length >= 3
                ? nextLore.substring(2).trim()
                : nextLore.trim();

            //player.message("debug: spawning clone [" + cleanLore + "] in tab 9");

            try {
                // 4. spawnClone(x, y, z, tab, name)
                player.world.spawnClone(
                    event.target.x,
                    event.target.y + 1,
                    event.target.z,
                    9,
                    cleanLore
                );
            } catch (e) {
                player.message("§c召唤失败：" + e.getMessage());
                return;
            }

            // 5. 消耗物品
            if (item1.getStackSize() > 1) {
                item1.setStackSize(item1.getStackSize() - 1);
            } else {
                player.setMainhandItem(null);
            }
            return; // 匹配到就退出，避免重复触发
        }
    }
}
