ARMOR = 25          # 护甲
TOUGHNESS = 15      # 护甲韧性

ARMOR2 = 20         # 第二组护甲
TOUGHNESS2 = 25

DEFENSE = 15.8      # AP+SX固定减防

EPF = 11            # Protection EPF
PROTECTION = 1 - EPF / 25.0


def mc_damage_after_armor(damage, armor, toughness):
    """
    Minecraft 1.12.2 CombatRules.getDamageAfterAbsorb()
    """

    effectiveArmor = min(
        20.0,
        max(
            armor / 5.0,
            armor - damage / (2.0 + toughness / 4.0)
        )
    )

    return damage * (1.0 - effectiveArmor / 25.0)


def final_damage(base, armor, toughness):
    # AP + SX
    damage = max(0.0, base - DEFENSE)

    # 原版护甲
    damage = mc_damage_after_armor(
        damage,
        armor,
        toughness
    )

    # Protection
    damage *= PROTECTION

    return damage


print("基础伤害,25甲15韧,20甲25韧")

for base in range(110):
    d1 = final_damage(base, ARMOR, TOUGHNESS)
    d2 = final_damage(base, ARMOR2, TOUGHNESS2)

    print(f"{base},{d1:.3f},{d2:.3f}")