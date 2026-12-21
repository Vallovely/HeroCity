// 初始化三维数组
var treeArray = {};
var centerX = -3149.5;
var centerY = 67;
var centerZ = -2940.5;
var radius = 30;
// tick函数 - 每半秒执行一次
function tick(e) {
    var world = e.npc.world;
    
    // 计算搜索范围
    var minX = Math.floor(centerX - radius);
    var maxX = Math.ceil(centerX + radius);
    var minY = Math.floor(centerY - 5);
    var maxY = Math.ceil(centerY + 5);
    var minZ = Math.floor(centerZ - radius);
    var maxZ = Math.ceil(centerZ + radius);
    
    // 遍历范围内的所有方块
    for (var x = minX; x <= maxX; x++) {
        for (var y = minY; y <= maxY; y++) {
            for (var z = minZ; z <= maxZ; z++) {
                // 获取方块
                var block = world.getBlock(x, y, z);
                
                if (block != null && block.name == "minecraft:sapling") {
                    // 创建坐标键
                    var coordKey = x + "," + y + "," + z;
                    
                    // 检查三维数组中是否有这个坐标的记录
                    if (treeArray[coordKey]==undefined) {
                        // 如果没有记录，初始化为0
                        treeArray[coordKey] = 0;
                    } else {
                        // 有记录，增加计数
                        treeArray[coordKey] = treeArray[coordKey] + 1;
                    }
                    
                    var currentValue = treeArray[coordKey];
                    
                    // 如果当前值是偶数，生成happyVillager粒子
                    if (currentValue % 2 == 0 && currentValue < 16) {
                        world.spawnParticle("happyVillager", x + 0.5, y + 0.8, z + 0.5, 0.2, 0.2, 0.2, 1, 2);
                        e.npc.say("树苗 " + coordKey + " 当前值: " + treeArray[coordKey]+' '+treeArray[x+1+','+y+','+z]);
                    }
                    
                    // 如果当前值达到16，执行长大逻辑
                    if (currentValue >= 16) {
                        // 触发生长事件
                        var random = Math.random();
                        
                        if (random < 0.8) {
                            // 80%概率生成小果树
                            world.spawnClone(x + 0.5, y, z + 0.5, 4, "小果树");
                            world.spawnParticle("happyVillager", x + 0.5, y + 0.8, z + 0.5, 0.2, 0.2, 0.2, 1, 15);
                            
                            // 删除树苗
                            world.setBlock(x, y, z, "minecraft:air", 0);
                        } else if (random < 0.85) {
                            // 5%概率生成大果树
                            world.spawnClone(x + 0.5, y, z + 0.5, 4, "大果树");
                            world.spawnParticle("happyVillager", x + 0.5, y + 0.8, z + 0.5, 0.2, 0.2, 0.2, 1, 15);
                            
                            // 删除树苗
                            world.setBlock(x, y, z, "minecraft:air", 0);
                        } else {
                            // 15%概率枯萎
                            // 放置一个枯死的灌木
                            world.setBlock(x, y, z, "minecraft:deadbush", 0);
                            world.spawnParticle("smoke", x + 0.5, y + 0.8, z + 0.5, 0.2, 0.2, 0.2, 1, 10);
                        }
                        
                        // 从三维数组中删除这个坐标的记录
                        delete treeArray[coordKey];
                    }
                } else {
                    // 如果这个位置不是树苗，但三维数组中有记录，删除记录
                    var coordKey = x + "," + y + "," + z;
                    if (treeArray[coordKey]) {
                        delete treeArray[coordKey];
                    }
                }
            }
        }
    }
}