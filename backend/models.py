

from pydantic import BaseModel
from typing import List, Optional

# ----- REQUEST MODELS -----

class CustomerMessage(BaseModel):
    customer_id: str
    customer_name: str
    message: str

class BulkPredictRequest(BaseModel):
    customers: List[CustomerMessage]

class TrainRequest(BaseModel):
    data_path: Optional[str] = "data/raw/telco_churn.csv"


# ----- RESPONSE MODELS -----

class CustomerRiskResponse(BaseModel):
    customer_id: str
    customer_name: str
    message: str
    sentiment_score: float        # VADER score -1 to +1
    sentiment_label: str          # Positive / Neutral / Negative
    risk_score: int               # 0 to 100
    risk_level: str               # High / Medium / Low
    warning_phrases: List[str]    # key churn signal words
    action: str                   # recommended CSM action

class BulkPredictResponse(BaseModel):
    total_customers: int
    high_risk_count: int
    medium_risk_count: int
    low_risk_count: int
    results: List[CustomerRiskResponse]

class TrainResponse(BaseModel):
    message: str
    accuracy: float
    model_path: str