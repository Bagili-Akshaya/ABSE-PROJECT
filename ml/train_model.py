import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report
import joblib
import os

# Ensure models directory exists
os.makedirs('../backend/models_artifact', exist_ok=True)

def create_synthetic_multidisease_data(n_samples=5000):
    """
    Creates a synthetic dataset for multiple diseases:
    0: No Disease / Normal
    1: Heart Disease
    2: Viral Influenza
    3: Diabetes Type 2
    4: Allergic Reaction
    5: Migraine
    """
    np.random.seed(42)
    
    # Base Heart Features (Randomized)
    data = {
        'age': np.random.randint(20, 80, n_samples),
        'sex': np.random.randint(0, 2, n_samples),
        'cp': np.random.randint(0, 4, n_samples),
        'trestbps': np.random.randint(90, 180, n_samples),
        'chol': np.random.randint(120, 400, n_samples),
        'fbs': np.random.randint(0, 2, n_samples),
        'restecg': np.random.randint(0, 3, n_samples),
        'thalach': np.random.randint(70, 200, n_samples),
        'exang': np.random.randint(0, 2, n_samples),
        'oldpeak': np.random.uniform(0, 4.0, n_samples),
        'slope': np.random.randint(0, 3, n_samples),
        'ca': np.random.randint(0, 5, n_samples),
        'thal': np.random.randint(0, 4, n_samples),
        
        # New Symptom Features (Boolean 0/1)
        'symptom_fever': np.zeros(n_samples),
        'symptom_cough': np.zeros(n_samples),
        'symptom_fatigue': np.zeros(n_samples),
        'symptom_thirst': np.zeros(n_samples), # Diabetes
        'symptom_urination': np.zeros(n_samples), # Diabetes
        'symptom_rash': np.zeros(n_samples), # Allergy
        'symptom_itch': np.zeros(n_samples), # Allergy
        'symptom_headache': np.zeros(n_samples), # Migraine
        'symptom_nausea': np.zeros(n_samples), # Migraine
    }
    
    # Targets
    targets = np.zeros(n_samples) # Default 0 (Normal)
    
    for i in range(n_samples):
        # Assign a random "True Disease" based on probability
        # 0: Normal (30%), 1: Heart (20%), 2: Flu (15%), 3: Diabetes (15%), 4: Allergy (10%), 5: Migraine (10%)
        disease = np.random.choice([0, 1, 2, 3, 4, 5], p=[0.3, 0.2, 0.15, 0.15, 0.1, 0.1])
        targets[i] = disease
        
        # Inject Signal based on Disease
        if disease == 1: # Heart Disease
            data['age'][i] = np.random.randint(45, 80)
            data['cp'][i] = np.random.randint(1, 4) # Chest pain present
            data['chol'][i] = np.random.randint(240, 500) # High Chol
            data['exang'][i] = 1
        
        elif disease == 2: # Viral Influenza
            data['symptom_fever'][i] = 1
            data['symptom_cough'][i] = 1
            data['symptom_fatigue'][i] = np.random.choice([0, 1])
            
        elif disease == 3: # Diabetes
            data['symptom_thirst'][i] = 1
            data['symptom_urination'][i] = 1
            data['fbs'][i] = 1 # High fasting blood sugar
            
        elif disease == 4: # Allergy
            data['symptom_rash'][i] = 1
            data['symptom_itch'][i] = 1
            
        elif disease == 5: # Migraine
            data['symptom_headache'][i] = 1
            data['symptom_nausea'][i] = np.random.choice([0, 1])
            data['age'][i] = np.random.randint(20, 50) # Younger
            
    df = pd.DataFrame(data)
    df['target'] = targets
    return df

def train():
    print("Generating pure ML synthetic dataset for 5 diseases...")
    df = create_synthetic_multidisease_data(n_samples=5000)
    
    X = df.drop('target', axis=1)
    y = df['target']
    
    print(f"Dataset features: {list(X.columns)}")
    print(f"Dataset shape: {X.shape}")
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    print("Training Multi-Class Random Forest Classifier...")
    clf = RandomForestClassifier(n_estimators=200, random_state=42)
    clf.fit(X_train, y_train)
    
    y_pred = clf.predict(X_test)
    acc = accuracy_score(y_test, y_pred)
    print(f"Model Accuracy: {acc:.4f}")
    print("Classification Report:")
    print(classification_report(y_test, y_pred))
    
    # Save model
    model_path = '../backend/models_artifact/multi_disease_model.pkl'
    joblib.dump(clf, model_path)
    print(f"Pure ML Multi-Disease Model saved to {model_path}")

if __name__ == "__main__":
    train()
