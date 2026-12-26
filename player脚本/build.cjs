const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const events = new Set(("attack chat damaged damagedEntity died init interact keyPressed kill " +
    "login logout pickUp rangedLaunched tick timer toss customGuiButton customGuiClosed").split(" "));
const root = path.join(__dirname, "源码");
const read = file => fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");

for (const group of fs.readdirSync(root, {withFileTypes:true})) {
    if (!group.isDirectory()) continue;
    const dir = path.join(root, group.name);
    const output = path.join(__dirname, group.name + ".js");
    const lines = ["// 自动生成，请修改 源码/" + group.name + " 后运行 node build.cjs。"];
    const routes = new Map();
    const names = new Set();
    for (const file of fs.readdirSync(dir).filter(f => f.endsWith(".js")).sort()) {
        const source = read(path.join(dir, file)).trimEnd();
        const hooks = [];
        const moduleName = "part_" + file.slice(0, -3).replace(/[^a-zA-Z0-9_\u4e00-\u9fff]/g, "_");
        if (names.has(moduleName)) throw Error("重复模块名 " + file);
        names.add(moduleName);
        for (const [, name] of source.matchAll(/^[ \t]*function\s+(\w+)\s*\(/gm)) {
            if (!events.has(name)) continue;
            if (hooks.includes(name)) throw Error(file + " 重复入口 " + name);
            hooks.push(name);
            if (!routes.has(name)) routes.set(name, []);
            routes.get(name).push(moduleName + "." + name + ".call(this, e);");
        }
        if (!hooks.length) throw Error(file + " 未找到玩家事件，请检查 events");
        lines.push("", "// ===== " + file + " =====", "var " + moduleName + " = (function () {",
            source, "", "return { " + hooks.map(h => h + ": " + h).join(", ") + " };", "})();");
    }
    if (!routes.size) throw Error("空分组 " + group.name);
    lines.push("", "// ===== 玩家事件入口 =====");
    for (const [name, calls] of routes) {
        lines.push("function " + name + "(e) {", ...calls.map(c => "    " + c), "}");
    }
    const code = lines.join("\n") + "\n";
    new vm.Script(code, {filename:output});
    if (process.argv.includes("--check")) {
        if (read(output) !== code) throw Error(output + " 需要重新生成");
    } else {
        fs.writeFileSync(output, code);
    }
    console.log(group.name, [...routes.keys()].join(" "));
}
