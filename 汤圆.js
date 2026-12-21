function interact(e){
    var p = e.player;
    if(p.mainhandItem!=null){
        var lore=p.mainhandItem.getLore();
        for(var i in lore){
            if(lore[i].contains("食物")){
                e.player.timers.stop(1)
                e.player.timers.start(1,30,true);
            }
        }
    }
}
function timer(e){
    if(e.id==1){
        if(e.player.isSneaking()){
            if(e.player.mainhandItem!=null){
                var item=e.player.mainhandItem;
                if(item.getDisplayName()=="§e§l◇§§§dP.L的冬至饺子§e§l◇§f"||item.getDisplayName()=="§e§l◇§§§dP.L的冬至元宵§e§l◇§f"){
                    var lores=item.getLore();
                    for(var i in lores){
                        if(lores[i].contains("还能再吃")){
                            var str=lores[i];
                            var num=parseInt(str.substring(str.indexOf("§2")+2,str.indexOf("/")));
                            if(num>1){
                                num-=1;
                                lores[i]="§e§l◆§f还能再吃§2"+num+"/500§f口"
                                if(lores[i+1].contains("大粪")){
                                    //反胃
                                }else if(lores[i+1].contains("冰块")){
                                    //迟缓
                                }else if(lores[i+1].contains("辣椒")){
                                    //增伤
                                }else if(lores[i+1].contains("水果")){
                                    //回血
                                }else if(lores[i+1].contains("五仁")){
                                    //抗性
                                }else if(lores[i+1].contains("羽毛")){
                                    //速度
                                }else if(lores[i+1].contains("闪电")){
                                    //急迫
                                }
                                var value=Math.random()*100;
                                if(value<5){
                                    lores[i+1]='§e§l◆§f下一口是...§6§l大粪馅！§f哈哈哈哈。'
                                    e.player.message("§d§l欸...就算是§6§l大粪馅§d§l也要好好吃掉哦~");
                                }else if(value<10){
                                    lores[i+1]='§e§l◆§f下一口是...§b§l冰块馅！§f冷飕飕的哦~'
                                    e.player.message("§d§l接下来是§b§l冰冰的§d§l♥~");
                                }else if(value<28){
                                    lores[i+1]='§e§l◆§f下一口是...§c§l辣椒馅！§f热起来了吗？'
                                    e.player.message("§d§l下一口是§c§l热热的§d§l哦♥~");
                                }else if(value<46){
                                    lores[i+1]='§e§l◆§f下一口是...§a§l水果馅！§f感到被治愈了吗~'    
                                    e.player.message("§d§l下一口是§a§l甜甜的水果馅§d§l♥~");
                                }else if(value<64){
                                    lores[i+1]='§e§l◆§f下一口是...§b§l五仁馅！§f变得硬硬的吧！~'
                                    e.player.message("§d§l下一口吃了会§b§l变硬§d§l♥~");
                                }else if(value<82){
                                    lores[i+1]='§e§l◆§f下一口是...§f§l羽毛馅！§f轻飘飘的感觉~'
                                    e.player.message("§d§l下一口是§a§l轻飘飘§d§l的哦♥~");
                                }else{
                                    lores[i+1]='§e§l◆§f下一口是...§e§l闪电馅！§f电光火石~'
                                    e.player.message("§d§l下一口...会让你动作变得很§a§l快！~");
                                    
                                }
                                item.setLore(lores);
                            }else{
                                e.player.message("§d§l最后一口要好好留下来等我哦♥~");
                            }
                        }
                    }
                }
            }
        }
        e.player.timers.stop(1);
    }
}
//共有 大粪 冰块 辣椒 水果 五仁 羽毛 闪电 这些口味