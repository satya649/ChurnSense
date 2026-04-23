from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
import re

analyzer = SentimentIntensityAnalyzer()

def clean_text(text: str) -> str:
    text = text.lower()
    text = re.sub(r'[^a-zA-Z\s]', '', text)
    text = re.sub(r'\s+', ' ', text).strip()
    return text

messages = [
    "I'm considering switching to a competitor because your service has been unreliable lately.",
    "im considering switching to a competitor because your service has been unreliable lately", # cleaned
    "Help!!!",
    "help", # cleaned
    "I am very happy!",
    "i am very happy" # cleaned
]

for msg in messages:
    cleaned = clean_text(msg)
    score_orig = analyzer.polarity_scores(msg)['compound']
    score_cleaned = analyzer.polarity_scores(cleaned)['compound']
    print(f"Original: '{msg}' -> Score: {score_orig}")
    print(f"Cleaned:  '{cleaned}' -> Score: {score_cleaned}")
    print("-" * 20)
