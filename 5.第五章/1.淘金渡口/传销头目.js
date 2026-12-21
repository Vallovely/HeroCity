// ==================== 1. 自定义配置参数 ====================
var CheckTargetRange = 18;    // 房间内玩家的扫描范围
var PenaltyDamage = 50;      // 玩家站错的惩罚伤害
var CountdownTicks = 130;      // 【已修改】每次机制反应时间：80 tick = 4秒
var cdTicks = 300;//技能冷却
var fanshi=0.1;//反噬比例

// 严格锁定 4x4 离散网格中心坐标映射 (X为列1-4，Z为行1-4)
var X_MAP = [0, -3230.5, -3228.5, -3226.5, -3224.5];
var Z_MAP = [0, -2743.5, -2745.5, -2747.5, -2749.5]; 

// ==================== Minecraft 原生颜色代码映射表 ====================
var COLOR_CODES = {
    "黄": "§e§l", // 亮黄色
    "蓝": "§b§l", // 冰蓝色
    "灰": "§7§l", // 灰色
    "绿": "§a§l", // 亮绿色
    "白": "§f§l", // 纯白色
    "粉": "§d§l", // 粉红色
    "紫": "§5§l", // 深紫色
    "橙": "§6§l"  // 金橙色
};

// ==================== 亢奋鸡血洗脑口号库 ====================
var BOSS_QUOTES = [
    "没有任何借口！第一步 %1！第二步 %2！速度！速度！速度！！",
    "拼一把，富三代！锁定 %1，冲锋 %2！冲锋！！",
    "只要干不死，就往死里干！向 %1 靠拢！向 %2 坚守！！",
    "%1！%2！立刻！马上！执行力动起来！不要让我说第二遍！！",
    "成功属于无条件服从的人！全员杀向 %1，扎根 %2 ！！",
    "今天工作不用心，明天用心找工作！占领 %1，并入 %2！动起来！！",
    "突破自我！超越极限！所有人给我死死钉在 %1 和 %2！！",
    "倒数6秒！立刻朝 %1 看齐！向 %2 对齐！慢的人直接淘汰！！"
];

// ==================== 2. 全局状态机变量 ====================
var currentStage = 1;         
var stageHintUsed = [false, false, false, false]; 

var mechanicTick = 0;         
var curTargetX = -1;          
var curTargetY = -1;          

var X_LEFT   = ["黄", "蓝"];
var X_RIGHT  = ["灰", "绿"];
var Y_BOTTOM = ["紫", "橙"];
var Y_TOP    = ["白", "粉"];

// ==================== 3. 核心事件钩子 ====================

function init(e) {
    var npc = e.npc;
    npc.getTimers().stop(1);
    npc.getTimers().stop(2);
    
    currentStage = 1;
    stageHintUsed = [false, false, false, false];
    mechanicTick = 0;
    
    if(!npc.getTimers().has(1)){
        npc.getTimers().start(1, cdTicks, true);
    }
}

function died(e){
    e.npc.getTimers().clear()
}

function timer(e) {
    var npc = e.npc;

    // ----- TIMER 1: 触发核心机制 -----
    if (e.id == 1) {
        if (npc.getAttackTarget() == null) return;
        var hpPrc = npc.getHealth() / npc.getMaxHealth();
        if (hpPrc > 0.75) {
            currentStage = 1;
        } else if (hpPrc <= 0.75 && hpPrc > 0.45) {
            currentStage = 2;
        } else {
            currentStage = 3;
        }

        // 离散随机网格
        curTargetX = Math.floor(Math.random() * 4) + 1;
        curTargetY = Math.floor(Math.random() * 4) + 1;

        var cmdParts = generateProgressiveCommand(currentStage, curTargetX, curTargetY);
        var rawX = cmdParts[0];
        var rawY = cmdParts[1];

        var colorX = COLOR_CODES[rawX.charAt(0)] || "§f§l";
        var coloredX = colorX + "【" + rawX + "】§r";

        var colorY = COLOR_CODES[rawY.charAt(0)] || "§f§l";
        var coloredY = colorY + "【" + rawY + "】§r";

        var firstParam, secondParam;
        if (Math.random() < 0.5) {
            firstParam = coloredX;
            secondParam = coloredY;
        } else {
            firstParam = coloredY;
            secondParam = coloredX;
        }

        var randomQuoteTemplate = BOSS_QUOTES[Math.floor(Math.random() * BOSS_QUOTES.length)];
        var finalSayMessage = randomQuoteTemplate.replace("%1", firstParam).replace("%2", secondParam);
        
        npc.say(finalSayMessage);
        npc.world.playSoundAt(npc.getPos(), "minecraft:entity.evoker.prepare_summon", 1, 0.7);
        mechanicTick = 0;
        npc.getTimers().start(2, 0, true);
    }

    // ----- TIMER 2: 4秒倒计时与复杂结算判定 -----
    if (e.id == 2) {
        mechanicTick++;
        var tX = X_MAP[curTargetX];
        var tZ = Z_MAP[curTargetY];
        var tY = npc.getY(); 
        // 保护期提示粒子
        if (stageHintUsed[currentStage] === false) {
            npc.world.spawnParticle("endRod", tX, tY + 0.5, tZ, 0.8, 0.2, 0.8, 0.01, 5);
            npc.world.spawnParticle("happyVillager", tX, tY + 0.2, tZ, 0.8, 0.1, 0.8, 0, 3);
        }
        // 时间到，结算
        if (mechanicTick >= CountdownTicks) {
            npc.getTimers().stop(2); 

            var isProtection = (stageHintUsed[currentStage] === false);
            if (isProtection) {
                stageHintUsed[currentStage] = true;
                npc.say("免费红利期已过！\n跟不上节奏的劣币，将被彻底清除！");
            }

            // 公布答案粒子
            npc.world.spawnParticle("happyVillager", tX, tY + 0.5, tZ, 0.8, 0.5, 0.8, 0, 40);
            npc.world.spawnParticle("endRod", tX, tY + 0.8, tZ, 0.8, 0.8, 0.8, 0.02, 20);
            npc.world.playSoundAt(npc.getPos(), "minecraft:entity.lightning_bolt.thunder", 1, 1);

            // 扫描全场玩家站位
            var players = npc.world.getNearbyEntities(npc.getX(), npc.getY(), npc.getZ(), CheckTargetRange, 1);
            var playerStatus = [];
            var wrongCount = 0;

            for (var i = 0; i < players.length; i++) {
                var p = players[i];
                var dx = Math.abs(p.getX() - tX);
                var dz = Math.abs(p.getZ() - tZ);
                var lInfinityDist = Math.max(dx, dz);
                var isCorrect = (lInfinityDist <= 1.0);
                
                playerStatus.push({
                    player: p,
                    correct: isCorrect,
                    x: p.getX(),
                    z: p.getZ()
                });
                
                if (!isCorrect) {
                    wrongCount++;
                }
            }

            // 【确保生效】全员正确判定 & 反噬伤害逻辑
            if (wrongCount === 0 && playerStatus.length > 0) {
                if (!isProtection) {
                    // 强制扣除 10% 最大生命值，绕过任何抗性
                    var backlashDamage = npc.getMaxHealth() * fanshi;
                    var finalHp = npc.getHealth() - backlashDamage;
                    if (finalHp < 0) finalHp = 10;
                    npc.setHealth(finalHp);
                    
                    // 反噬视觉/听觉反馈
                    npc.world.spawnParticle("flame", npc.getX(), npc.getY() + 1, npc.getZ(), 0.5, 0.5, 0.5, 0.1, 30);
                    npc.world.playSoundAt(npc.getPos(), "minecraft:entity.hostile.hurt", 1, 0.8);
                }
            }

            // 【确保生效】动态遍历玩家下发独立 Title 及伤害惩罚
            for (var i = 0; i < playerStatus.length; i++) {
                var status = playerStatus[i];
                var p = status.player;

                if (wrongCount === 0) {
                    // 情况 A：全员正确
                    var msg = "§a§l所有玩家都站对了！" + (!isProtection ? "§c§l传销头目受到反噬！":"" );
                    sendSubtitle(npc, p, msg);
                } else {
                    // 情况 B：有人犯错
                    if(!status.correct){
                        if(playerStatus.length>1){
                            sendSubtitle(npc, p, "§c§l你是害群之马！");
                        }else{
                            sendSubtitle(npc, p, "§c§l你站错了！");
                        }
                        p.damage(PenaltyDamage);
                        npc.world.spawnParticle("largesmoke", p.getX(), p.getY() + 1, p.getZ(), 0.5, 0.5, 0.5, 0.1, 30);
                        npc.world.spawnParticle("flame", p.getX(), p.getY() + 1, p.getZ(), 0.3, 0.3, 0.3, 0.05, 20);
                    }else{
                        // 自己站对，队友站错
                        sendSubtitle(npc, p, "§e§l群众当中有笨比！");
                        npc.world.spawnParticle("happyVillager", p.getX(), p.getY() + 1, p.getZ(), 0.2, 0.5, 0.2, 0, 10);
                    }
                }
            }
        }
    }
}

// ==================== 4. 渐进式口令生成核心算法 ====================
function generateProgressiveCommand(stage, x, y) {
    var xStr = "";
    var yStr = "";

    if (stage === 1) {
        xStr = "蓝" + x;
        yStr = "白" + (5 - y);
    } 
    else if (stage === 2) {
        xStr = "灰" + (5 - x);
        yStr = "白" + (5 - y);
    } 
    else {
        if (Math.random() < 0.5) {
            xStr = X_LEFT[Math.floor(Math.random() * 2)] + x;
        } else {
            xStr = X_RIGHT[Math.floor(Math.random() * 2)] + (5 - x);
        }

        if (Math.random() < 0.5) {
            yStr = Y_BOTTOM[Math.floor(Math.random() * 2)] + y;
        } else {
            yStr = Y_TOP[Math.floor(Math.random() * 2)] + (5 - y);
        }
    }

    return [xStr, yStr];
}

// ==================== 5. 【已优化】原声大片级 Title 下发工具 ====================
function sendSubtitle(npc, player, message) {
    var pName = player.getName();
    // 1. 投递副标题内容，并支持原生颜色代码
    npc.executeCommand("title " + pName + " subtitle {\"text\":\"" + message + "\"}");
    // 2. 紧接着投递一个空的主标题，强行逼迫 Minecraft 引擎立即渲染并刷新屏幕上的副标题
    npc.executeCommand("title " + pName + " title {\"text\":\"\"}");
}