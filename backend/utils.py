
import pandas as pd
import io
from typing import List
from models import CustomerMessage


def parse_csv_to_customers(file_bytes: bytes) -> List[CustomerMessage]:
    """
    Parse uploaded CSV file into list of CustomerMessage objects
    Expected CSV columns: customer_id, customer_name, message
    """
    df = pd.read_csv(io.BytesIO(file_bytes))

    # Validate required columns
    required_columns = ['customer_id', 'customer_name', 'message']
    missing = [col for col in required_columns if col not in df.columns]
    if missing:
        raise ValueError(f"Missing columns in CSV: {missing}")

    # Drop rows with empty messages
    df = df.dropna(subset=['message'])
    df = df[df['message'].str.strip() != '']

    # Convert to CustomerMessage objects
    customers = []
    for _, row in df.iterrows():
        customers.append(CustomerMessage(
            customer_id=str(row['customer_id']),
            customer_name=str(row['customer_name']),
            message=str(row['message'])
        ))

    return customers


def results_to_dataframe(results: list) -> pd.DataFrame:
    """
    Convert list of prediction results to a pandas DataFrame
    Used for exporting results as CSV
    """
    return pd.DataFrame([{
        "customer_id": r.customer_id,
        "customer_name": r.customer_name,
        "message": r.message,
        "sentiment_score": r.sentiment_score,
        "sentiment_label": r.sentiment_label,
        "risk_score": r.risk_score,
        "risk_level": r.risk_level,
        "warning_phrases": ", ".join(r.warning_phrases),
        "action": r.action
    } for r in results])


def summarize_results(results: list) -> dict:
    """
    Generate summary stats from prediction results
    """
    total = len(results)
    high = sum(1 for r in results if r.risk_level == "High")
    medium = sum(1 for r in results if r.risk_level == "Medium")
    low = sum(1 for r in results if r.risk_level == "Low")
    avg_risk = round(sum(r.risk_score for r in results) / total, 2) if total > 0 else 0

    return {
        "total_customers": total,
        "high_risk_count": high,
        "medium_risk_count": medium,
        "low_risk_count": low,
        "average_risk_score": avg_risk
    }