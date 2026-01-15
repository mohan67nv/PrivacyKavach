"""
PII Classifier Model - MobileNetV3-Small
For classifying document types: Aadhaar, PAN, Passport, etc.
"""

import torch
import torch.nn as nn
from torchvision.models import mobilenet_v3_small, MobileNet_V3_Small_Weights


class PIIClassifier(nn.Module):
    """
    PII Document Classifier using MobileNetV3-Small backbone
    
    Classes:
    0: None (not PII)
    1: Aadhaar
    2: PAN
    3: Passport
    4: Voter ID
    5: Driving License
    6: Bank Statement
    7: Medical Report
    8: Insurance Card
    9: Student ID
    10: Biodata
    11: Other PII
    """
    
    NUM_CLASSES = 12
    
    def __init__(self, num_classes: int = 12, pretrained: bool = True):
        super().__init__()
        
        # Load pretrained MobileNetV3-Small
        if pretrained:
            weights = MobileNet_V3_Small_Weights.IMAGENET1K_V1
            self.backbone = mobilenet_v3_small(weights=weights)
        else:
            self.backbone = mobilenet_v3_small()
        
        # Replace classifier head
        in_features = self.backbone.classifier[3].in_features
        self.backbone.classifier[3] = nn.Linear(in_features, num_classes)
        
        self.num_classes = num_classes
    
    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.backbone(x)
    
    def predict(self, x: torch.Tensor) -> tuple:
        """Get prediction and confidence"""
        self.eval()
        with torch.no_grad():
            logits = self.forward(x)
            probs = torch.softmax(logits, dim=1)
            confidence, predicted = torch.max(probs, 1)
        return predicted.item(), confidence.item()
    
    @staticmethod
    def get_class_names() -> list:
        return [
            "none",
            "aadhaar",
            "pan",
            "passport",
            "voter_id",
            "driving_license",
            "bank_statement",
            "medical_report",
            "insurance_card",
            "student_id",
            "biodata",
            "other",
        ]
    
    @classmethod
    def load_from_checkpoint(cls, path: str, num_classes: int = 12):
        """Load model from checkpoint"""
        model = cls(num_classes=num_classes, pretrained=False)
        model.load_state_dict(torch.load(path, map_location="cpu"))
        return model


def get_model(pretrained: bool = True) -> PIIClassifier:
    """Get PII classifier model"""
    return PIIClassifier(pretrained=pretrained)


def get_transforms():
    """Get image transforms for model input"""
    from torchvision import transforms
    
    return transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize(
            mean=[0.485, 0.456, 0.406],
            std=[0.229, 0.224, 0.225],
        ),
    ])
