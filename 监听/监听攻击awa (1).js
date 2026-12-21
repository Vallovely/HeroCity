function Listener(eventType,listener,bus){
 var MinecraftForge=Java.type("net.minecraftforge.common.MinecraftForge");
 this.eventType=eventType;
 this.listener=listener;
 this.bus=(bus==null)?MinecraftForge.EVENT_BUS:bus;
 this.getEventType=function(){
  return this.eventType;
 }
 this.getListener=function(){
  return this.listener;
 }
 this.getBus=function(){
  return this.bus;
 }
}
/**
*EventListener listenEvent(String eventType,String priority,function listener)
*-eventType:你要监听的事件的类路径 如net.minecraftforge.event.ServerChatEvent
*-priority:你的事件优先级 从低到高LOWEST LOW NORMAL HIGH HIGHEST
*-listener:事件方法
*Return:
*-EventListener:事件监听者
*监听事件并返回监听对象
*bus: event.entityPlayer在这个事件就是玩家
**/
function listenEvent(eventType,priority,listener,bus){
 var Event=Java.type(eventType);
    try{
     var IEventListener=Java.type("net.minecraftforge.fml.common.eventhandler.IEventListener");
     var EventPriority=Java.type("net.minecraftforge.fml.common.eventhandler.EventPriority");
    }catch(err){
     var IEventListener=Java.type("cpw.mods.fml.common.eventhandler.IEventListener");
     var EventPriority=Java.type("cpw.mods.fml.common.eventhandler.EventPriority");
    }
 var MinecraftForge=Java.type("net.minecraftforge.common.MinecraftForge");
 var event=new Event();
    if(priority=="LOW"){
     priority=EventPriority.LOW;
    }
    if(priority=="HIGH"){
     priority=EventPriority.HIGH;
    }
    if(priority=="NORMAL"){
     priority=EventPriority.NORMAL;
    }
    if(priority=="LOWEST"){dddd
     priority=EventPriority.LOWEST;
    }
    if(priority=="HIGHEST"){
     priority=EventPriority.HIGHEST;
    }
 var EventListener=Java.extend(IEventListener,{
  invoke:listener
 });
 listener=new EventListener();
 var bus=(bus==null)?MinecraftForge.EVENT_BUS:bus;
 var busID=bus.class.getDeclaredField("busID");
 busID.setAccessible(true);
 busID=busID.getInt(bus);
 event.getListenerList().register(busID,priority,listener);
 return new Listener(eventType,listener,bus);
}
/**
*void unListenEvent(IEventListener listener)
*-listener:事件方法
*取消监听事件
**/
function unListenEvent(eventType,listener,bus){
 var Event=Java.type(eventType);
 var MinecraftForge=Java.type("net.minecraftforge.common.MinecraftForge");
 var event=new Event();
 var bus=(bus==null)?MinecraftForge.EVENT_BUS:bus;
 var busID=bus.class.getDeclaredField("busID");
 busID.setAccessible(true);
 busID=busID.getInt(bus);
 event.getListenerList().unregister(busID,listener);
}
/**
*@Author Hueihuea
*著作权属于Hueihuea 2019/6/16起生效
**/

listenEvent("net.minecraftforge.event.entity.living.LivingAttackEvent","HIGH",function(event){
try{
	var EntityPlayerMP=Java.type("net.minecraft.entity.player.EntityPlayerMP")
	var Entity=Java.type("net.minecraft.entity.Entity");
	var EntityDamageSource=Java.type("net.minecraft.util.EntityDamageSource")
	var ScriptPlayer=Java.type("noppes.npcs.scripted.ScriptPlayer")
	var ScriptEntity=Java.type("noppes.npcs.scripted.ScriptEntity")
	if(!(event.source instanceof EntityDamageSource)){
		return;
	}
	if(!(event.source.func_76346_g() instanceof EntityPlayerMP)){
		return;
	}
	 /**除错部分**/	 
     var target=new ScriptPlayer(event.source.func_76346_g())
     var entity=new ScriptEntity(event.entityLiving)
	 /**声明对象部分**/	 
     /**以下自由代码区域**/
	 var myDate = new Date();
	 var time="§d[§d"+myDate.getHours()+"§d:§d"+myDate.getMinutes()+"§d:§d"+myDate.getSeconds()+"§d]"
	 /*获取当前时分秒*/
	 var num1=Math.floor(Math.random()*100)
	 var num2=Math.floor(Math.random()*100)
	 /*声明一级二级随机数变量*/ 
     //target.clearPotionEffects()
	 /*删除上次药水效果*/ 
	 if(num1>=1000){
		 if(num2<=50){			
			 target.addPotionEffect(5,3,0,true)
			 target.sendMessage("§7[§a+§7]§f"+time+"§e战意澎湃!§f触发§e[重创]§f3秒内攻击将造成§d2.3§f倍伤害")
		 }else{
			 target.addPotionEffect(18,3,127,true)
			 target.sendMessage("§7[§a+§7]§f"+time+"§7走火入魔!§f触发§7[迷惘]§f3秒内攻击§d无法§f造成伤害")
		 }
	 }
	 if(num1<=-1){		
	 	 if(num2<=50){
			 if(target.getHealth()!==target.getMaxHealth()){			 
			     target.setHealth(target.getHealth()+(event.ammount*0.15))
			 }
			 world.spawnParticle("heart",target.getX(),target.getY()+2,target.getZ(),0.2,0.1,0.2,0,7)
			 target.sendMessage("§7[§a+§7]§f"+time+"§e战意澎湃!§f触发§e[嗜血]§f回复了§d"+parseInt(event.ammount*0.15*100)/100+"§f点生命")
		 }else{
			 target.setHealth(target.getHealth()-(event.ammount*0.1))
			 world.spawnParticle("witchMagic",target.getX(),target.getY()+2,target.getZ(),0.2,0.1,0.2,0,7)
			 target.sendMessage("§7[§a+§7]§f"+time+"§7走火入魔!§f触发§7[反噬]§f失去了§d"+parseInt(event.ammount*0.1*100)/100+"§f点生命")
		 }
	 }
	 event.ammount=event.ammount*2;
	 var a=event.ammount
	 target.sendMessage(a)
	 /*attack事件*/
	 /**以上自由代码区域**/	 
	 }catch(err){
	 npc.say("§b§l[可耐的爱谷]:§r啊这出bug了"+err)
	 }
	 /**报错部分**/	 
});

/**
*@Author GXW_SA[爱谷]
*著作权属于GXW_SA[爱谷] 2020/8/3起生效
**/
var apl=world.getAllServerPlayers()
for(i in apl){
apl[i].sendMessage("§b§l[可耐的爱谷]§r叮咚!战技脚本注册成功!哦吼吼!")
}


