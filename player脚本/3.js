//sheet3
//套装专用页

//饕餮系列

function tick(e){
    if(e.player.getHunger()<=12){
        effect(e.player ,[{Potion:5,Effect:4,Tick:3}] ,null ,["§E§L◇§5饕餮颅冠§e§l◇","§E§L◇§5饕餮皮甲§e§l◇","§E§L◇§5饕餮皮裤§e§l◇","§E§L◇§5饕餮皮靴§e§l◇"], null, null, 2)
        effect(e.player ,[{Potion:5,Effect:9,Tick:3}] ,null ,["§E§L◇§5饕餮颅冠§e§l◇","§E§L◇§5饕餮皮甲§e§l◇","§E§L◇§5饕餮皮裤§e§l◇","§E§L◇§5饕餮皮靴§e§l◇"], null, null, 4)
    }
    effect(e.player ,[{Potion:15,Effect:1,Tick:3}] ,null ,["§e§l◇§5伊尔的眼罩§e§l◇§f",null,null,null], null, null, 1)
    effect(e.player ,[{Potion:1,Effect:1,Tick:3}] ,null ,["§e§l◇§5伊尔的眼罩§e§l◇§f",null,null,null], null, null, 1)
    effect(e.player ,[{Potion:1,Effect:1,Tick:3}] ,null ,["§E§L◇§5神经接入式合金颅骨§e§l◇","§E§L◇§5合金肋笼铠甲§e§l◇","§E§L◇§5自适应合金胫甲§e§l◇","§E§L◇§5全包围式合金胫靴§e§l◇"], null, null, 2)
    effect(e.player ,[{Potion:1,Effect:2,Tick:3}] ,null ,["§E§L◇§5神经接入式合金颅骨§e§l◇","§E§L◇§5合金肋笼铠甲§e§l◇","§E§L◇§5自适应合金胫甲§e§l◇","§E§L◇§5全包围式合金胫靴§e§l◇"], null, null, 4)
}

/*
外部写入判断条件

effect 数组 需要格式[{Potion:5,Effect:6,Tick:1}] 默认无粒子
potion - 药水id
effect - 效果等级
tick - 持续时间/s
message - 播报(选填 不要就填null)

armor 数组 [ 头盔 胸甲 护腿 靴子 ] 如无请填""
main - 主手 
off - 副手

item - 需要的套装件数
*/
function effect(entity,effect,message,armor,main,off,item){
var m = 0

for(var i = 0;i < armor.length;i++){
if( armor[i]!=null&&entity.getArmor(3-i).displayName.contains(armor[i]) )
    m++
}

if(main != null){
if( entity.mainhandItem.displayName.contains(main))
    m++
}
    
if(off != null){
if( entity.offhandItem.displayName.contains(off) )
    m++ 
}

    if( m >= item){
     for(var i in effect){
     entity.addPotionEffect(effect[i].Potion, effect[i].Tick,  effect[i].Effect-1, true)
     }
     if(message != null) entity.message(message)
    }

}