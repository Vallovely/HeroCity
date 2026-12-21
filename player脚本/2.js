//sheet2
//装备技能页
//狂战斧技能:每三次普攻获得一层狂战印记
//每层印记叠加一级力量效果与固定3s持续时间 
//最高十层 印记存留五秒
//右键可释放印记 冷却时间为印记层数*18s
var m = 0
function damagedEntity(e){
var p = e.player
var item = p.mainhandItem
var temp = p.tempdata
var time = new Date().getTime()

if( item.displayName == "§E§L◇§5生命逆流§e§l◇"){
temp.put("狂战战意", time+5000 )
    if( m >= 3 && temp.get("狂战印记") < 10){
        temp.put("狂战印记", temp.get("狂战印记")+1)
        p.addPotionEffect(5, 3, temp.get("狂战印记")-1, true)
        m = 0
    }else
        m++
    
}

if (item.displayName.indexOf("畸骨长剑") !== -1) {
    var randomValue = num(0, 1);
    if (randomValue <= 0.2) {
        e.damage = e.damage * 2;
    } else if (randomValue >= 0.9) {
        e.damage = e.damage * 0.5;
    }
  }
}
  
var i = 0

function tick(e){
var p = e.player
var temp = p.tempdata
var time = new Date().getTime()

if( temp.get("狂战印记") >= 1 ){

    if( i > 10 && temp.get("狂战战意") <= time){
        i=0
        temp.put("狂战印记", 0)
        p.message("§4§l你的怒火逐渐平息...")
    }else
        i++

}

}

function num(min,max){  
return Number( ( (Math.random() * (max - min ) ) + min ).toFixed(3) )
}