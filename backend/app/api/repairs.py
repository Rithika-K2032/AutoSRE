
import json
import subprocess
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.db import get_db
from app.models.models import (
    Incident,
    Project,
    Investigation,
    Evidence,
    TestRun,
    ResearchResult,
    Repair,
    Approval,
    ActivityLog,
)
from app.execution.workspace import (
    create_incident_workspace,
    cleanup_workspace,
    WorkspaceError,
)
from app.execution.docker_runner import (
    run_approved_command,
    DockerRunnerError,
)
from app.repair.gemini_repair import generate_repair
from app.repair.patch_validator import (
    validate_patch,
    PatchValidationError,
)


router = APIRouter(tags=["Repairs"])

ALLOWED_EXTENSIONS = {
    ".py", ".js", ".jsx", ".ts", ".tsx",
    ".java", ".c", ".cpp", ".h", ".hpp",
    ".go", ".rs", ".rb", ".php",
}

IGNORED_DIRS = {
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
    "credentials",
    "secrets.json",
    "id_rsa",
    "id_ed25519",
}


def collect_workspace_sources(workspace_path):
    root = Path(workspace_path).resolve()

    result = subprocess.run(
        ["git", "-C", str(root), "ls-files"],
        capture_output=True,
        text=True,
        timeout=20,
        check=True,
    )

    source_files = []

    for relative_path in result.stdout.splitlines():
        relative_path = relative_path.replace("\\", "/")

        if not relative_path:
            continue

        path = Path(relative_path)

        if path.suffix.lower() not in ALLOWED_EXTENSIONS:
            continue

        parts = [part.lower() for part in path.parts]

        if any(part in IGNORED_DIRS for part in parts):
            continue

        if any(part in PROTECTED_NAMES for part in parts):
            continue

        target = root / path

        if target.is_symlink() or not target.is_file():
            continue

        try:
            target.resolve().relative_to(root)
        except ValueError:
            continue

        try:
            content = target.read_text(
                encoding="utf-8",
                errors="replace",
            )
        except (OSError, UnicodeError):
            continue

        source_files.append({
            "path": relative_path,
            "content": content[:12000],
        })

        if len(source_files) >= 30:
            break

    if not source_files:
        raise HTTPException(
            status_code=400,
            detail="No supported source files found.",
        )

    return source_files


@router.post("/api/incidents/{incident_id}/repair")
def generate_incident_repair(
    incident_id: str,
    db: Session = Depends(get_db),
):
    workspace_path = None

    try:
        incident = (
            db.query(Incident)
            .filter(Incident.id == incident_id)
            .first()
        )

        if not incident:
            raise HTTPException(404, "Incident not found.")

        project = (
            db.query(Project)
            .filter(Project.id == incident.project_id)
            .first()
        )

        if not project:
            raise HTTPException(404, "Project not found.")

        commit_sha = incident.commit_sha or project.commit_sha

        if not commit_sha:
            raise HTTPException(
                400,
                "Original commit SHA is missing.",
            )

        investigation = (
            db.query(Investigation)
            .filter(Investigation.incident_id == incident.id)
            .order_by(Investigation.created_at.desc())
            .first()
        )

        if not investigation:
            raise HTTPException(
                409,
                "Incident investigation is required before repair generation.",
            )

        workspace_path = create_incident_workspace(
            project.repository_url,
            commit_sha,
            incident.id,
        )

        source_files = collect_workspace_sources(workspace_path)

        evidence_rows = (
            db.query(Evidence)
            .filter(Evidence.incident_id == incident.id)
            .order_by(Evidence.created_at.desc())
            .limit(10)
            .all()
        )

        baseline_evidence = [
            {
                "type": item.evidence_type,
                "command": item.command,
                "exit_code": item.exit_code,
                "output": (item.output or "")[-3000:],
            }
            for item in evidence_rows
        ]

        test_rows = (
            db.query(TestRun)
            .filter(TestRun.incident_id == incident.id)
            .order_by(TestRun.created_at.desc())
            .limit(10)
            .all()
        )

        test_history = [
            {
                "test_type": item.test_type,
                "command": item.command,
                "result": item.result,
                "exit_code": item.exit_code,
                "logs": (item.logs or "")[-3000:],
            }
            for item in test_rows
        ]

        research_rows = (
            db.query(ResearchResult)
            .filter(ResearchResult.incident_id == incident.id)
            .order_by(ResearchResult.retrieved_at.desc())
            .limit(5)
            .all()
        )

        external_research = [
            {
                "title": item.title,
                "source_url": item.source_url,
                "content": (item.content or "")[:2000],
            }
            for item in research_rows
        ]

        context = {
            "incident": {
                "id": incident.id,
                "title": incident.title,
                "error_message": incident.error_message,
                "root_cause": incident.root_cause,
                "status": incident.status,
            },
            "project": {
                "name": project.name,
                "repository_url": project.repository_url,
                "language": project.language,
                "framework": project.framework,
            },
            "commit_sha": commit_sha,
            "investigation": {
                "summary": investigation.summary,
                "root_cause_hypotheses": (
                    investigation.root_cause_hypotheses
                ),
                "affected_files": investigation.affected_files,
                "supporting_evidence": (
                    investigation.supporting_evidence
                ),
                "recommended_repair": (
                    investigation.recommended_repair
                ),
                "confidence": investigation.confidence,
            },
            "baseline_evidence": baseline_evidence,
            "test_history": test_history,
            "external_research": external_research,
            "repository_source_files": source_files,
        }

        ai_result, model_name = generate_repair(context)

        if not ai_result.patch.strip():
            raise HTTPException(
                status_code=422,
                detail="Gemini returned an empty repair patch.",
            )

        print("\n========== GEMINI FIRST PATCH ==========")
        print(ai_result.patch)
        print("========== END FIRST PATCH ==========\n")

        try:
            changed_files = validate_patch(
                workspace_path,
                ai_result.patch,
            )

        except PatchValidationError as first_error:
            print("\nFIRST PATCH REJECTED:")
            print(str(first_error))

            correction_error = (
                str(first_error)
                + "\n\nThe previous patch was rejected by "
                "git apply --check.\n"
                "Read the exact original source files supplied "
                "in repository_source_files.\n"
                "Generate a valid unified diff using exact "
                "file paths and original source lines.\n"
                "Do not add or delete files.\n"
                "Do not invent source lines.\n"
                "The patch must pass git apply --check."
            )

            ai_result, model_name = generate_repair(
                context,
                correction_error=correction_error,
            )

            if not ai_result.patch.strip():
                raise HTTPException(
                    status_code=422,
                    detail="Gemini returned an empty corrected patch.",
                )

            print("\n========== GEMINI CORRECTED PATCH ==========")
            print(ai_result.patch)
            print("========== END CORRECTED PATCH ==========\n")

            changed_files = validate_patch(
                workspace_path,
                ai_result.patch,
            )

        repair = Repair(
            incident_id=incident.id,
            patch=ai_result.patch,
            changed_files=changed_files,
            validation_status="valid",
            explanation=ai_result.explanation,
            risk_level=ai_result.risk_level,
            approval_status="pending",
            status="proposed",
        )

        db.add(repair)
        db.flush()

        # Update incident lifecycle
        incident.status = "repair_proposed"

        activity = ActivityLog(
            incident_id=incident.id,
            action="candidate_repair_generated",
            details=json.dumps(
                {
                    "repair_id": repair.id,
                    "model": model_name,
                    "changed_files": changed_files,
                    "validation_status": "valid",
                    "incident_status": incident.status,
                },
                ensure_ascii=False,
            ),
        )

        db.add(activity)
        db.commit()
        db.refresh(repair)
        db.refresh(incident)

        return {
            "message": "Candidate repair generated and validated.",
            "incident_id": incident.id,
            "incident_status": incident.status,
            "repair_id": repair.id,
            "model": model_name,
            "validation_status": repair.validation_status,
            "changed_files": repair.changed_files,
            "explanation": repair.explanation,
            "risk_level": repair.risk_level,
            "approval_status": repair.approval_status,
            "status": repair.status,
            "applied": False,
            "patch": repair.patch,
        }

    except HTTPException:
        db.rollback()
        raise

    except PatchValidationError as exc:
        db.rollback()
        raise HTTPException(
            status_code=422,
            detail=f"Candidate patch rejected: {str(exc)}",
        )

    except WorkspaceError as exc:
        db.rollback()
        raise HTTPException(
            status_code=400,
            detail=f"Workspace error: {str(exc)}",
        )

    except subprocess.TimeoutExpired:
        db.rollback()
        raise HTTPException(
            status_code=504,
            detail="Git workspace operation timed out.",
        )

    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=f"Repair generation failed: {str(exc)}",
        )

    finally:
        if workspace_path:
            try:
                cleanup_workspace(workspace_path)
            except Exception as cleanup_error:
                print(
                    "Workspace cleanup warning:",
                    str(cleanup_error),
                )


@router.post("/api/repairs/{repair_id}/approve")
def approve_repair(
    repair_id: str,
    db: Session = Depends(get_db),
):
    repair = (
        db.query(Repair)
        .filter(Repair.id == repair_id)
        .first()
    )

    if not repair:
        raise HTTPException(404, "Repair not found.")

    if repair.status != "proposed":
        raise HTTPException(
            409,
            "Only proposed repairs can be approved.",
        )

    if repair.validation_status != "valid":
        raise HTTPException(
            400,
            "Repair must pass validation before approval.",
        )

    if repair.approval_status != "pending":
        raise HTTPException(
            409,
            "Repair already has an approval decision.",
        )

    incident = (
        db.query(Incident)
        .filter(Incident.id == repair.incident_id)
        .first()
    )

    if not incident:
        raise HTTPException(404, "Incident not found.")

    try:
        repair.approval_status = "approved"

        approval = Approval(
            repair_id=repair.id,
            approval_status="approved",
        )

        activity = ActivityLog(
            incident_id=incident.id,
            action="repair_approved",
            details=json.dumps({
                "repair_id": repair.id,
                "approval_status": "approved",
            }),
        )

        db.add(approval)
        db.add(activity)
        db.commit()

        db.refresh(repair)

        return {
            "message": "Repair approved successfully.",
            "repair_id": repair.id,
            "approval_status": repair.approval_status,
            "status": repair.status,
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            500,
            "Could not save repair approval.",
        )


@router.post("/api/repairs/{repair_id}/reject")
def reject_repair(
    repair_id: str,
    db: Session = Depends(get_db),
):
    repair = (
        db.query(Repair)
        .filter(Repair.id == repair_id)
        .first()
    )

    if not repair:
        raise HTTPException(404, "Repair not found.")

    if repair.status != "proposed":
        raise HTTPException(
            409,
            "Only proposed repairs can be rejected.",
        )

    if repair.approval_status != "pending":
        raise HTTPException(
            409,
            "Repair already has an approval decision.",
        )

    incident = (
        db.query(Incident)
        .filter(Incident.id == repair.incident_id)
        .first()
    )

    if not incident:
        raise HTTPException(404, "Incident not found.")

    try:
        repair.approval_status = "rejected"
        repair.status = "rejected"

        approval = Approval(
            repair_id=repair.id,
            approval_status="rejected",
        )

        activity = ActivityLog(
            incident_id=incident.id,
            action="repair_rejected",
            details=json.dumps({
                "repair_id": repair.id,
                "approval_status": "rejected",
            }),
        )

        db.add(approval)
        db.add(activity)
        db.commit()

        db.refresh(repair)

        return {
            "message": "Repair rejected successfully.",
            "repair_id": repair.id,
            "approval_status": repair.approval_status,
            "status": repair.status,
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            500,
            "Could not save repair rejection.",
        )

@router.post("/api/repairs/{repair_id}/apply")
def apply_repair_in_isolated_workspace(
    repair_id: str,
    db: Session = Depends(get_db),
):
    workspace_path = None
    keep_workspace = False

    try:
        repair = (
            db.query(Repair)
            .filter(Repair.id == repair_id)
            .first()
        )

        if not repair:
            raise HTTPException(404, "Repair not found.")

        if repair.validation_status != "valid":
            raise HTTPException(400, "Repair is not validated.")

        if repair.status != "proposed":
            raise HTTPException(
                409,
                "Repair is not in proposed state.",
            )
        if repair.approval_status != "approved":
            raise HTTPException(
                403,
                "Repair must be approved before application.",
            )
        incident = (
            db.query(Incident)
            .filter(Incident.id == repair.incident_id)
            .first()
        )

        if not incident:
            raise HTTPException(404, "Incident not found.")

        if incident.reproduction_status != "REPRODUCED":
            raise HTTPException(
                409,
                "Baseline failure must be reproduced first.",
            )

        project = (
            db.query(Project)
            .filter(Project.id == incident.project_id)
            .first()
        )

        if not project:
            raise HTTPException(404, "Project not found.")

        commit_sha = incident.commit_sha or project.commit_sha

        if not commit_sha:
            raise HTTPException(
                400,
                "Original commit SHA is missing.",
            )

        workspace_path = create_incident_workspace(
            project.repository_url,
            commit_sha,
            incident.id,
        )

        head = subprocess.run(
            [
                "git",
                "-C",
                str(workspace_path),
                "rev-parse",
                "HEAD",
            ],
            capture_output=True,
            text=True,
            timeout=20,
            check=True,
        ).stdout.strip()

        if head.lower() != commit_sha.lower():
            raise RuntimeError(
                "Original commit verification failed."
            )

        patch_text = repair.patch.replace(
            "\r\n", "\n"
        ).replace("\r", "\n")

        if not patch_text.endswith("\n"):
            patch_text += "\n"

        changed_files = validate_patch(
            workspace_path,
            patch_text,
        )

        if sorted(changed_files) != sorted(
            repair.changed_files or []
        ):
            raise RuntimeError(
                "Changed files do not match saved repair."
            )

        result = subprocess.run(
            [
                "git",
                "-C",
                str(workspace_path),
                "apply",
                "--recount",
                "--ignore-whitespace",
            ],
            input=patch_text,
            capture_output=True,
            text=True,
            timeout=30,
        )

        if result.returncode != 0:
            raise RuntimeError(
                "Git apply failed: "
                + (result.stderr or result.stdout)[-2000:]
            )

        check = subprocess.run(
            [
                "git",
                "-C",
                str(workspace_path),
                "diff",
                "--check",
            ],
            capture_output=True,
            text=True,
            timeout=20,
        )

        if check.returncode != 0:
            raise RuntimeError(
                "git diff --check failed."
            )

        actual = subprocess.run(
            [
                "git",
                "-C",
                str(workspace_path),
                "diff",
                "--name-only",
            ],
            capture_output=True,
            text=True,
            timeout=20,
            check=True,
        ).stdout.splitlines()

        actual = sorted(
            item.replace("\\", "/")
            for item in actual
            if item.strip()
        )

        expected = sorted(
            item.replace("\\", "/")
            for item in changed_files
        )

        if actual != expected:
            raise RuntimeError(
                "Unexpected modified files detected."
            )

        activity = ActivityLog(
            incident_id=incident.id,
            action="repair_applied_in_isolated_workspace",
            details=json.dumps(
                {
                    "repair_id": repair.id,
                    "workspace_name": Path(workspace_path).name,
                    "original_commit": commit_sha,
                    "changed_files": actual,
                    "application_status": "success",
                }
            ),
        )

        repair.status = "applied_in_isolated_workspace"

        # Update incident lifecycle
        incident.status = "repair_applied"

        db.add(activity)
        db.commit()
        db.refresh(repair)
        db.refresh(incident)

        keep_workspace = True

        return {
            "message": "Repair applied in isolated workspace.",
            "repair_id": repair.id,
            "status": repair.status,
            "incident_status": incident.status,
            "workspace_name": Path(workspace_path).name,
            "original_commit": commit_sha,
            "changed_files": actual,
            "baseline_workspace_modified": False,
            "workspace_preserved_for_verification": True,
        }

    except HTTPException:
        db.rollback()
        raise

    except PatchValidationError as exc:
        db.rollback()
        raise HTTPException(
            422,
            f"Patch validation failed: {exc}",
        )

    except WorkspaceError as exc:
        db.rollback()
        raise HTTPException(
            400,
            f"Workspace error: {exc}",
        )

    except subprocess.TimeoutExpired:
        db.rollback()
        raise HTTPException(
            504,
            "Git operation timed out.",
        )

    except Exception as exc:
        db.rollback()
        raise HTTPException(
            500,
            f"Patch application failed: {exc}",
        )

    finally:
        if workspace_path is not None and not keep_workspace:
            try:
                cleanup_workspace(workspace_path)
            except Exception as exc:
                print(
                    "Workspace cleanup warning:",
                    str(exc),
                )


@router.post("/api/repairs/{repair_id}/verify")
def verify_applied_repair(
    repair_id: str,
    db: Session = Depends(get_db),
):
    repair = (
        db.query(Repair)
        .filter(Repair.id == repair_id)
        .first()
    )

    if not repair:
        raise HTTPException(
            status_code=404,
            detail="Repair not found.",
        )

    if repair.status != "applied_in_isolated_workspace":
        raise HTTPException(
            status_code=400,
            detail="Repair must be applied before verification.",
        )

    incident = (
        db.query(Incident)
        .filter(Incident.id == repair.incident_id)
        .first()
    )

    if not incident:
        raise HTTPException(
            status_code=404,
            detail="Associated incident not found.",
        )

    activity_rows = (
        db.query(ActivityLog)
        .filter(
            ActivityLog.incident_id == incident.id,
            ActivityLog.action == "repair_applied_in_isolated_workspace",
        )
        .order_by(ActivityLog.created_at.desc())
        .all()
    )

    workspace_name = None

    for activity in activity_rows:
        try:
            details = json.loads(activity.details or "{}")

            if (
                details.get("repair_id") == repair.id
                and details.get("application_status") == "success"
            ):
                workspace_name = details.get("workspace_name")
                break

        except (json.JSONDecodeError, TypeError):
            continue

    if not workspace_name:
        raise HTTPException(
            status_code=404,
            detail="Applied repair workspace record not found.",
        )

    backend_dir = Path(__file__).resolve().parents[2]

    workspace_root = (
        backend_dir / "workspaces" / "incidents"
    ).resolve()

    workspace_path = (
        workspace_root / workspace_name
    ).resolve()

    if (
        workspace_path.parent != workspace_root
        or not workspace_path.is_dir()
    ):
        raise HTTPException(
            status_code=404,
            detail="Isolated repair workspace does not exist.",
        )

    command = "python -m pytest -q"

    execution = {
        "exit_code": None,
        "stdout": "",
        "stderr": "",
        "timed_out": False,
        "execution_error": None,
    }

    try:
        execution = run_approved_command(
            workspace_path,
            command,
        )

    except DockerRunnerError as error:
        execution["execution_error"] = str(error)

    except Exception as error:
        execution["execution_error"] = (
            f"Unexpected verification error: {str(error)}"
        )

    if (
        execution["exit_code"] == 0
        and not execution["timed_out"]
        and not execution["execution_error"]
    ):
        result_status = "PASSED"
        repair.status = "verified"
        incident.status = "verified"

    elif (
        execution["timed_out"]
        or execution["execution_error"]
        or execution["exit_code"] is None
    ):
        result_status = "INCONCLUSIVE"
        repair.status = "verification_inconclusive"
        incident.status = "verification_inconclusive"

    else:
        result_status = "FAILED"
        repair.status = "verification_failed"
        incident.status = "verification_failed"

    logs = (
        f"Verification result: {result_status}\n"
        f"Repair ID: {repair.id}\n"
        f"Workspace: {workspace_name}\n"
        f"Command: {command}\n"
        f"Exit code: {execution['exit_code']}\n"
        f"Timed out: {execution['timed_out']}\n\n"
        f"STANDARD OUTPUT:\n"
        f"{execution['stdout']}\n\n"
        f"STANDARD ERROR:\n"
        f"{execution['stderr']}\n\n"
        f"EXECUTION ERROR:\n"
        f"{execution['execution_error'] or 'None'}"
    )[-30000:]

    test_run = TestRun(
        incident_id=incident.id,
        repair_id=repair.id,
        test_type="post_repair_verification",
        command=command,
        result=result_status,
        exit_code=execution["exit_code"],
        logs=logs,
    )

    verification_activity = ActivityLog(
        incident_id=incident.id,
        action="repair_verification_completed",
        details=json.dumps({
            "repair_id": repair.id,
            "result": result_status,
            "workspace_name": workspace_name,
            "exit_code": execution["exit_code"],
            "incident_status": incident.status,
        }),
    )

    try:
        db.add(test_run)
        db.add(verification_activity)

        db.commit()
        db.refresh(test_run)
        db.refresh(repair)
        db.refresh(incident)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not save verification results.",
        )

    return {
        "message": "Repair verification completed.",
        "repair_id": repair.id,
        "repair_status": repair.status,
        "incident_id": incident.id,
        "incident_status": incident.status,
        "verification_result": result_status,
        "test_run_id": test_run.id,
        "command": command,
        "exit_code": execution["exit_code"],
        "timed_out": execution["timed_out"],
        "execution_error": execution["execution_error"],
        "logs": logs,
    }
