# Kavach Federated Learning Server

This directory contains the federated learning server for training and deploying PII detection models.

## Tech Stack

- **Framework**: Flower (flwr) + PyTorch
- **Strategy**: FedProx (μ=0.1)
- **Model**: MobileNetV3-Small → TFLite conversion
- **Deployment**: Docker on E2E Networks VPS

## Structure

```
fl-server/
├── server/
│   ├── main.py              # FastAPI server
│   ├── fl_server.py         # Flower server
│   ├── config.py            # Configuration
│   └── weights.py           # Model weights handling
├── models/
│   ├── pii_classifier.py    # MobileNetV3 model
│   ├── converter.py         # PyTorch to TFLite
│   └── checkpoints/         # Saved model checkpoints
├── data/
│   └── sample/              # Sample training data
├── requirements.txt
├── Dockerfile
└── docker-compose.yml
```

## Quick Start

```bash
# Install dependencies
pip install -r requirements.txt

# Start FL server
python -m server.main
```

## Docker

```bash
docker-compose up -d
```
