import joblib
import numpy as np
import pandas as pd
import os

class MLService:
    def __init__(self):
        self.model_path = "models_artifact/multi_disease_model.pkl"
        self.model = None
        self._load_model()
        
        # Mapping for output
        self.disease_map = {
            0: ("Healthy / Normal", "None", "Maintain Healthy Lifestyle"),
            1: ("Heart Disease", "Aspirin, Atorvastatin", "Consult Cardiologist, Low Sodium Diet"),
            2: ("Viral Influenza", "Paracetamol, Oseltamivir", "Rest, Fluids, Self-Isolation"),
            3: ("Diabetes Type 2", "Metformin, Insulin", "Low Sugar Diet, Regular Exercise"),
            4: ("Allergic Reaction", "Cetirizine, Epinephrine", "Avoid Allergens, Antihistamines"),
            5: ("Migraine / Headache", "Ibuprofen, Sumatriptan", "Dark Room, Sleep, Stress Management")
        }

    def _load_model(self):
        if os.path.exists(self.model_path):
            try:
                self.model = joblib.load(self.model_path)
                print("Multi-Disease Random Forest Model loaded successfully.")
            except Exception as e:
                print(f"Error loading model: {e}")
        else:
            print(f"Model not found at {self.model_path}. Please run train_model.py")

    def predict(self, clinical_data: dict):
        """
        Pure ML Prediction for Multiple Diseases using Random Forest.
        No heuristics used.
        """
        if not self.model:
            return {"disease": "Model Not Loaded", "confidence": 0.0, "medicine": "N/A", "precautions": "N/A"}

        try:
            # 1. Parse Input Features
            # We match the feature columns used in training exactly
            
            # Base Heart Features
            feature_vector = [
                clinical_data.get('age', 30),
                clinical_data.get('sex', 0),
                clinical_data.get('cp', 0),
                clinical_data.get('trestbps', 120),
                clinical_data.get('chol', 200),
                clinical_data.get('fbs', 0),
                clinical_data.get('restecg', 0),
                clinical_data.get('thalach', 120),
                clinical_data.get('exang', 0),
                clinical_data.get('oldpeak', 0.0),
                clinical_data.get('slope', 0),
                clinical_data.get('ca', 0),
                clinical_data.get('thal', 0)
            ]
            
            # Symptom Parsing (Text -> Boolean Features)
            symptoms = clinical_data.get('symptoms', '').lower()
            
            feature_vector.extend([
                1 if any(x in symptoms for x in ['fever', 'hot']) else 0,         # symptom_fever
                1 if any(x in symptoms for x in ['cough', 'cold']) else 0,        # symptom_cough
                1 if any(x in symptoms for x in ['fatigue', 'tired']) else 0,     # symptom_fatigue
                1 if any(x in symptoms for x in ['thirst', 'dry']) else 0,        # symptom_thirst  (Diabetes)
                1 if any(x in symptoms for x in ['urine', 'toilet']) else 0,      # symptom_urination (Diabetes)
                1 if any(x in symptoms for x in ['rash', 'red']) else 0,          # symptom_rash (Allergy)
                1 if any(x in symptoms for x in ['itch']) else 0,                 # symptom_itch (Allergy)
                1 if any(x in symptoms for x in ['headache', 'head']) else 0,     # symptom_headache (Migraine)
                1 if any(x in symptoms for x in ['nausea', 'vomit']) else 0,      # symptom_nausea (Migraine)
            ])
            
            # 2. Predict using Random Forest
            X = np.array([feature_vector])
            pred_class = self.model.predict(X)[0]
            probs = self.model.predict_proba(X)[0]
            confidence = float(max(probs))
            
            # 3. Map Result
            disease_name, medicine, precautions = self.disease_map.get(int(pred_class), ("Unknown", "N/A", "N/A"))
            
            return {
                "disease": disease_name,
                "confidence": confidence,
                "medicine": medicine,
                "precautions": precautions,
                "probabilities": {str(k): float(v) for k, v in enumerate(probs)}
            }

        except Exception as e:
            print(f"Prediction Error: {e}")
            return {"disease": "Error", "confidence": 0.0}
