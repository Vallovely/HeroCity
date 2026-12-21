/**
 * @brief 功能类
 */
/**
 * @brief 造成有伤害来源的伤害，替代IEntity.damage(float)
 * @param target 受伤害的实体
 * @param source 伤害来源实体
 * @param amount 伤害数值
 * @author pingluo
 * @version 2026.6.18
 */
function damage(target, source, amount) {
    var NullPointerException = Java.type("java.lang.NullPointerException");
    var NpcDamageSource = Java.type("noppes.npcs.NpcDamageSource");

    if (target == null) throw new NullPointerException("target");
    if (source == null) throw new NullPointerException("source");
    var damageSource = new NpcDamageSource("mob", source.getMCEntity());
    target.getMCEntity().func_70097_a(damageSource, amount);
}
/** 
 * @brief tempdata用法 
 * @param player IPlayer实例
 * @param key 键
 * @param value 值
 * @author pingluo
 * @version 2026.6.18
 */
function getTempdata(player, key) {
    return player.getTempdata().get(key);
}
function setTempdata(player, key, value) {
    player.getTempdata().put(key, value);
}



/** 
 * @brief 显示类
 */
/**
 * @brief 在player屏幕中间显示text
 * @param player IPlayer实例 
 * @param event IEvent实例 触发器
 * @param position 显示位置 0为标题，1为副标题，2为动作栏
 */
function showText(text, player, event, position){
     event.API.executeCommand(player.world,'title ' + player.getName() + ' title {"text":" "}');
     if(position==0){
            event.API.executeCommand(player.world,'title ' + player.getName() + ' title {"text":'+text+',"color":"red"}');
     }else if(position==1){
            event.API.executeCommand(player.world,'title ' + player.getName() + ' subtitle {"text":'+text+',"color":"red"}');
     }else if(position==2){
            event.API.executeCommand(player.world,'title ' + player.getName() + ' actionbar {"text":'+text+',"color":"red"}');
     }
}
/** 
 * @brief 生成进度条字符串
 * @param now 当前数值
 * @param total 总数值
 * @author pingluo
 * @version 2026.6.18
 */
function accumulatebar(now,total){
    var percent = now / total;
    var progress = Math.floor(percent * 20);
    var bar = "§7[";
    for(var i = 0; i < 20; i++){
        if (i < progress) {
            bar += "§a|";
        } else {
            bar += "§7|";
        }       
    }
    bar += "§7]";   
    return bar+"§a";
}
/**
 * @brief 生成粒子
 * @param world 粒子所在世界实例
 * @param x 粒子生成坐标x
 * @param y 粒子生成坐标y
 * @param z 粒子生成坐标z
 * @param particle 粒子名称
 * @param dx 粒子速度x
 * @param dy 粒子速度y
 * @param dz 粒子速度z
 * @param dv 粒子速度随机偏移
 * @param count 粒子数量
 * @author pingluo
 * @version 2026.6.18
 */
function spawnParticle(world, x, y, z, particle, dx, dy, dz, dv, count){
    world.spawnParticle(particle, x, y, z, dx, dy, dz, dv, count);
}

/**
 * @brief 几何类
 */
/**
 * @brief 获取玩家视线单位向量
 * @param player 
 * @author pingluo
 * @version 2026.6.18
 */
function looking_E_Vector(player){
    var coordinate=player.getMCEntity().func_70676_i(1);
	var x = coordinate.field_72450_a;
	var y = coordinate.field_72448_b;
	var z = coordinate.field_72449_c;
    return [x,y,z];
}
/**
 * @brief 标准化向量
 * @param args 任意维度的向量分量
 * @author pingluo
 * @version 2026.6.18
 */
function standardVector(...args){
    var length = Math.sqrt(args.reduce((sum, arg) => sum + arg * arg, 0));
    if (length === 0) {
        return args.map(() => 0);
    }
    return args.map(arg => arg / length);
}
/**
 * @brief 计算两个向量之间的夹角（弧度）
 */
function angle(vector1, vector2){
    var dim=Math.min(vector1.length, vector2.length);
    var dotProduct = 0;
    var magnitude1 = 0;
    var magnitude2 = 0;
    for (var i = 0; i < dim; i++) {
        dotProduct += vector1[i] * vector2[i];
        magnitude1 += vector1[i] * vector1[i];
        magnitude2 += vector2[i] * vector2[i];
    }
    var cosine = dotProduct / (Math.sqrt(magnitude1) * Math.sqrt(magnitude2));
    return Math.acos(cosine);
}
