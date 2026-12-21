import random
import time
import threading
from pynput import mouse, keyboard

# ========== 配置区 ==========
# ---- 基础随机点击参数（脉冲时长） ----
MIN_PRESS_MS = 40          # 最小按下时长（毫秒）
MAX_PRESS_MS = 120         # 最大按下时长（毫秒）
POSITION_RANDOM_PX = 5     # 位置随机偏移像素（0=关闭）

# ---- 爆发模式参数 ----
BURST_ENABLED = True       # 启用爆发模式（True=使用下面的参数，False=使用原来的随机间隔模式）
BURST_SLEEP_MIN = 20        # 休眠最短秒数
BURST_SLEEP_MAX = 450       # 休眠最长秒数
BURST_CLICK_COUNT_MIN = 10 # 每次爆发最少点击次数
BURST_CLICK_COUNT_MAX = 18 # 每次爆发最多点击次数
BURST_CLICK_INTERVAL_MIN = 500   # 爆发内点击间隔最小值（毫秒）
BURST_CLICK_INTERVAL_MAX = 900   # 爆发内点击间隔最大值（毫秒）

# ---- 非爆发模式下的随机间隔（仅当 BURST_ENABLED=False 时使用） ----
MIN_INTERVAL_MS = 80       # 最小点击间隔（毫秒）
MAX_INTERVAL_MS = 220      # 最大点击间隔（毫秒）

# ---- 热键 ----
TRIGGER_KEY = 'f6'         # 启动/暂停热键
STOP_KEY = 'esc'           # 完全退出热键
# ============================

clicking = False
running = True
controller = mouse.Controller()

def do_single_click():
    """执行一次随机脉冲点击（不含间隔等待）"""
    x, y = controller.position
    if POSITION_RANDOM_PX > 0:
        x += random.randint(-POSITION_RANDOM_PX, POSITION_RANDOM_PX)
        y += random.randint(-POSITION_RANDOM_PX, POSITION_RANDOM_PX)
    
    press_ms = random.randint(MIN_PRESS_MS, MAX_PRESS_MS)
    controller.press(mouse.Button.left)
    time.sleep(press_ms / 1000.0)
    controller.release(mouse.Button.left)

def burst_mode_click():
    """爆发模式：先连续点击多次，然后休眠"""
    # 爆发点击阶段
    click_count = random.randint(BURST_CLICK_COUNT_MIN, BURST_CLICK_COUNT_MAX)
    print(f"⚡ 爆发点击 {click_count} 次")
    for i in range(click_count):
        if not clicking or not running:
            break
        do_single_click()
        # 点击间隔（最后一次不等待）
        if i < click_count - 1:
            interval = random.randint(BURST_CLICK_INTERVAL_MIN, BURST_CLICK_INTERVAL_MAX)
            time.sleep(interval / 1000.0)
    print(f"✅ 爆发完成，共点击 {i+1} 次")
    
    # 休眠阶段（放在点击之后）
    sleep_time = random.uniform(BURST_SLEEP_MIN, BURST_SLEEP_MAX)
    print(f"💤 休眠 {sleep_time:.1f} 秒...")
    time.sleep(sleep_time)

def normal_random_click():
    """普通随机间隔模式（原版逻辑）"""
    do_single_click()
    interval = random.randint(MIN_INTERVAL_MS, MAX_INTERVAL_MS)
    time.sleep(interval / 1000.0)

def click_loop():
    global clicking
    while running:
        if clicking:
            if BURST_ENABLED:
                burst_mode_click()
            else:
                normal_random_click()
        else:
            time.sleep(0.05)  # 暂停时省CPU

def on_press(key):
    global clicking, running
    try:
        if key == getattr(keyboard.Key, TRIGGER_KEY.lower(), None) or \
           (hasattr(key, 'char') and key.char == TRIGGER_KEY.lower()):
            clicking = not clicking
            print(f"{'▶️ 开始连点' if clicking else '⏸️ 暂停连点'}")
        
        if key == getattr(keyboard.Key, STOP_KEY.lower(), None) or \
           (hasattr(key, 'char') and key.char == STOP_KEY.lower()):
            print("🛑 退出程序")
            running = False
            return False
    except Exception as e:
        print(f"按键错误: {e}")

if __name__ == '__main__':
    mode_name = "爆发模式" if BURST_ENABLED else "普通随机模式"
    print(f"🔥 随机脉冲连点器已启动（{mode_name}）")
    print(f"   F6 = 开始/暂停")
    print(f"   Esc = 退出")
    if BURST_ENABLED:
        print(f"   休眠: {BURST_SLEEP_MIN}-{BURST_SLEEP_MAX}秒")
        print(f"   爆发: {BURST_CLICK_COUNT_MIN}-{BURST_CLICK_COUNT_MAX}次，间隔{BURST_CLICK_INTERVAL_MIN}-{BURST_CLICK_INTERVAL_MAX}ms")
    else:
        print(f"   间隔: {MIN_INTERVAL_MS}-{MAX_INTERVAL_MS}ms")
    print(f"   脉冲: {MIN_PRESS_MS}-{MAX_PRESS_MS}ms")
    
    thread = threading.Thread(target=click_loop, daemon=True)
    thread.start()
    
    with keyboard.Listener(on_press=on_press) as listener:
        listener.join()