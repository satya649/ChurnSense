
import re
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer

# Initialize VADER
analyzer = SentimentIntensityAnalyzer()

# Churn signal keywords
CHURN_KEYWORDS = [
    "cancel", "cancelling", "cancelled",
    "switching", "competitor", "alternative",
    "refund", "disappointed", "useless",
    "terrible", "worst", "horrible",
    "leaving", "unsubscribe", "quit",
    "waste", "fraud", "scam",
    "not working", "doesn't work", "broken",
    "fed up", "done with", "had enough"
]


def clean_text(text: str) -> str:
    """Lowercase, remove special characters"""
    text = text.lower()
    text = re.sub(r'[^a-zA-Z\s]', '', text)
    text = re.sub(r'\s+', ' ', text).strip()
    return text


def get_sentiment(text: str) -> dict:
    """
    Run VADER sentiment analysis
    Returns compound score + label
    """
    scores = analyzer.polarity_scores(text)
    compound = scores['compound']

    if compound <= -0.3:
        label = "Negative"
    elif compound >= 0.3:
        label = "Positive"
    else:
        label = "Neutral"

    return {
        "compound": round(compound, 4),
        "positive": round(scores['pos'], 4),
        "negative": round(scores['neg'], 4),
        "neutral": round(scores['neu'], 4),
        "label": label
    }


def extract_warning_phrases(text: str) -> list:
    """
    Check message for churn signal keywords
    Returns list of matched keywords
    """
    text_lower = text.lower()
    found = []
    for keyword in CHURN_KEYWORDS:
        if keyword in text_lower:
            found.append(keyword)
    return found


def calculate_risk_score(sentiment: dict, warning_phrases: list, message: str) -> int:
    """
    Calculate churn risk score 0-100 based on:
    - VADER sentiment compound score
    - Number of warning phrases found
    - Message length (longer angry messages = higher risk)
    """
    score = 0

    # 1. Sentiment contribution (max 50 points)
    compound = sentiment['compound']
    if compound < 0:
        score += int(abs(compound) * 50)
    elif compound < 0.2:
        score += 10

    # 2. Warning phrase contribution (max 40 points)
    score += min(len(warning_phrases) * 15, 40)

    # 3. Message length contribution (max 10 points)
    word_count = len(message.split())
    if word_count >= 40:
        score += 10
    elif word_count >= 20:
        score += 5

    return min(score, 100)


def get_risk_level(risk_score: int) -> str:
    """Convert numeric risk score to a label."""
    if risk_score >= 70:
        return "High"
    if risk_score >= 40:
        return "Medium"
    return "Low"


def get_recommended_action(risk_level: str) -> str:
    """Return a recommended customer success action."""
    if risk_level == "High":
        return "Contact customer immediately and offer retention support."
    if risk_level == "Medium":
        return "Follow up with the customer and monitor future messages."
    return "No immediate action needed."


def analyze_message(customer_id: str, customer_name: str, message: str) -> dict:
    """
    Analyze a customer message and return churn risk features.
    """
    cleaned_message = clean_text(message)
    sentiment = get_sentiment(cleaned_message)
    warning_phrases = extract_warning_phrases(message)
    risk_score = calculate_risk_score(sentiment, warning_phrases, message)
    risk_level = get_risk_level(risk_score)

    return {
        "customer_id": customer_id,
        "customer_name": customer_name,
        "message": message,
        "sentiment_score": sentiment["compound"],
        "sentiment_label": sentiment["label"],
        "risk_score": risk_score,
        "risk_level": risk_level,
        "warning_phrases": warning_phrases,
        "action": get_recommended_action(risk_level)
    }
