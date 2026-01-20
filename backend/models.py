from pydantic import BaseModel
from typing import Optional, List, Dict

class UserLogin(BaseModel):
    username: str
    password: str

class UserSignup(BaseModel):
    username: str
    password: str
    role: str
    attributes: Dict[str, str] = {}
    
class UserProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    email: Optional[str] = None
    phone_number: Optional[str] = None
    address: Optional[str] = None
    date_of_birth: Optional[str] = None
    blood_type: Optional[str] = None
    emergency_contact_name: Optional[str] = None
    emergency_contact_phone: Optional[str] = None
    bio: Optional[str] = None # For doctors
    profile_image: Optional[str] = None # Base64

class RecordCreate(BaseModel):
    clinical_data: Dict
    
class RecordSearch(BaseModel):
    keyword: str
