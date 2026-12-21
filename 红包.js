var gained = [];
var list=[];
var left = 666666;
var gainedPlayerNumber = 0;
var maxPlayers = 66;
function damage(e){
    e.setCancelled(true);
}
function interact(e){
    var player = e.player;
    var name = player.name;
    if(player.getMainhandItem().getDisplayName().contains('木棍')){
        player.message('§a手气排行如下');
        list.sort(function(a, b) {
            return b.amount - a.amount;
        });
        for(var i = 0; i < list.length; i++){
            player.message('§a第' + (i+1) + '名: §d§l' + list[i].name + ' §a抢到 §d§l' + list[i].amount + '§a元');
        }
        return;
    }
    if(gained.indexOf(name) !== -1){
        player.message('§c你已经领过了！');
        return;
    }
    if(left <= 0 || gainedPlayerNumber >= maxPlayers){
        player.message('§e红包已抢光！');
        return;
    }
    var amount = calculateAmount();
    gained.push(name);
    left -= amount;
    gainedPlayerNumber++;
    list.push({name: name, amount: amount});
    e.API.executeCommand(player.world,'broadcast §a恭喜远征军§d§l' + player.name + '§a在新年红包中抢到了§d§l' + amount + '￥§a！');
    e.API.executeCommand(player.world,'eco give ' + player.name + ' ' + amount);
    if(gainedPlayerNumber === maxPlayers || left <= 0){
        server.broadcastMessage('§6红包已被抢完！共' + gainedPlayerNumber + '人参与');
    }
    e.npc.display.setTitle('§d§l红包余额: ' + left + '/666666 剩余份数: ' + (maxPlayers - gainedPlayerNumber));
}
function calculateAmount(){
    if(gainedPlayerNumber === maxPlayers - 1){
        return left;
    }
    var remainPlayers = maxPlayers - gainedPlayerNumber;
    var max = left / remainPlayers * 2;
    var amount = Math.random() * max;
    if(amount < 0.01) amount = 0.01;
    if(amount > left - 0.01 * (remainPlayers - 1)) {
        amount = left - 0.01 * (remainPlayers - 1);
    }
    amount = Math.floor(amount * 100) / 100;
    if(amount <= 0) amount = 0.01;
    return amount;
}