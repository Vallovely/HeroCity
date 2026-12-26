//sheet1
//修bug及小功能专用页
//1.防枪主手右键格挡
function interact(c){
var p = c.player
var item = p.mainhandItem
if (!item) return;
for(var i = 23;i<27;i++){
    if( item.name.indexOf("gun") == i){
        p.message("§c枪类物品只能放在副手使用!")
        c.setCanceled(1)
    }
  }
}




//3挖掘机bug修复
function attack(event){
    var item1 = event.player.mainhandItem;
    var item2 = event.player.offhandItem;
    var lore = item1.getLore();
    var lore2 = item2.getLore();
    if(event.player.world.getName()=='world'){
        for(var i in lore){
            if(lore[i].contains("挖穿一切，直达地心!")){
                event.player.message('当前主手物品禁止在此世界使用')
                event.setCanceled(true)
                return;
            }
        }
        for(var j in lore2){
            if(lore2[j].contains("挖穿一切，直达地心!")){
                event.player.message('当前副手手物品禁止在此世界使用')
                event.setCanceled(true)
                return;
            }
        }
    }
}
//4.随身末影箱
function keyPressed(e){
var p = e.player
if( e.key == 67 ){
    p.getMCEntity().func_71007_a(p.getMCEntity().func_71005_bN())
  }
}

//5.许愿池
function tick(e){
var p = e.player
var data = p.storeddata
var day = new Date().getDay()

if( data.get("当前时间") != day){

data.put("许愿池次数", 10)
data.put("当前时间", day)

}
}

//6.沙包木桩 && 货币转换


function getPlayerBalance(player) {
  try {
    var PluginManager = Java.type("org.bukkit.plugin.PluginManager");
    var File = Java.type("java.io.File");
    var Scanner = Java.type("java.util.Scanner");
    var Bukkit = Java.type("org.bukkit.Bukkit");

    var pluginManager = Bukkit.getPluginManager();
    var essPlugin = pluginManager.getPlugin("Essentials");

    if (essPlugin == null) {
      return 0; // 插件不存在，返回0
    }

    var essDataFolder = essPlugin.getDataFolder();
    var uuid = player.getUUID().toString();
    var filePath = new File(essDataFolder, "userdata/" + uuid + ".yml").getAbsolutePath();

    var file = new File(filePath);
    if (!file.exists()) {
      return 0; // 文件不存在，返回0
    }

    var content = "";
    var scanner = new Scanner(file);
    while (scanner.hasNextLine()) {
      content += scanner.nextLine() + "\n";
    }
    scanner.close();

    var moneyMatch = content.match(/money:\s*'([^']+)'/);
    var rawAmount = moneyMatch ? moneyMatch[1] : null;

    if (!rawAmount) {
      return 0; // 没有money字段，返回0
    }

    // 移除逗号并转换为数字
    return parseFloat(rawAmount.replace(/,/g, ''));

  } catch (ex) {
    return 0; // 出错时返回0
  }
}

function chat(e) {
  var player = e.player;

  // 原有的木桩系统
  if(e.player.getTempdata().get("木桩")==1){
    var entity = player.world.getNearbyEntities(player.pos, 5, 0);
    var health = parseInt(e.message, 10);

    if(health > 0){
      for(var i in entity){
        if(entity[i].getName() == "沙包烛光"){
          if(health > entity[i].getMaxHealth()){
            entity[i].say("§a"+e.player.getName()+"§d将沙包烛光血量设为了§a"+health+',§f烛光更加耐揍了呢§d❤');
            print("§a"+e.player.getName()+"§d将沙包烛光血量设为了§a"+health+',§f烛光更加耐揍了呢§d❤')
          }else if(health < entity[i].getMaxHealth()){
            entity[i].say("§a"+e.player.getName()+"§d将沙包烛光血量设为了§a"+health+',§f烛光更加敏感了呢§d❤');
          }else{
            entity[i].say("§a"+e.player.getName()+"§d什么都没对我做呜呜");
          }
          entity[i].setMaxHealth(health);
          entity[i].setHealth(health);
        }
      }
    }else{
      for(var i in entity){
        if(entity[i].getName() == "沙包烛光"){
          entity[i].say("§d这不是一个合法的数字哦！！")
        }
      }
    }
    e.player.getTempdata().remove("木桩");
  }

  // sell系统
  if(e.message == "sell"){
    if(player.mainhandItem != null){
      var type = 0;
      var value = 0;

      switch(player.mainhandItem.name){
        case 'variedcommodities:coin_wood':
          type = 1;
          value = 9.9;
          break;
        case 'variedcommodities:coin_stone':
          type = 1;
          value = 99.;
          break;
        case 'variedcommodities:coin_bronze':
          type = 1;
          value = 990;
          break;
          case 'variedcommodities:coin_iron':
          type = 1;
          value = 9900;
          break;
          case 'variedcommodities:coin_gold':
          type = 1;
          value = 99000;
          break;
      }

      if(type){
        e.API.executeCommand(player.world, 'eco give ' + player.name + ' ' + (value * player.mainhandItem.stackSize));
        player.message("§a出售成功，获得§e" + (value * player.mainhandItem.stackSize) + "§a金币");
        player.mainhandItem.setStackSize(-1);
      }else{
        player.message('§c你手中所持并非货币');
      }
    }else{
      player.message('§c请手持货币物品');
    }
    e.setCanceled(1);
  }

  // buy系统
  if(e.message.startsWith("buy ")){
    var parts = e.message.split(" ");

    // 检查格式
    if(parts.length < 2){
      player.message("§c格式错误！正确格式：buy 木/石/铜/铁/金/钻/绿 数量");
      player.message("§6示例：buy 木 10  (购买10个木币)");
      e.setCanceled(1);
      return;
    }

    // 货币类型映射
    var currencyMap = {
      "木": {
        id: "variedcommodities:coin_wood",
        value: 10,
        name: "木币"
      },
      "石": {
        id: "variedcommodities:coin_stone",
        value: 100,
        name: "石币"
      },
      "铜": {
        id: "variedcommodities:coin_bronze",
        value: 1000,
        name: "铜币"
      },
      "铁": {
        id: "variedcommodities:coin_iron",
        value: 10000,
        name: "铁币"
      },
      "金": {
        id: "variedcommodities:coin_gold",
        value: 100000,
        name: "金币"
      },
      "钻": {
        id: "variedcommodities:coin_diamond",
        value: 1000000,
        name: "钻石币"
      },
      "绿": {
        id: "variedcommodities:coin_emerald",
        value: 10000000,
        name: "绿宝石币"
      }
    };

    var currencyType = parts[1];
    var buyCount = parts.length > 2 ? parseInt(parts[2]) : 1;

    // 验证货币类型
    if(!currencyMap[currencyType]){
      var validTypes = Object.keys(currencyMap).join("/");
      player.message("§c无效的货币类型！");
      player.message("§6可用类型: " + validTypes);
      player.message("§6木(10) 石(100) 铜(1000) 铁(10000) 金(100000) 钻(1000000) 绿(10000000)");
      e.setCanceled(1);
      return;
    }

    // 验证数量
    if(isNaN(buyCount) || buyCount <= 0){
      player.message("§c数量必须是正整数！");
      e.setCanceled(1);
      return;
    }

    if(buyCount > 64){
      player.message("§c单次最多购买64个！");
      e.setCanceled(1);
      return;
    }

    var currencyInfo = currencyMap[currencyType];
    var totalCost = currencyInfo.value * buyCount;

    // 获取玩家当前余额
    var currentBalance = getPlayerBalance(player);

    if(currentBalance < totalCost){
      player.message("§c余额不足！");
      player.message("§6需要: §c" + totalCost + "§6金币");
      player.message("§6当前: §a" + currentBalance + "§6金币");
      player.message("§6还差: §c" + (totalCost - currentBalance) + "§6金币");
      e.setCanceled(1);
      return;
    }

    // 检查背包空间


    // 执行购买操作
    try {
      // 扣款
      e.API.executeCommand(player.world, 'eco take ' + player.name + ' ' + totalCost);

      // 给予物品
      e.API.executeCommand(player.world, 'give ' + player.name + ' ' + currencyInfo.id + ' ' + buyCount);

      // 获取购买后的余额


      // 显示购买结果


    } catch(error){
      player.message("§c购买失败: " + error.message);
    }

    e.setCanceled(1);
  }
}
