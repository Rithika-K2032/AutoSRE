
import re
import subprocess
from pathlib import Path


ALLOWED_EXTENSIONS = {
    ".py", ".js", ".jsx", ".ts", ".tsx",
    ".java", ".c", ".cpp", ".h", ".hpp",
    ".go", ".rs", ".rb", ".php",
}

PROTECTED_PARTS = {
    ".git",
    ".github",
    "node_modules",
    "venv",
    ".venv",
    "__pycache__",
    "migrations",
}

PROTECTED_NAMES = {
    ".env",
    ".env.local",
    ".env.production",
    "id_rsa",
    "id_ed25519",
    "credentials",
    "secrets.json",
}

SUSPICIOUS_PATTERNS = [
    r"os\.system\s*\(",
    r"subprocess\.",
    r"\beval\s*\(",
    r"\bexec\s*\(",
    r"shutil\.rmtree\s*\(",
    r"\.unlink\s*\(",
    r"\.rmdir\s*\(",
    r"socket\.",
    r"requests\.(post|put|patch)\s*\(",
    r"urllib\.request",
]


class PatchValidationError(Exception):
    pass


def validate_patch(workspace_path, patch):
    root = Path(workspace_path).resolve()

    if not root.is_dir():
        raise PatchValidationError(
            "Workspace directory does not exist."
        )

    if not isinstance(patch, str) or not patch.strip():
        raise PatchValidationError(
            "Patch is empty or invalid."
        )

    # Normalize line endings.
    patch = patch.replace("\r\n", "\n").replace("\r", "\n")

    # Remove Markdown code fences if Gemini includes them.
    patch = re.sub(
        r"^\s*```(?:diff|patch)?\s*$",
        "",
        patch,
        flags=re.IGNORECASE | re.MULTILINE,
    )

    patch = patch.strip()

    if not patch:
        raise PatchValidationError("Patch is empty.")

    if not patch.startswith("diff --git "):
        raise PatchValidationError(
            "Patch must start with a valid diff --git header."
        )

    if not patch.endswith("\n"):
        patch += "\n"

    lines = patch.splitlines()

    changed_files = []
    added_lines = []
    inside_hunk = False

    for line in lines:

        if line.startswith("diff --git "):
            inside_hunk = False
            continue

        if line.startswith("--- "):
            old_path = line[4:].strip()

            if old_path == "/dev/null":
                raise PatchValidationError(
                    "Adding files is not permitted."
                )

            if not old_path.startswith("a/"):
                raise PatchValidationError(
                    "Invalid original patch file path."
                )

            continue

        if line.startswith("+++ "):
            new_path = line[4:].strip()

            if new_path == "/dev/null":
                raise PatchValidationError(
                    "Deleting files is not permitted."
                )

            if not new_path.startswith("b/"):
                raise PatchValidationError(
                    "Invalid patch file path."
                )

            relative_path = new_path[2:]

            if (
                not relative_path
                or relative_path.startswith("/")
                or "\\" in relative_path
                or ":" in relative_path
            ):
                raise PatchValidationError(
                    "Unsafe patch file path."
                )

            parts = Path(relative_path).parts

            if (
                ".." in parts
                or any(
                    part.lower() in PROTECTED_PARTS
                    for part in parts
                )
                or any(
                    part.lower() in PROTECTED_NAMES
                    for part in parts
                )
            ):
                raise PatchValidationError(
                    "Patch targets a protected path."
                )

            if (
                Path(relative_path).suffix.lower()
                not in ALLOWED_EXTENSIONS
            ):
                raise PatchValidationError(
                    "Unsupported source file type."
                )

            target = (root / relative_path).resolve()

            try:
                target.relative_to(root)
            except ValueError:
                raise PatchValidationError(
                    "Patch path escapes the workspace."
                )

            if not target.is_file():
                raise PatchValidationError(
                    "Patch targets a file that does not exist."
                )

            if target.is_symlink():
                raise PatchValidationError(
                    "Patch cannot modify symbolic links."
                )

            changed_files.append(relative_path)
            continue

        if line.startswith("@@ "):
            inside_hunk = True
            continue

        if inside_hunk:
            if line.startswith("+") and not line.startswith("+++"):
                added_lines.append(line[1:])

            elif line.startswith("\\"):
                continue

    changed_files = list(dict.fromkeys(changed_files))

    if not changed_files:
        raise PatchValidationError(
            "Patch does not contain valid existing source files."
        )

    if len(changed_files) > 10:
        raise PatchValidationError(
            "Patch modifies too many files. Maximum allowed is 10."
        )

    for added_line in added_lines:
        for pattern in SUSPICIOUS_PATTERNS:
            if re.search(pattern, added_line):
                raise PatchValidationError(
                    "Patch contains a potentially unsafe operation."
                )

    try:
        result = subprocess.run(
            [
                "git",
                "-C",
                str(root),
                "apply",
                "--check",
                "--recount",
                "--ignore-whitespace",
            ],
            input=patch,
            capture_output=True,
            text=True,
            timeout=20,
        )

    except subprocess.TimeoutExpired:
        raise PatchValidationError(
            "Patch validation timed out."
        )

    except FileNotFoundError:
        raise PatchValidationError(
            "Git is unavailable for patch validation."
        )

    if result.returncode != 0:
        message = (
            result.stderr
            or result.stdout
            or "Invalid patch."
        )[-1500:]

        raise PatchValidationError(
            "Git rejected the candidate patch: " + message
        )

    return changed_files
