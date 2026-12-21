/**
 * @brief 实例
 */
function interact(e){
    var damage=getPingLuoSx(e.player,"Damage")
    for(var i=0;i<damage.length;i++){
        e.player.message(damage[i])
    }
}
/**
 * @param {IPlayer} player
 * @param {String} attributeName 
 * @returns 属性
 * @brief 获取player在SX-Attribute插件中的attributeName属性值
 * @version SX-Attribute 2.x
 * @author Ping_luo 2026/7/27
 */
function getPingLuoSx(player, attributeName) {
    try {
        //IPlayer转BukkitPlayer
        var Bukkit = Java.type("org.bukkit.Bukkit");
        var bukkitPlayer = Bukkit.getPlayer(player.getName());
        if (bukkitPlayer == null) return null;
        //访问SX类加载器
        var sx = Bukkit.getPluginManager().getPlugin("SX-Attribute");
        if (sx == null) sx = Bukkit.getPluginManager().getPlugin("SXAttribute");
        if (sx == null) return null;
        var loader = sx.getClass().getClassLoader();
        //获取java.lang.Class实例
        var sxClass = loader.loadClass("github.saukiya.sxattribute.SXAttribute");
        //对Class实例，反射使用静态方法getApi()，获取api实例
        var api = sxClass.getMethod("getApi").invoke(null);
        //主逻辑
        var data = api.getEntityAllData(bukkitPlayer);
        var subAttr = data.getSubAttribute(attributeName);
        if (subAttr == null) return [];
        return subAttr.getAttributes();
    } catch (e) {
        return [];
    }
}