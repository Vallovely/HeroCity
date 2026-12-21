//npc
function tick(e){
    var n = e.npc
    var player = n.world.getNearbyEntities(n.pos,20,1)
    
    for(var i in player){
        var data = player[i].storeddata
        // 获取当前已提交数量，如果没有则设为0
        var submittedFruit = data.get("已提交果木") || 0
        var submittedHard = data.get("已提交硬果木") || 0
        
        e.API.executeCommand(n.world,
            'title ' + player[i].name + 
            ' actionbar [{"text":"提交果木:' + submittedFruit + '/2000","color":"yellow"},' +
            '{"text":"  |  ","color":"white"},' +
            '{"text":"提交硬果木:' + submittedHard + '/128","color":"yellow"}]'
        )
    }
}

function interact(e){
    var n = e.npc
    var player = e.player
    var mainhandItem = player.getMainhandItem()
    var data = player.storeddata
    
    // 初始化存储数据
    if(data.get("已提交果木") == null) data.put("已提交果木", 0)
    if(data.get("已提交硬果木") == null) data.put("已提交硬果木", 0)
    
    var submittedFruit = data.get("已提交果木")
    var submittedHard = data.get("已提交硬果木")
    if(!e.player.isSneaking()){
        return;
    }
    // 检查主手物品是否为果木
    if(mainhandItem != null && mainhandItem.displayName.contains("§a果木材")) {
        var count = mainhandItem.getStackSize()
        
        // 检查是否超过上限
        if(submittedFruit + count > 2000){
            e.player.mainhandItem.setStackSize(count - (2000 - submittedFruit)) // 只扣除能提交的数量
        
            var canAccept = 2000 - submittedFruit
            if(canAccept <= 0){
                player.message("§c果木已提交满2000个，无法再提交！")
                return
            }
            count = canAccept
        }else{
            e.player.setMainhandItem(null)
        }
        
        // 扣除物品

        
        // 更新提交数量
        data.put("已提交果木", submittedFruit + count)
        
        // 给予金钱奖励：每个果木60游戏元
        e.API.executeCommand(n.world, "eco give " + player.name + " " + (count * 80))
        
        player.message("§a成功提交§e" + count + "个§a果木，获得§e" + (count * 80) + "￥§a！")
        
    } 
    // 检查主手物品是否为硬果木
    else if(mainhandItem != null && mainhandItem.displayName.contains("§a硬果木材")){
        var count = mainhandItem.getStackSize()
        

        // 检查是否超过上限
        if(submittedHard + count > 128){
            e.player.getMainhandItem().setStackSize(count- (128 - submittedHard)) // 只扣除能提交的数量
            
            var canAccept = 128 - submittedHard
            if(canAccept <= 0){
                player.message("§c硬果木已提交满128个，无法再提交！")
                return
            }
            count = canAccept
        }else{
            e.player.setMainhandItem(null)
        }
        
        // 扣除物品
        
        
        // 更新提交数量
        data.put("已提交硬果木", submittedHard + count)
        
        // 给予树杈奖励：每2个硬果木给1个树杈
        var branches = Math.floor((submittedHard + count) / 2) - Math.floor(submittedHard / 2)
        
        if(branches > 0){
            e.API.executeCommand(n.world, "mm i give " + player.name + " 树妖枝杈 " + branches)
            player.message("§a成功提交§e" + count + "个§a硬果木，获得§e" + branches + "个§a树妖枝杈！")
        } else {
            player.message("§a成功提交§e" + count + "个§a硬果木，还需§e" + (2 - (submittedHard + count) % 2) + "个§a才能兑换树杈！")
        }
        
    } else {
        player.message("§c请手持果木或硬果木进行提交！")
    }
}