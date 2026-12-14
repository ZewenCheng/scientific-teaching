"""仅打包明确列出的教学文件，输出可重复核对的二进制和单文件协议。"""
import hashlib
from pathlib import Path
import re
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "dist"
SKILL = ROOT / "skills" / "teaching"
EXTENSION = ROOT / "extras" / "chatgpt-completion"
REFS = ["commands", "visual-system", "interactive-demo", "image-generation", "quality-check", "iris"]
FILES = ["SKILL.md", "agents/openai.yaml", "assets/index.html", "assets/kernel.svg"]
FILES.extend(f"references/{ref}.md" for ref in REFS)


def public_file(parent, name):
    path = parent / name
    if not path.resolve().is_relative_to(parent.resolve()) or not path.is_file():
        raise ValueError(f"请检查打包路径 {name}")
    return path.read_bytes().replace(b"\r\n", b"\n")


def bundle(filename, parent, names, prefix=""):
    target = OUT / filename
    with ZipFile(target, "w") as archive:
        for name in names:
            info = ZipInfo(prefix + name)
            info.external_attr = 0o100644 << 16
            archive.writestr(info, public_file(parent, name), compress_type=ZIP_DEFLATED)
    with ZipFile(target) as archive:
        if archive.testzip() or archive.namelist() != [prefix + name for name in names]:
            raise ValueError(f"包结构检查失败 {filename}")
    return target


def single_document():
    """不依赖其他本地文件的 Chat 版。示例链接指向公开的教学页面。"""
    main = public_file(SKILL, "SKILL.md").decode().split("---\n", 2)[2]
    main = main.split("## 按需读取")[0].strip()
    notes = [public_file(SKILL, f"references/{ref}.md").decode().strip() for ref in REFS]
    joined = "\n\n".join([main, *notes])
    # 单文件模式下省去重复的命令例子，给项目说明留出空间。
    joined = re.sub(r"(?m)^- 可以试试 .*\n", "", joined)
    joined = re.sub(r"(?s)## 组合\n.*?(?=# 科研图形语言)", "", joined)
    joined = joined.replace("先看 [绘图与校图](image-generation.md)。", "按下文的绘图规范校对。")
    joined = joined.replace("无需读取其他文件或", "无需")
    joined = re.sub(r"\n{3,}", "\n\n", joined)
    joined = re.sub(r"\[([^\]]+)\]\([a-z-]+\.md\)", r"「\1」", joined)
    joined = joined.replace("../assets/index.html", "https://zewencheng.github.io/scientific-teaching/")
    joined = joined.replace("../assets/kernel.svg", "https://zewencheng.github.io/scientific-teaching/kernel.svg")
    joined = joined.replace("打开离线交互讲解", "打开交互讲解")
    header = "请在本对话中按下面的六种方式讲解科研问题。首次收到这份协议时只展示六项菜单，等待我选择。下文中的示例仅作参考。\n\n"
    path = OUT / "teaching-chat.md"
    if len(header + joined) > 7800:
        raise ValueError("请压缩单文件协议中的重复说明")
    path.write_bytes((header + joined + "\n").encode())
    return path


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    files = [
        bundle("teaching.zip", SKILL, FILES, "teaching/"),
        bundle("chatgpt-completion.zip", EXTENSION, ["manifest.json", "completion.js"]),
        single_document(),
        OUT / "iris.html",
    ]
    files[-1].write_bytes(public_file(SKILL, "assets/index.html"))
    lines = [f"{hashlib.sha256(p.read_bytes()).hexdigest()}  {p.name}\n" for p in files]
    (OUT / "SHA256SUMS.txt").write_bytes("".join(lines).encode())
    print("打包完成，校验值如下")
    print("".join(lines), end="")
