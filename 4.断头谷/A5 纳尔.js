var amount=0
var state=0
var resetTimer=0;
var timer=0;
function init(e){
    amount=0;
    state=0;
}
function died(e){
    state=-1;
}
function tick(e){
    var npc =  e.npc;
    if(resetTimer==60&&state!=0){
        amount=0;
        resetTimer=0;
        state=0;
        timer=0;
    }
    if(npc.getAttackTarget()==null){
        resetTimer++;
        return;
    }
    if(state==1){
        if(timer==40){
            npc.say("切换为远程模式！");
            npc.display.setSize(4);
            npc.ai.setLeapAtTarget(false);
            npc.stats.ranged.setMeleeRange(0);
            npc.stats.setResistance(0,1);//0,1,2,3近战，远程，爆炸，击退
            npc.stats.setResistance(1,1);
            npc.stats.setResistance(3,1);
            state=0;
            amount=0;
            timer=0;
        }
        timer++;
    }
}
function damaged(e){
    var npc= e.npc;
    if(state==0){
        amount+=e.damage;
        npc.say("本次伤害值："+e.damage);
        npc.say("累计伤害值："+amount);
    }
    if(amount>=10000&&state==0){
        state=1;
        npc.display.setSize(8);
        npc.ai.setLeapAtTarget(true);
        npc.stats.ranged.setMeleeRange(40);
        npc.stats.setResistance(0,1.5);//0,1,2,3近战，远程，爆炸，击退
        npc.stats.setResistance(1,1.5);
        npc.stats.setResistance(3,2);
        npc.say("切换为近战模式！");
    }
}