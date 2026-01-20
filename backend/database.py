import firebase_admin
from firebase_admin import credentials, firestore, auth

# Initialize Firebase Admin
# Check if default app is already initialized to avoid errors during hot reload
if not firebase_admin._apps:
    try:
        cred = credentials.Certificate("serviceAccountKey.json")
        firebase_admin.initialize_app(cred)
        print("Firebase Admin initialized successfully.")
        
        # Initialize Firestore
        db = firestore.client()
        
    except Exception as e:
        print(f"Failed to initialize Firebase: {e}")
        db = None
else:
    db = firestore.client()

# Re-export auth for usage in main.py
admin_auth = auth
