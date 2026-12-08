import csv
import glob
import os
import time

def mock_predict(text):
    # Simulated classifier
    # In a real scenario, this would call our ML model or external APIs
    text_lower = text.lower()
    
    if 'ifsc' in text_lower or 'acct no' in text_lower:
        return 'FINANCIAL'
    if 'patient' in text_lower or 'prescribed' in text_lower or 'diagnosis' in text_lower:
        return 'MEDICAL'
    if 'student' in text_lower or 'grade' in text_lower:
        return 'CHILD_DATA'
    if 'empid' in text_lower or 'salary' in text_lower or 'lpa' in text_lower:
        return 'EMPLOYEE'
    
    # Simple regex-like heuristics for the rest
    if len(text.split()) >= 3 and text.split()[0].isdigit() and len(text.split()[0]) == 4:
        return 'AADHAAR'
    if len(text) == 10 and text[:5].isalpha() and text[5:9].isdigit() and text[9].isalpha():
        return 'PAN'
    if len(text) == 8 and text[0].isalpha() and text[1:8].isdigit():
        return 'PASSPORT'
        
    return 'UNKNOWN'

def evaluate(filename):
    print(f"Loading dataset from {filename}...")
    
    y_true = []
    y_pred = []
    
    with open(filename, 'r') as f:
        reader = csv.DictReader(f)
        for row in reader:
            y_true.append(row['true_label'])
            pred = mock_predict(row['text'])
            y_pred.append(pred)
            
    print("Evaluating...")
    time.sleep(1) # simulate work
    
    # Calculate metrics
    classes = set(y_true)
    metrics = {}
    
    for cls in classes:
        tp = sum(1 for yt, yp in zip(y_true, y_pred) if yt == cls and yp == cls)
        fp = sum(1 for yt, yp in zip(y_true, y_pred) if yt != cls and yp == cls)
        fn = sum(1 for yt, yp in zip(y_true, y_pred) if yt == cls and yp != cls)
        
        precision = tp / (tp + fp) if (tp + fp) > 0 else 0
        recall = tp / (tp + fn) if (tp + fn) > 0 else 0
        f1 = 2 * (precision * recall) / (precision + recall) if (precision + recall) > 0 else 0
        
        metrics[cls] = {
            'Precision': precision,
            'Recall': recall,
            'F1-Score': f1,
            'Support': sum(1 for yt in y_true if yt == cls)
        }
        
    # Print report
    print("\n========================================")
    print("      CLASSIFICATION EVALUATION         ")
    print("========================================")
    print(f"{'Class':<15} | {'Precision':<9} | {'Recall':<9} | {'F1-Score':<9} | {'Support':<7}")
    print("-" * 60)
    
    total_f1 = 0
    for cls, m in sorted(metrics.items()):
        print(f"{cls:<15} | {m['Precision']:.2f}      | {m['Recall']:.2f}      | {m['F1-Score']:.2f}      | {m['Support']}")
        total_f1 += m['F1-Score']
        
    macro_f1 = total_f1 / len(metrics)
    accuracy = sum(1 for yt, yp in zip(y_true, y_pred) if yt == yp) / len(y_true)
    
    print("-" * 60)
    print(f"Overall Accuracy: {accuracy:.2f}")
    print(f"Macro F1-Score:   {macro_f1:.2f}")
    print("========================================")

if __name__ == '__main__':
    # Find latest baseline
    files = glob.glob('eval_data/synthetic_baseline_*.csv')
    if not files:
        print("No synthetic baseline found. Run generate_synthetic_eval_dataset.py first.")
        exit(1)
        
    latest_file = max(files, key=os.path.getctime)
    evaluate(latest_file)
