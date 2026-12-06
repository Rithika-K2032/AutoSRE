
import os
import re
import json
from urllib.parse import urlparse, quote
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError


class GitHubClientError(Exception):
    pass


class GitHubClient:

    API_URL = "https://api.github.com"

    def __init__(self):
        self.token = os.getenv("GITHUB_TOKEN")

    def _request(self, endpoint):
        headers = {
            "Accept": "application/vnd.github+json",
            "User-Agent": "AutoSRE"
        }

        if self.token:
            headers["Authorization"] = f"Bearer {self.token}"

        request = Request(
            self.API_URL + endpoint,
            headers=headers
        )

        try:
            with urlopen(request, timeout=20) as response:
                return json.loads(
                    response.read().decode("utf-8")
                )

        except HTTPError as error:
            if error.code in (401, 403, 404):
                raise GitHubClientError(
                    "Repository is inaccessible or GitHub access was denied."
                )

            raise GitHubClientError(
                f"GitHub API error: HTTP {error.code}"
            )

        except (URLError, TimeoutError) as error:
            raise GitHubClientError(
                f"Could not connect to GitHub: {error}"
            )

    def parse_repository_url(self, repository_url):
        parsed = urlparse(repository_url.strip())

        if (
            parsed.scheme != "https"
            or parsed.netloc.lower() != "github.com"
        ):
            raise GitHubClientError(
                "Only HTTPS GitHub repository URLs are supported."
            )

        parts = [
            part for part in parsed.path.strip("/").split("/")
            if part
        ]

        if len(parts) != 2:
            raise GitHubClientError(
                "Enter a valid GitHub repository URL."
            )

        owner, repository = parts
        repository = re.sub(r"\.git$", "", repository)

        if not re.fullmatch(r"[A-Za-z0-9_.-]+", owner):
            raise GitHubClientError("Invalid GitHub owner.")

        if not re.fullmatch(r"[A-Za-z0-9_.-]+", repository):
            raise GitHubClientError("Invalid repository name.")

        return owner, repository

    def get_repository(self, repository_url):
        owner, repository = self.parse_repository_url(
            repository_url
        )

        data = self._request(
            f"/repos/{owner}/{repository}"
        )

        if data.get("private"):
            raise GitHubClientError(
                "Private repositories require GitHub App installation authentication."
            )

        return {
            "name": data["name"],
            "full_name": data["full_name"],
            "html_url": data["html_url"],
            "clone_url": data["clone_url"],
            "default_branch": data["default_branch"],
            "language": data.get("language"),
            "private": data["private"]
        }

    def get_latest_commit(self, owner, repository, branch):
        encoded_branch = quote(branch, safe="")

        data = self._request(
            f"/repos/{owner}/{repository}/commits/{encoded_branch}"
        )

        return data["sha"]
