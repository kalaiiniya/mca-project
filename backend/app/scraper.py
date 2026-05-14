import requests
from bs4 import BeautifulSoup
import re

def scrape_job_description(url: str) -> str:
    """
    Scrapes job description from a URL (LinkedIn, Indeed, or any job board).
    Uses a common User-Agent to avoid basic bot detection.
    """
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
    }

    try:
        # Standardize the URL if needed (e.g. ensure http/https)
        if not url.startswith("http"):
            url = "https://" + url

        response = requests.get(url, headers=headers, timeout=15)
        response.raise_for_status()
        
        soup = BeautifulSoup(response.text, "html.parser")

        # ── LinkedIn Specific ──────────────────────────────────────────────────
        if "linkedin.com" in url:
            # Public LinkedIn job pages use these common classes
            target = soup.find("div", {"class": re.compile(r"description__text|show-more-less-html__markup|job-description")})
            if target:
                return target.get_text(separator="\n", strip=True)

        # ── Generic Fallback (for other sites) ──────────────────────────────────
        # Many sites put JD in <article> or specific containers
        potential_containers = [
            soup.find("article"),
            soup.find("div", {"id": "jobDescriptionText"}), # Indeed
            soup.find("div", {"class": "job-description"}),
            soup.find("div", {"id": "description"}),
        ]
        
        for container in potential_containers:
            if container:
                return container.get_text(separator="\n", strip=True)

        # ── Absolute Fallback ──────────────────────────────────────────────────
        # If no container found, try to get the largest text block
        # (This is a bit naive but better than nothing)
        paragraphs = soup.find_all("p")
        if paragraphs:
            text = "\n".join([p.get_text(strip=True) for p in paragraphs if len(p.get_text()) > 20])
            if len(text) > 200:
                return text

        return "Successfully loaded page, but could not automatically detect the job description block. Please copy-paste manually."

    except requests.exceptions.HTTPError as e:
        if e.response.status_code == 429:
            return "Error: Too many requests. The site is blocking the scraper. Please try again later or copy-paste manually."
        return f"HTTP Error: {e.response.status_code}"
    except Exception as e:
        return f"Error: {str(e)}"
