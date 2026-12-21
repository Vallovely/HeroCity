{
    npc.init();
    /*发生在npc实体初次被生成时.
    逻辑大致为所在区块被加载时如果没有已生成标签就执行init函数.
    npc被编辑,重载脚本,重生,均会触发此事件，原因可视为npc视为另一个实体被生成.
    但并不会每传送来一个玩家就触发一次.
    */
    IWorld().getNearbyEntities(npc.getX(), npc.getY(), npc.getZ(), 8, 2);//0玩家和npc 1玩家 2npc 不是垂直高度
    INpc.stats.setResistance(0,1.5);//第一个参数是抗性类型，第二个是抗性数值为0-2，0代表-100%，2代表100%
    INpc.stats.melee.strength
    int	getAggroRange()	 //仇恨范围
    int	getCombatRegen()	 //战斗回血
    int	getCreatureType()	(0=Normal, 1=Undead, 2=Arthropod) Only used for damage calculations with enchants//生物类型
    int	getHealthRegen()	 //非战斗回血
    boolean	getHideDeadBody()	 //是否隐藏尸体
    boolean	getImmune​(int type)	//是否免疫某种伤害
    int	getMaxHealth()	 
    INPCMelee	getMelee()	 
    INPCRanged	getRanged()	 
    float	getResistance​(int type) //
    int	getRespawnTime()
    int	getRespawnType() //重生方式
    void	setAggroRange​(int range)	 
    void	setCombatRegen​(int regen)	 
    void	setCreatureType​(int type)	(0=Normal, 1=Undead, 2=Arthropod) Only used for damage calculations with enchants
    void	setHealthRegen​(int regen)	 
    void	setHideDeadBody​(boolean hide)	 
    void	setImmune​(int type, boolean bo)	 
    void	setMaxHealth​(int maxHealth)	 
    void	setResistance​(int type, float value)	 
    void	setRespawnTime​(int seconds)	 
    void	setRespawnType​(int type)
}
