import json
import logging

from django.conf import settings
from google import genai

logger = logging.getLogger(__name__)

CLASSIFICATION_PROMPT = """You are a support ticket classifier. Given a ticket description, determine:

1. Category — one of: billing, technical, account, general
2. Priority — one of: low, medium, high, critical

Guidelines for category:
- billing: payment issues, invoices, charges, refunds, subscriptions, pricing
- technical: bugs, errors, crashes, performance, integration, API issues
- account: login, password, profile, permissions, access, registration
- general: feedback, questions, feature requests, anything that doesn't fit above

Guidelines for priority:
- critical: complete service outage, data loss, security breach, payment system down
- high: major feature broken, significant impact on workflow, urgent deadline
- medium: partial functionality issues, workaround available, moderate impact
- low: cosmetic issues, general questions, minor inconvenience, feature requests

Respond with ONLY valid JSON in this exact format:
{"suggested_category": "<category>", "suggested_priority": "<priority>"}

Ticket description:
{description}"""

VALID_CATEGORIES = {"billing", "technical", "account", "general"}
VALID_PRIORITIES = {"low", "medium", "high", "critical"}


def classify_ticket(description):
    api_key = settings.LLM_API_KEY
    if not api_key:
        logger.warning("No LLM API key configured, skipping classification")
        return None

    try:
        client = genai.Client(api_key=api_key)
        prompt = CLASSIFICATION_PROMPT.format(description=description)

        response = client.models.generate_content(
            model="gemini-2.0-flash",
            contents=prompt,
        )

        raw = response.text.strip()
        if raw.startswith("```"):
            raw = raw.split("\n", 1)[1]
            raw = raw.rsplit("```", 1)[0]
            raw = raw.strip()

        result = json.loads(raw)

        category = result.get("suggested_category", "").lower()
        priority = result.get("suggested_priority", "").lower()

        if category not in VALID_CATEGORIES:
            category = "general"
        if priority not in VALID_PRIORITIES:
            priority = "medium"

        return {
            "suggested_category": category,
            "suggested_priority": priority,
        }

    except json.JSONDecodeError:
        logger.error("LLM returned invalid JSON: %s", raw)
        return None
    except Exception as e:
        logger.error("LLM classification failed: %s", str(e))
        return None
