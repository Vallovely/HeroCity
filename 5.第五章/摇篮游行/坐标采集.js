var pos=[]
function tick(e){
    var ps=e.npc.world.getAllPlayers()
        for(var i in ps){
        if(ps[i].getName()=='Ping_luo'){
            if(e.npc.world.getBlock(Math.floor(ps[i].x),ps[i].y-1,Math.floor(ps[i].z)).getName()=='minecraft:sea_lantern'){
                var next="x:"+Math.floor(ps[i].x)+",z:"+Math.floor(ps[i].z)
                if(pos.indexOf(next)==-1){
                    pos.push(next)
                }
                var test=""
                for(var i in pos){
                    test+=pos[i]+"\n"
                }
                print(test)
            }
        }
    }
}

