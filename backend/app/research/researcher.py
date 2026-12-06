
import logging
import os
from pathlib import Path
from urllib.parse import urlparse

import requests
from dotenv import load_dotenv


BASE_DIR = Path(__file__).resolve().parents[2]
load_dotenv(BASE_DIR / ".env")

logger = logging.getLogger(__name__)

OLOSTEP_BASE_URL = "https://api.olostep.com/v1"
MAX_RESULTS = 5
MAX_SCRAPES = 3
MAX_CONTENT_LENGTH = 10000
REQUEST_TIMEOUT = 45


def _collect_text(data, target_keys, max_items=8):
    found = []

    def walk(value):
        if len(found) >= max_items:
            return

        if isinstance(value, dict):
            for key, item in value.items():
                if (
                    key.lower() in target_keys
                    and isinstance(item, (str, int, float))
                ):
                    text = str(item).strip()
                    if text and text not in found:
                        found.append(text)

                if isinstance(item, (dict, list)):
                    walk(item)

                if len(found) >= max_items:
                    return

        elif isinstance(value, list):
            for item in value:
                walk(item)
                if len(found) >= max_items:
                    return

    walk(data)
    return found


def _build_research_query(context):
    titles = _collect_text(
        context,
        {"title", "name", "incident_title"},
        2
    )

    errors = _collect_text(
        context,
        {
            "error",
            "error_message",
            "exception",
            "exception_type",
            "message",
            "failure",
            "failure_reason",
        },
        4
    )

    dependencies = _collect_text(
        context,
        {
            "dependencies",
            "dependency",
            "package",
            "package_name",
            "framework",
            "framework_name",
        },
        4
    )

    parts = [
        "Find technical documentation and known solutions for this software failure.",
        "Prefer official documentation and reliable technical sources.",
    ]

    if titles:
        parts.append("Incident: " + "; ".join(titles))

    if errors:
        parts.append("Error evidence: " + "; ".join(errors))

    if dependencies:
        parts.append("Frameworks or dependencies: " + "; ".join(dependencies))

    return " ".join(parts)[:1500]


def _get_result_object(data):
    if isinstance(data, dict):
        result = data.get("result")
        if isinstance(result, dict):
            return result
        return data
    return {}


def _extract_page_content(data):
    result = _get_result_object(data)

    for key in (
        "markdown_content",
        "text_content",
        "content",
        "markdown",
        "text"
    ):
        value = result.get(key)
        if isinstance(value, str) and value.strip():
            return value.strip()[:MAX_CONTENT_LENGTH]

    return ""


def _valid_public_url(url):
    if not isinstance(url, str):
        return False

    try:
        parsed = urlparse(url)
        return (
            parsed.scheme == "https"
            and bool(parsed.netloc)
            and not parsed.username
            and not parsed.password
        )
    except ValueError:
        return False


def research_incident(context):
    """
    Search and scrape technical references for an incident.

    Returns an empty list if Olostep is not configured or unavailable.
    External research is supplementary and must never block investigation.
    """

    api_key = os.getenv("OLOSTEP_API_KEY")

    if not api_key:
        logger.info(
            "Olostep is not configured. Skipping external research."
        )
        return []

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }

    query = _build_research_query(context)

    try:
        search_response = requests.post(
            f"{OLOSTEP_BASE_URL}/searches",
            headers=headers,
            json={"query": query},
            timeout=REQUEST_TIMEOUT,
        )

        search_response.raise_for_status()
        search_data = search_response.json()
        search_result = _get_result_object(search_data)

        links = search_result.get("links", [])

        if not isinstance(links, list):
            logger.warning(
                "Olostep returned an unexpected search response."
            )
            return []

    except (requests.RequestException, ValueError) as exc:
        logger.warning("Olostep search failed: %s", exc)
        return []

    research_results = []

    for item in links[:MAX_RESULTS]:
        if not isinstance(item, dict):
            continue

        source_url = item.get("url")

        if not _valid_public_url(source_url):
            continue

        title = str(
            item.get("title") or "Untitled technical reference"
        )
        description = str(item.get("description") or "")

        try:
            scrape_response = requests.post(
                f"{OLOSTEP_BASE_URL}/scrapes",
                headers=headers,
                json={
                    "url_to_scrape": source_url,
                    "formats": ["markdown"],
                },
                timeout=REQUEST_TIMEOUT,
            )

            scrape_response.raise_for_status()
            scrape_data = scrape_response.json()
            content = _extract_page_content(scrape_data)

        except (requests.RequestException, ValueError) as exc:
            logger.warning(
                "Olostep scrape failed for %s: %s",
                source_url,
                exc
            )
            content = ""

        if not content:
            content = description[:MAX_CONTENT_LENGTH]

        if not content:
            continue

        research_results.append({
            "query": query,
            "title": title[:500],
            "source_url": source_url,
            "source_name": urlparse(source_url).netloc[:255],
            "content": content,
        })

        if len(research_results) >= MAX_SCRAPES:
            break

    logger.info(
        "Olostep research completed. Retrieved %s sources.",
        len(research_results)
    )

    return research_results
