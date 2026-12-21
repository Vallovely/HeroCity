var timer = [0,0];//state 0,1计数器
var extend = 1;//技能威力
var state = 0;
var resetTimer=0;
function init(event){
    timer = [0,0];
    extend = 1;
    state = 0;
}
function damaged(event){
    if(event.npc.getHealth() < event.npc.getMaxHealth() * 0.66&&extend==1){
        extend = 2;
    }else if(event.npc.getHealth() < event.npc.getMaxHealth() * 0.33&&extend==2){
        extend = 3;
    }
}
function tick(event){
    var npc=event.npc;
    if(resetTimer==60&&state!=0){
        timer=[0,0];
        resetTimer=0;
        state=0;
        extend=1;
    }
    if(npc.getAttackTarget()==null){
        resetTimer++;
        return;
    }
    if(npc.getAttackTarget()!=null){
        if(state==0){
            if(timer[0] <= 49){
                timer[0]++;
            }
            if(timer[0] == 20){
                var players = npc.getWorld().getNearbyEntities(npc.getX(), npc.getY(), npc.getZ(), 15, 1)
                for(var i=0;i<players.length;i++){
                    if(players[i].getY()>=133){
                        npc.executeCommand('title ' + players[i].getName() + ' title {"text":" "}');
                        npc.executeCommand('title ' + players[i].getName() + ' subtitle {"text":"动？","color":"red"}');
                        if(players[i].getTempdata().get('ear')!=null){
                            players[i].getTempdata().remove('ear');
                        }//释放前清除数据标签，防止意外终止过程导致玩家带有遗留标签
                    }
                }
            }
            if(timer[0] == 26){//每20个tick约10s执行一次
                //提示技能已释放
                var players = npc.getWorld().getNearbyEntities(npc.getX(), npc.getY(), npc.getZ(), 15, 1)
                for(var i=0;i<players.length;i++){
                    players[i].getTempdata().put('earx',players[i].getX());
                    players[i].getTempdata().put('eary',players[i].getY());
                    players[i].getTempdata().put('earz',players[i].getZ());
                }
            }
            if(timer[0] == 27){
                var players = npc.getWorld().getNearbyEntities(npc.getX(), npc.getY(), npc.getZ(), 15, 1)
                for(var i=0;i<players.length;i++){
                    if(players[i].getX()!=players[i].getTempdata().get('earx')||players[i].getY()!=players[i].getTempdata().get('eary')||players[i].getZ()!=players[i].getTempdata().get('earz')){
                        players[i].getTempdata().put('ear',1);
                        npc.executeCommand("playsound minecraft:entity.enderdragon.growl player "+players[i].getName())//末影龙叫吓人
                        players[i].addPotionEffect(15,5,0,true)
                        timer[1]++;
                    }else{
                        npc.executeCommand('title ' + players[i].getName() + ' title {"text":" "}');
                        npc.executeCommand('title ' + players[i].getName() + ' subtitle {"text":"伊尔的监听结束了！","color":"green"}');
                    }
                    players[i].getTempdata().remove('earx');
                    players[i].getTempdata().remove('eary');
                    players[i].getTempdata().remove('earz');
                }
                if(timer[1]!=0){
                    state = 1
                }
            }
            if(timer[0] == 50){
                timer[0] = 0;
            }
        }else if(state==1){
            if(timer[1]>0){
                timer[1]--;
                var players = npc.getWorld().getNearbyEntities(npc.getX(), npc.getY(), npc.getZ(), 15, 1)
                for(var i=0;i<players.length;i++){
                    if(players[i].getTempdata().get('ear')==1){
                        npc.executeCommand('title ' + players[i].getName() + ' title {"text":" "}');
                        npc.executeCommand('title ' + players[i].getName() + ' subtitle {"text":"我听见你了！","color":"red"}');
                        npc.setPosition(players[i].getX(),players[i].getY(),players[i].getZ())
                        players[i].damage(extend*5+15)//移动并攻击这名玩家
                        players[i].getTempdata().remove('ear')//清除数据标签
                        break;//跳出循环
                    }
                }
            }
            if(timer[1]==0){
                state = 0;
            }
        }
    }
}
function die(event){
    timer = [0,0];
    extend = 1;
    state = -1;
}
//状态机
/*
状态1：常规状态，正常执行计时器
状态2：发动技能状态

状态1→状态2：计时器到达时检测是否有玩家移动，并记录数量
状态2→状态1：依次对移动玩家发动技能发动完毕，进入状态1

*/