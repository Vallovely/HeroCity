function projectileImpact(e){
	var projectile=e.projectile;
	projectile.world.spawnParticle("lava",projectile.x,projectile.y,projectile.z,0,0,0,1,1);
}
function interact(e){
	//粘贴至players中
	//手持钻石剑右击
	var player=e.player;
	if(player.getMainhandItem().getDisplayName()!="钻石剑"){return;}
	var mcplayer=player.getMCEntity();
	for(var a=0;a<100;a++){
		var swords=["wooden","stone","iron","golden","diamond"];
		var sword="minecraft:"+swords[parseInt(Math.random()*swords.length)]+"_sword";
		var projectile=new MyProjectile(mcplayer,sword,false);
		projectile.setHasGravity(true);
		projectile.setDamage(10);
		projectile.setIs3D(true);
		projectile.setParticleEffect(1);
		projectile.setEffect(1,3,0);
		projectile.setRotating(true);
		projectile.setSpeed(4);
		var entity_projectile=projectile.shootAngle(parseInt(Math.random()*360),parseInt(Math.random()*180));
		e.API.getIEntity(entity_projectile).enableEvents();
	}
}
/*射出抛射物
* EntityLivingBase thrower --- 抛射者,填入EntityLivingBase实例
* ItemStack item --- 抛射物品,请填入 物品名称(如:minecraft:log) 或 ItemStack实例
* int yaw --- 偏航,沿世界坐标系的Z轴旋转的角度。0表示面向世界坐标系的X轴正向
* int pitch --- 俯仰,就是抬头或低头，和大地水平面的夹角
* float damage --- 造成的伤害
* int speed --- 抛射物的速度
* int speed --- 抛射物的尺寸
* String[] data --- 更多属性设置,可填 "Glows","Accelerate","HasGravity","Is3D","Rotating","StickInWall"
* return EntityProjectile
* 示例:
function interact(e){
	//粘贴至players中
	//手持物品右击,或者右击生物/方块
	var player=e.player;
	var mcplayer=player.getMCEntity();
	shoot(mcplayer,"minecraft:stone",45,45,5,2,5,["HasGravity","Glows"]);
}
*/
function shoot(thrower,item,yaw,pitch,damage,speed,size,data){
	var projectile=new MyProjectile(thrower,item,false);
	projectile.setDamage(damage);
	projectile.setSpeed(speed);
	projectile.setSize(size);
	for(var a in data){
		var allData=["Glows","Accelerate","HasGravity","Is3D","Rotating","StickInWall"];
		for(var b in allData){
			if(data[a]==allData[b]){
				projectile["set"+allData[b]](true);
				break;
			}
		}
	}
	return projectile.shootAngle(yaw,pitch);
}
/*创建抛射物
* @param ThrowerOrWorld --- 投掷者 或 世界,请填入EntityLivingBase实例 或 World实例(EntityLivingBase实例 / World实例)
* 若填入 World实例 请使用 setPosition(x,y,z) 设置坐标,否则默认生成在 0,0,0
* @param item --- 物品,请填入 物品名称(如:minecraft:log) 或 ItemStack实例(String / ItemStack实例)
* 若填入 物品名称 ,默认 物品损耗值 为 0,如填 minecraft:log 时则为橡木,而不是白桦
* @param isNpc --- 是否为Npc,true为是Npc,false为不是Npc,正常情况请填 false(boolean)
* 若填 true , ThrowerOrWorld 必须为 EntityNPCInterface实例 ,此时Npc弹药类型的设置会赋予到抛射物上
* 如:Npc中 弹药类型 设置的 力量 为 5,那么抛射物的 damage 将为 5
* @return MyProjectile
* 示例:
function projectileImpact(event){
	print(event);//事件
	print(event.projectile);//触发事件的抛射物
	print(event.type);//抛射物产生碰撞类型,0为生物,1为方块
	print(event.target);//碰撞目标,当type为0时为 生物(IEntity) 实例,当type为1时为 方块(IBlock) 实例
}
function interact(e){
	//粘贴至players中
	//手持物品右击,或者右击生物/方块
	var player=e.player;
	var mcplayer=player.getMCEntity();
	var projectile=new MyProjectile(mcplayer,"minecraft:stone",false);
	projectile.setHasGravity(true);
	projectile.setDamage(10);
	e.API.getIEntity(projectile.shootLook()).enableEvents();
}

* 示例2:
function interact(e){
	//粘贴至players中
	//手持钻石剑右击
	var player=e.player;
	if(player.getMainhandItem().getDisplayName()!="钻石剑"){return;}
	var mcplayer=player.getMCEntity();
	for(var a=0;a<100;a++){
		var swords=["wooden","stone","iron","golden","diamond"];
		var sword="minecraft:"+swords[parseInt(Math.random()*swords.length)]+"_sword";
		var projectile=new MyProjectile(mcplayer,sword,false);
		projectile.setHasGravity(true);
		projectile.setDamage(10);
		projectile.setIs3D(true);
		projectile.setStickInWall(true);
		projectile.setRotating(true);
		projectile.setSpeed(4);
		projectile.shootAngle(parseInt(Math.random()*360),parseInt(Math.random()*180));
	}
}

* 示例3:
function interact(e){
	//粘贴至npc中
	var npc=e.npc;
	var mcnpc=npc.getMCEntity();
	var projectile=new MyProjectile(mcnpc,"minecraft:stone",false);
	projectile.setHasGravity(true);
	projectile.setDamage(10);
	projectile.shootAngle(50,100);
}
*/
function MyProjectile(ThrowerOrWorld,item,isNpc){
	var EntityProjectile=Java.type("noppes.npcs.entity.EntityProjectile");
	var World=Java.type("net.minecraft.world.World");
	var EntityLivingBase=Java.type("net.minecraft.entity.EntityLivingBase");
	var ItemStack=Java.type("net.minecraft.item.ItemStack");
	var Item=Java.type("net.minecraft.item.Item");
	var ResourceLocation=Java.type("net.minecraft.util.ResourceLocation");
	var Entity=Java.type("net.minecraft.entity.Entity");
	var MathHelper=Java.type("net.minecraft.util.math.MathHelper");
	var Math=Java.type("java.lang.Math");
	var PotionEffectType=Java.type("noppes.npcs.api.constants.PotionEffectType");
	//var =Java.type("");
	this.world;
	this.thrower;
	this.projectile;
	this.item;
	if(typeof item=="string"){
		var newItem=Item.field_150901_e.func_82594_a(new ResourceLocation(item));
		if(newItem==null){
			throw "§4item参数错误!不存在名为 "+item+" 的物品";
		}
		this.item=new ItemStack(newItem,1,0);
	}else if(item instanceof ItemStack){
		this.item=item;
	}else{
		throw "item参数错误!必须为字符串或ItemStack实例";
	}
	if(ThrowerOrWorld instanceof World){
		this.world=ThrowerOrWorld;
		this.projectile=new EntityProjectile(this.world);
		this.projectile.setThrownItem(this.item);
		this.projectile.func_70107_b(0,0,0);
	}else if(ThrowerOrWorld instanceof EntityLivingBase){
		this.thrower=ThrowerOrWorld;
		this.world=this.thrower.field_70170_p;
		this.projectile=new EntityProjectile(this.world,this.thrower,this.item,isNpc);
	}else{
		throw "ThrowerOrWorld参数错误!必须为 EntityLivingBase实例 或 World实例";
	}
	/*设置抛射物的坐标
	* @param x --- x坐标(double)
	* @param y --- y坐标(double)
	* @param z --- z坐标(double)
	* @return this(MyProjectile)
	*/
	this.setPosition=function(x,y,z){
		this.projectile.func_70107_b(x,y,z);
		return this;
	}
	/*设置抛射物的尺寸(大小)
	* @param size --- 尺寸(int)
	* @return this(MyProjectile)
	*/
	this.setSize=function(size){
		try{
			var field=EntityProjectile.class.getDeclaredField("Size");
			field.setAccessible(true);
			var Size=field.get(this.projectile);
			var DataManager=this.projectile.func_184212_Q();
			DataManager.func_187227_b(Size,size);
			return this;
		}catch(e){
			print("设置大小错误:"+e);
			return;
		}
	}
	/*设置抛射物是否发光
	* @param boo --- 是否发光,true为发光,false为不发光(boolean)
	* @return this(MyProjectile)
	*/
	this.setGlows=function(boo){
		try{
			var field=EntityProjectile.class.getDeclaredField("Glows");
			field.setAccessible(true);
			var Size=field.get(this.projectile);
			var DataManager=this.projectile.func_184212_Q();
			DataManager.func_187227_b(Size,boo);
			return this;
		}catch(e){
			print("设置是否发光错误:"+e);
			return;
		}
	}
	/*设置抛射物的速度
	* @param speed --- 速度(int)
	* @return this(MyProjectile)
	*/
	this.setSpeed=function(speed){
		this.projectile.setSpeed(speed);
		return this;
	}
	/*设置抛射物力量(伤害)
	* @param damage --- 力量(float)
	* @return this(MyProjectile)
	*/
	this.setDamage=function(damage){
		this.projectile.damage=damage;
		return this;
	}
	/*设置抛射物冲击(击退强度)
	* @param punch --- 冲击(int)
	* @return this(MyProjectile)
	*/
	this.setPunch=function(punch){
		this.projectile.punch=punch;
		return this;
	}
	/*设置抛射物是否加速,仅不受重力影响时有效
	* @param accelerate --- 是否加速,true为加速,false为恒定(boolean)
	* @return this(MyProjectile)
	*/
	this.setAccelerate=function(accelerate){
		this.projectile.accelerate=accelerate;
		return this;
	}
	/*设置抛射物爆炸范围
	* @param explosiveRadius --- 爆炸范围(int)
	* @return this(MyProjectile)
	*/
	this.setExplosiveRadius=function(explosiveRadius){
		this.projectile.explosiveRadius=explosiveRadius;
		return this;
	}
	/*设置抛射物的药水效果
	* @param effect --- 药水效果,0:无,1:火焰,2:中毒,3:饥饿,4:虚弱,5:缓慢,6:反胃,7:失明,8:凋零(int)
	* @param time --- 时间,单位:秒(int)
	* @param strength --- 药水强度,从0开始(int)
	* @return this(MyProjectile)
	*/
	this.setEffect=function(effect,time,strength){
		this.projectile.effect=effect;
		this.projectile.duration=time;
		this.projectile.amplify=strength;
		return this;
	}
	/*设置抛射物跟踪粒子类型
	* @param type --- 类型,0:无,1:Smoke,2:Portal,3:Redstone,4:Lightning,5:LargeSmoke,6:Magic,7:Enchant(int)
	* @return this(MyProjectile)
	*/
	this.setParticleEffect=function(type){
		this.projectile.setParticleEffect(type);
		return this;
	}
	/*设置抛射物是否受重力影响
	* @param boo --- 是否受重力影响,true为受重力影响,false为不受重力影响(boolean)
	* @return this(MyProjectile)
	*/
	this.setHasGravity=function(boo){
		this.projectile.setHasGravity(boo);
		return this;
	}
	/*设置抛射物是否旋转,仅3D模时有效
	* @param boo --- 是否旋转,true为旋转,false为不旋转(boolean)
	* @return this(MyProjectile)
	*/
	this.setIs3D=function(boo){
		this.projectile.setIs3D(boo);
		return this;
	}
	/*设置抛射物是否为3D模型
	* @param boo --- 是否为3D模型,true为3D模型,false为2D模型(boolean)
	* @return this(MyProjectile)
	*/
	this.setRotating=function(boo){
		this.projectile.setRotating(boo);
		return this;
	}
	/*设置抛射物是否能插墙(穿透),仅3D模型时有效
	* @param boo --- 是否插墙,true为插墙,false为不插墙(boolean)
	* @return this(MyProjectile)
	*/
	this.setStickInWall=function(boo){
		this.projectile.setStickInWall(boo);
		return this;
	}
	/*朝yaw,pitch方向发射抛射物
	* @param yaw --- 偏航,沿世界坐标系的Z轴旋转的角度。0表示面向世界坐标系的X轴正向(int)
	* @param pitch --- 俯仰,就是抬头或低头，和大地水平面的夹角(int)
	* @return this.projectile(EntityProjectile)
	*/
	this.shootAngle=function(yaw,pitch){
		var coordinate=dotForYPR(1,yaw,pitch,0);
		var f = coordinate[0];
		var f1 = coordinate[1];
		var f2 = coordinate[2];
		return this.shootMotionXYZ(f,f1,f2);
	}
	/*朝指针方向发射抛射物
	* this.thrower必须不为null
	* @return this.projectile(EntityProjectile)
	*/
	this.shootLook=function(){
		if(this.thrower==null){
			throw "this.thrower必须不为null";
		}
		var coordinate=this.thrower.func_70676_i(1);
		var f = coordinate.field_72450_a;
		var f1 = coordinate.field_72448_b;
		var f2 = coordinate.field_72449_c;
		return this.shootMotionXYZ(f,f1,f2);
	}
	/*朝xyz向量发射抛射物
	* @param motionX --- X向量(double)
	* @param motionY --- Y向量(double)
	* @param motionZ --- Z向量(double)
	* @return this.projectile(EntityProjectile)
	*/
	this.shootMotionXYZ=function(motionX,motionY,motionZ){
		var speed=this.projectile.getSpeed();
		this.projectile.field_70159_w=motionX*speed;
		this.projectile.field_70181_x=motionY*speed;
		this.projectile.field_70179_y=motionZ*speed;
		this.world.func_72838_d(this.projectile);
		return this.projectile;
	}
}
function dotForYPR(r,yawAngle,pitchAngle,rollAngle){
	var JavaMath=Java.type("java.lang.Math");
	var coordinate=[0,0,r]//新建向量 不要问我为什么向量取名coordinate
	function rotateAroundAxisX(v,angle) {
		angle = JavaMath.toRadians(angle);
		var cos = JavaMath.cos(angle);
		var sin = JavaMath.sin(angle);
		var y = v[1] * cos - v[2] * sin;
		var z = v[1] * sin + v[2] * cos;
		return [y,z];
    }//让向量绕X轴转angle度
	function rotateAroundAxisY(v,angle) {
		angle = -angle;
		angle = JavaMath.toRadians(angle);
		var cos = JavaMath.cos(angle);
		var sin = JavaMath.sin(angle);
		var x = v[0] * cos + v[2] * sin;
		var z = v[0] * -sin + v[2] * cos;
		return [x,z];
    }//让向量绕Y轴转angle度
	function rotateAroundAxisZ(v,angle) {
		angle = JavaMath.toRadians(angle);
		var cos = JavaMath.cos(angle);
		var sin = JavaMath.sin(angle);
		var x = v[0] * cos - v[1] * sin;
		var y = v[0] * sin + v[1] * cos;
		return [x,y];
    }//让向量绕Z轴转angle度
	var temp=rotateAroundAxisY(coordinate,yawAngle)
	coordinate[0]=temp[0];
	coordinate[2]=temp[1];
	temp=rotateAroundAxisX(coordinate,pitchAngle)
	coordinate[1]=temp[0];
	coordinate[2]=temp[1];
	temp=rotateAroundAxisZ(coordinate,rollAngle)
	coordinate[0]=temp[0];
	coordinate[1]=temp[1];
	//设置向量(繁琐 懒得优化了XD)
	return coordinate;
		//参考开源代码:https://github.com/Slikey/EffectLib/blob/master/src/main/java/de/slikey/effectlib/util/VectorUtils.java
	/*
	*根据yaw、pitch、roll求球上一点
	*double r:半径
	*double yawAngle:yaw角度
	*double pitchAngle:pitch角度
	*double rollAngle:roll角度
	*/
}
