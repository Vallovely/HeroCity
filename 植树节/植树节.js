
var centerX = -3149.5;
var centerY = 67;
var centerZ = -2940.5;
var radius = 30;

// interact函数 - 处理种植树苗
function interact(e) {
    var player = e.player;
    var world = e.player.world;
    var mainHandItem = e.player.mainhandItem;
    
    // 检查事件类型是否为2（方块交互）
    if (e.type != 2) {
        return;
    }
    
    // 检查主手物品名称是否包含'充盈树核'
    if (mainHandItem == null || !mainHandItem.getDisplayName().contains("充盈树核")) {
        return;
    }
    
    // 获取玩家的tempdata
    var tempdata = e.player.tempdata;
    var currentTime = Date.now(); // 当前时间戳（毫秒）
    
    // 检查玩家是否在冷却中
    if (tempdata.get('种植时间') !== undefined) {
        var lastPlantTime = tempdata.get('种植时间');
        var timeDiff = (currentTime - lastPlantTime) / 1000; // 转换为秒
        
        if (timeDiff < 2) { // 冷却时间改为2秒
            var remainingTime = (2 - timeDiff).toFixed(1);
            e.player.message("§c请等待 " + remainingTime + " 秒后再种植树苗！");
            return;
        }
    }
    
    // 检查背包中是否有橡木原木和白桦木原木（各至少一个）
    var oakLogSlot = -1;  // 橡木原木槽位
    var birchLogSlot = -1; // 白桦木原木槽位
    var items = e.player.getInventory().getItems();
    
    for (var i in items) {
        if (items[i] != null) {
            var item = items[i];
            var itemName = item.name; // 物品ID
            var itemDamage = item.itemDamage; // 物品损伤值/元数据
            
            // 检查是否为原木（minecraft:log）
            if (itemName == "minecraft:log") {
                // 橡木原木(meta:0)
                if (itemDamage == 0 && oakLogSlot == -1) {
                    oakLogSlot = parseInt(i);
                }
                // 白桦木原木(meta:2)
                else if (itemDamage == 2 && birchLogSlot == -1) {
                    birchLogSlot = parseInt(i);
                }
            }
        }
        
        // 如果两种原木都找到了，提前结束循环
        if (oakLogSlot != -1 && birchLogSlot != -1) {
            break;
        }
    }
    
    // 检查是否两种原木都有
    if (oakLogSlot == -1 || birchLogSlot == -1) {
        e.player.message("§c背包中需要同时有橡木原木和白桦木原木各至少一个！");
        return;
    }
    
    // 获取方块坐标
    var blockX = e.target.x;
    var blockY = e.target.y;
    var blockZ = e.target.z;
    
    // 计算距离
    var distance = Math.sqrt(
        Math.pow(blockX - centerX, 2) + 
        Math.pow(blockY - centerY, 2) + 
        Math.pow(blockZ - centerZ, 2)
    );
    
    // 检查是否在30格距离内
    if (distance > 30) {
        e.player.message("§c距离目标点太远，必须在30格范围内！");
        return;
    }
    
    // 扣除橡木原木和白桦木原木
    var inventory = e.player.getInventory();
    var oakLog = items[oakLogSlot];
    var birchLog = items[birchLogSlot];
    
    // 扣除橡木原木
    oakLog.setStackSize(oakLog.getStackSize() - 1);
    if (oakLog.getStackSize() <= 0) {
        inventory.setSlot(oakLogSlot, null);
    } else {
        inventory.setSlot(oakLogSlot, oakLog);
    }
    
    // 扣除白桦木原木
    birchLog.setStackSize(birchLog.getStackSize() - 1);
    if (birchLog.getStackSize() <= 0) {
        inventory.setSlot(birchLogSlot, null);
    } else {
        inventory.setSlot(birchLogSlot, birchLog);
    }
    
    // 记录种植时间（开始冷却）- 使用tempdata
    tempdata.put('种植时间', currentTime);
    
    // 在方块上方放置橡木树苗
    var saplingX = blockX;
    var saplingY = blockY + 1;
    var saplingZ = blockZ;
    
    // 放置橡木树苗（数据值0表示橡木树苗）
    world.setBlock(saplingX, saplingY, saplingZ, "minecraft:sapling", 0);
    
    e.player.message("§a已种下树苗，等待生长结果！");
}