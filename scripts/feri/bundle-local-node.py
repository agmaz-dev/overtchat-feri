"""Bundle the Homebrew Node executable and its non-system Mach-O dependencies."""
from pathlib import Path
import shutil
import stat
import subprocess
import sys

homebrew_node = Path(sys.argv[1]).resolve()
destination = Path(sys.argv[2])
library = destination / "lib"
library.mkdir(parents=True)
(destination / "bin").mkdir()
sources = {}


def run(*args):
    return subprocess.check_output(args, text=True)


def copy_binary(original, target, is_library=False):
    shutil.copyfile(original, target)
    target.chmod(target.stat().st_mode | stat.S_IXUSR)
    arguments = []
    dependencies = run("otool", "-L", str(original)).splitlines()[1:]
    if is_library:
        arguments += ["-id", f"@rpath/{target.name}"]
        dependencies = dependencies[1:]  # The first entry is the dylib's own install name.
    for entry in dependencies:
        name = entry.strip().split(" (", 1)[0]
        if name.startswith(("/usr/lib/", "/System/Library/")):
            continue
        if name.startswith("@rpath/"):
            filename = Path(name).name
            source = original.parent / filename
            if not source.exists():
                source = homebrew_node.parent.parent / "lib" / filename
        elif name.startswith("@loader_path/"):
            source = original.parent / name.removeprefix("@loader_path/")
        else:
            source = Path(name)
        resolved = source.resolve(strict=True)
        filename = source.name
        if filename in sources:
            if sources[filename] != resolved:
                raise RuntimeError(f"Conflicting Node dependencies: {filename}")
        else:
            sources[filename] = resolved
            copy_binary(resolved, library / filename, is_library=True)
        replacement = f"@loader_path/{filename}" if is_library else f"@rpath/{filename}"
        if replacement != name:
            arguments += ["-change", name, replacement]
    if arguments:
        subprocess.run(["install_name_tool", *arguments, str(target)], check=True)
    subprocess.run(["codesign", "--force", "-s", "-", str(target)], check=True)


copy_binary(homebrew_node, destination / "bin" / "node")
