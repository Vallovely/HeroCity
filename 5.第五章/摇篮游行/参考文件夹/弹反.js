//设计哲学：玩家侧只记录右键弹反的时间、给冷却；npc侧只在发动相应攻击的时候读取这个时间、做时间判定、给予效果（不一定是,meleeAttack，可以内嵌到任何一段脚本逻辑里：即弹反与否只对应两种效果分支）
//player脚本
function interact(e){
        var ms = Date.now();          
        e.player.message('本次按下R的时间'+ms);
        var label = e.player.tempdata.get('上次弹反时间')
        if(!label||(ms-label>=1200)||label=='real'){
            e.player.tempdata.put('上次弹反时间',ms)
            e.player.message('你发动了弹反')
            e.player.message('上次弹反时间'+label)
        }
}
//npc脚本
function meleeAttack(e){
var t=e.target.tempdata.get('上次弹反时间')
if(t&&Math.abs(Date.now()-t)<=400){
e.target.message('你成功挡下了我的攻击')
e.target.tempdata.put("上次弹反时间",'real')
e.damage=0
}
e.npc.say(t)
e.npc.say(Date.now()-t)
}

