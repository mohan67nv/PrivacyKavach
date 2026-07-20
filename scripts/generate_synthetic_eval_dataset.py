import csv
import random
import string
import uuid
import os
from datetime import datetime, timedelta

def generate_pan():
    # 5 chars, 4 nums, 1 char
    chars = ''.join(random.choices(string.ascii_uppercase, k=5))
    nums = ''.join(random.choices(string.digits, k=4))
    char = random.choice(string.ascii_uppercase)
    return f"{chars}{nums}{char}"

def generate_aadhaar():
    return f"{random.randint(1000, 9999)} {random.randint(1000, 9999)} {random.randint(1000, 9999)}"

def generate_passport():
    char = random.choice(string.ascii_uppercase)
    nums = ''.join(random.choices(string.digits, k=7))
    return f"{char}{nums}"

def generate_medical_record():
    return f"Patient Diagnosis: {random.choice(['Hypertension', 'Diabetes Type 2', 'Asthma', 'COVID-19 Positive', 'Arthritis'])}. Prescribed: {random.choice(['Metformin', 'Lisinopril', 'Albuterol', 'Paxlovid'])}."

def generate_financial_record():
    return f"Acct No: {random.randint(1000000000, 9999999999)} IFSC: {random.choice(['SBIN', 'HDFC', 'ICIC', 'UTIB'])}000{random.randint(1000, 9999)}"

def generate_employee_record():
    return f"EmpID: {random.randint(1000, 9999)} Role: {random.choice(['SDE-1', 'Manager', 'Analyst'])} Salary: {random.randint(5, 50)} LPA"

def generate_child_record():
    return f"Student Name: {random.choice(['Rahul', 'Aisha', 'Vihaan', 'Ananya'])} Age: {random.randint(5, 14)} Grade: {random.randint(1, 8)} Guardian Contact: 91{random.randint(7000000000, 9999999999)}"

categories = {
    'PAN': generate_pan,
    'AADHAAR': generate_aadhaar,
    'PASSPORT': generate_passport,
    'MEDICAL': generate_medical_record,
    'FINANCIAL': generate_financial_record,
    'EMPLOYEE': generate_employee_record,
    'CHILD_DATA': generate_child_record
}

def generate_dataset(num_records_per_category=50):
    dataset = []
    for category, generator in categories.items():
        for _ in range(num_records_per_category):
            text = generator()
            # Add some noise
            if random.random() > 0.5:
                text = f"Here is the requested document: {text}. Please keep it safe."
            dataset.append({
                'id': str(uuid.uuid4()),
                'text': text,
                'true_label': category,
                'date_added': datetime.now().isoformat()
            })
    return dataset

if __name__ == '__main__':
    dataset = generate_dataset()
    os.makedirs('eval_data', exist_ok=True)
    
    filename = f"eval_data/synthetic_baseline_{datetime.now().strftime('%Y%m%d')}.csv"
    with open(filename, 'w', newline='') as csvfile:
        fieldnames = ['id', 'text', 'true_label', 'date_added']
        writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
        
        writer.writeheader()
        for row in dataset:
            writer.writerow(row)
            
    print(f"Generated {len(dataset)} synthetic evaluation records at {filename}")
