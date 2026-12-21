/*1.7.10*/

var listenerName=["按键监听"]
if(!npc.hasTempData(listenerName[0])){
    npc.setTempData(listenerName[0],listenEvent("Forge","com.mayihavek.keyevent.event.player.PlayerKeyEvent","HIGH",function(event) {
        try{
            var type = event.type;
            if(type == 0){
                npc.say(event.player.func_70005_c_() + " 按下了按键 " + event.key + " 按下的时间为 " + event.time);
            }else{
                npc.say(event.player.func_70005_c_() + " 松开了按键 " + event.key + " 松开的时间为 " + event.time);
            }
        }catch(e){
        }
    }));
 npc.say("§2运行"+listenerName[0]);
}else{
    npc.say("§4取消"+listenerName[0]);
    unListenEvent(npc.getTempData(listenerName[0]).getEventType(),npc.getTempData(listenerName[0]).getListener(),npc.getTempData(listenerName[0]).getBus());
    npc.removeTempData(listenerName[0]);
}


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
function listenEvent(types,eventType,priority,listener,bus){
 var MinecraftForge=Java.type("net.minecraftforge.common.MinecraftForge");
 var FMLCommonHandler=Java.type("cpw.mods.fml.common.FMLCommonHandler");
 var FMLEventChannel=Java.type("cpw.mods.fml.common.network.FMLEventChannel");
 switch(types){
     case "Forge":
     types=MinecraftForge.EVENT_BUS;
     break;
     case "FML":
     types=FMLCommonHandler.instance().bus();
     break;
 }
 var Event=Java.type(eventType);
    try{
     var IEventListener=Java.type("net.minecraftforge.fml.common.eventhandler.IEventListener");
     var EventPriority=Java.type("net.minecraftforge.fml.common.eventhandler.EventPriority");
    }catch(err){
     var IEventListener=Java.type("cpw.mods.fml.common.eventhandler.IEventListener");
     var EventPriority=Java.type("cpw.mods.fml.common.eventhandler.EventPriority");
    }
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
    if(priority=="LOWEST"){
     priority=EventPriority.LOWEST;
    }
    if(priority=="HIGHEST"){
     priority=EventPriority.HIGHEST;
    }
 var EventListener=Java.extend(IEventListener,{
  invoke:listener
 });
 listener=new EventListener();
 var bus=(bus==null)?types:bus;
 var busID=bus.class.getDeclaredField("busID");
 busID.setAccessible(true);
 busID=busID.getInt(bus);
 event.getListenerList().register(busID,priority,listener);
 return new Listener(eventType,listener,bus);
}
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
function LoreString(item){
    this.item=item;
    this.getLore=function(){
        var NBTTagList=Java.type("net.minecraft.nbt.NBTTagList");
        var nbt=this.item.field_77990_d;
        if(nbt!=null && nbt!="{}"){
         if(nbt.func_74764_b("display")){
            if(nbt.func_74775_l("display").func_74764_b("Lore")){
                return nbt.func_74775_l("display").func_74781_a("Lore");
            }
         }
        }
        return new NBTTagList();
    }
    this.hasString=function(string){
        var lore=this.getLore();
        for(var a=0;a<lore.func_74745_c();a++){
            if(lore.func_150307_f(a).indexOf(string)!=-1){
                return true;
            }
        }
        return false;
    }
}