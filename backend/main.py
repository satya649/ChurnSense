
import io
import pandas as pd
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

from models import (
    CustomerMessage,
    BulkPredictRequest,
    BulkPredictResponse,
    CustomerRiskResponse,
    TrainRequest,
    TrainResponse
)
from analyzer import analyze_message
from model import train_model, predict_from_message
from utils import parse_csv_to_customers, results_to_dataframe, summarize_results

# ─── APP SETUP ───────────────────────────────────────────────

app = FastAPI(
    title="ChurnSense API",
    description="Customer churn prediction using sentiment analysis",
    version="1.0.0"
)

# Allow Streamlit frontend to talk to FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ─── HEALTH CHECK ────────────────────────────────────────────

@app.get("/")
def root():
    return {
        "app": "ChurnSense API",
        "status": "running",
        "version": "1.0.0"
    }

@app.get("/health")
def health():
    return {"status": "ok"}


# ─── TRAINING ────────────────────────────────────────────────

@app.post("/train", response_model=TrainResponse)
def train(request: TrainRequest):
    """
    Train XGBoost model on Telco dataset
    POST /train
    """
    try:
        accuracy, report = train_model(request.data_path)
        return TrainResponse(
            message="Model trained successfully",
            accuracy=round(accuracy, 4),
            model_path="models/xgboost_churn.pkl"
        )
    except FileNotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ─── SINGLE PREDICTION ───────────────────────────────────────

@app.post("/predict", response_model=CustomerRiskResponse)
def predict_single(customer: CustomerMessage):
    """
    Predict churn risk for a single customer message
    POST /predict
    Body: { customer_id, customer_name, message }
    """
    try:
        result = predict_from_message(
            customer.customer_id,
            customer.customer_name,
            customer.message
        )
        return CustomerRiskResponse(**result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ─── BULK PREDICTION ─────────────────────────────────────────

@app.post("/predict/bulk", response_model=BulkPredictResponse)
def predict_bulk(request: BulkPredictRequest):
    """
    Predict churn risk for multiple customers at once
    POST /predict/bulk
    Body: { customers: [ {customer_id, customer_name, message} ] }
    """
    try:
        results = []
        for customer in request.customers:
            result = predict_from_message(
                customer.customer_id,
                customer.customer_name,
                customer.message
            )
            results.append(CustomerRiskResponse(**result))

        summary = summarize_results(results)

        return BulkPredictResponse(
            total_customers=summary['total_customers'],
            high_risk_count=summary['high_risk_count'],
            medium_risk_count=summary['medium_risk_count'],
            low_risk_count=summary['low_risk_count'],
            results=results
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ─── CSV UPLOAD ──────────────────────────────────────────────

@app.post("/predict/csv", response_model=BulkPredictResponse)
async def predict_csv(file: UploadFile = File(...)):
    """
    Upload a CSV file and get churn predictions for all customers
    POST /predict/csv
    Form: file (CSV)
    """
    if not file.filename.endswith('.csv'):
        raise HTTPException(
            status_code=400,
            detail="Only CSV files are accepted"
        )
    try:
        contents = await file.read()
        customers = parse_csv_to_customers(contents)

        results = []
        for customer in customers:
            result = predict_from_message(
                customer.customer_id,
                customer.customer_name,
                customer.message
            )
            results.append(CustomerRiskResponse(**result))

        summary = summarize_results(results)

        return BulkPredictResponse(
            total_customers=summary['total_customers'],
            high_risk_count=summary['high_risk_count'],
            medium_risk_count=summary['medium_risk_count'],
            low_risk_count=summary['low_risk_count'],
            results=results
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ─── EXPORT RESULTS ──────────────────────────────────────────

@app.post("/export/csv")
def export_csv(request: BulkPredictRequest):
    """
    Run predictions and return results as downloadable CSV
    POST /export/csv
    """
    try:
        results = []
        for customer in request.customers:
            result = predict_from_message(
                customer.customer_id,
                customer.customer_name,
                customer.message
            )
            results.append(CustomerRiskResponse(**result))

        df = results_to_dataframe(results)
        stream = io.StringIO()
        df.to_csv(stream, index=False)
        stream.seek(0)

        return StreamingResponse(
            iter([stream.getvalue()]),
            media_type="text/csv",
            headers={
                "Content-Disposition": "attachment; filename=churn_results.csv"
            }
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))