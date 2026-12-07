
def detect_failure(data):
    event_type = str(
        data.get("event_type", "application_error")
    ).lower()

    message = data.get("error_message") or data.get("message")
    stack_trace = data.get("stack_trace")
    logs = data.get("logs")
    output = data.get("output")
    command = data.get("command")
    exit_code = data.get("exit_code")
    health_status = data.get("health_status")

    supported_events = {
        "application_error",
        "exception",
        "stack_trace",
        "test_failure",
        "failed_health_check",
        "application_log"
    }

    failed = event_type in supported_events

    if exit_code is not None and exit_code != 0:
        failed = True

    if health_status is not None:
        if str(health_status).lower() not in {
            "healthy", "ok", "success", "200"
        }:
            failed = True

    if data.get("success") is False:
        failed = True

    combined_message = "\n".join(
        str(value)
        for value in [message, stack_trace, logs, output]
        if value
    )

    if not failed or not combined_message.strip():
        return None

    title = data.get("title") or (
        f"Detected {event_type.replace('_', ' ')}"
    )

    return {
        "title": title[:250],
        "error_message": combined_message[:20000],
        "source": event_type,
        "command": command,
        "exit_code": exit_code
    }
