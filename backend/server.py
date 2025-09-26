from fastapi import FastAPI, APIRouter, HTTPException, Depends, status, UploadFile, File
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.responses import FileResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta, date
import jwt
from passlib.context import CryptContext
import bcrypt
import shutil

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Create uploads directory for PDF files
UPLOADS_DIR = ROOT_DIR / "uploads" / "invoices"
UPLOADS_DIR.mkdir(parents=True, exist_ok=True)

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI(title="On Umzug Partner Plattform", version="1.0.0")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Security
security = HTTPBearer()
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
SECRET_KEY = os.environ.get("JWT_SECRET", "your-secret-key-change-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

# Models
class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    role: str  # "admin" or "partner"
    is_active: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    
    # Admin fields
    full_name: Optional[str] = None
    
    # Partner fields
    firmenname: Optional[str] = None
    handelsregister_nr: Optional[str] = None
    strasse_hausnummer: Optional[str] = None
    ort: Optional[str] = None
    plz: Optional[str] = None
    mwst_nr: Optional[str] = None
    steuernummer: Optional[str] = None
    iban: Optional[str] = None
    bic: Optional[str] = None
    bank: Optional[str] = None
    inhaber: Optional[str] = None
    telefon: Optional[str] = None
    gespraechspartner: Optional[str] = None

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    role: str
    full_name: Optional[str] = None
    
    # Partner creation fields
    firmenname: Optional[str] = None
    handelsregister_nr: Optional[str] = None
    strasse_hausnummer: Optional[str] = None
    ort: Optional[str] = None
    plz: Optional[str] = None
    mwst_nr: Optional[str] = None
    steuernummer: Optional[str] = None
    iban: Optional[str] = None
    bic: Optional[str] = None
    bank: Optional[str] = None
    inhaber: Optional[str] = None
    telefon: Optional[str] = None
    gespraechspartner: Optional[str] = None

class PartnerCreateByAdmin(BaseModel):
    email: EmailStr
    password: str
    firmenname: str
    handelsregister_nr: Optional[str] = None
    strasse_hausnummer: str
    ort: str
    plz: str
    mwst_nr: Optional[str] = None
    steuernummer: Optional[str] = None
    iban: Optional[str] = None
    bic: Optional[str] = None
    bank: Optional[str] = None
    inhaber: Optional[str] = None
    telefon: str
    gespraechspartner: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str
    user: User

class Address(BaseModel):
    strasse_hausnummer: str
    plz: str
    ort: str

class Job(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    telefon: str
    demontage: bool = False
    montage: bool = False
    preis_inkl_mwst: Optional[float] = None
    umzugsdatum: datetime
    umzugstermin: Optional[str] = None
    auszugsadresse: Address
    einzugsadresse: Address
    umzugsgutliste: Optional[str] = None
    
    status: str = "offen"  # offen, unter_pruefung, genehmigt, abgelehnt
    interested_partner_id: Optional[str] = None
    approved_partner_id: Optional[str] = None
    created_by: str  # admin user id
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class JobCreate(BaseModel):
    name: str
    telefon: str
    demontage: bool = False
    montage: bool = False
    preis_inkl_mwst: Optional[float] = None
    umzugsdatum: datetime
    umzugstermin: Optional[str] = None
    auszugsadresse: Address
    einzugsadresse: Address
    umzugsgutliste: Optional[str] = None

class JobUpdate(BaseModel):
    name: Optional[str] = None
    telefon: Optional[str] = None
    demontage: Optional[bool] = None
    montage: Optional[bool] = None
    preis_inkl_mwst: Optional[float] = None
    umzugsdatum: Optional[datetime] = None
    umzugstermin: Optional[str] = None
    auszugsadresse: Optional[Address] = None
    einzugsadresse: Optional[Address] = None
    umzugsgutliste: Optional[str] = None

class Message(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    sender_id: str
    recipient_id: str
    betreff: str
    inhalt: str
    job_id: Optional[str] = None
    gelesen: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class MessageCreate(BaseModel):
    recipient_id: str
    betreff: str
    inhalt: str
    job_id: Optional[str] = None

class PasswordChange(BaseModel):
    current_password: str
    new_password: str

class Rechnung(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    datum: date
    rechnung_nr: str
    betrag: float
    partner_id: str
    pdf_filename: Optional[str] = None
    pdf_path: Optional[str] = None
    created_by: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class RechnungCreate(BaseModel):
    datum: date
    rechnung_nr: str
    betrag: float
    partner_id: str

# Helper functions
def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Ungültige Anmeldedaten",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except jwt.PyJWTError:
        raise credentials_exception
    
    user = await db.users.find_one({"id": user_id})
    if user is None:
        raise credentials_exception
    return User(**user)

async def get_admin_user(current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin-Berechtigung erforderlich")
    return current_user

def prepare_for_mongo(data):
    if isinstance(data, dict):
        for key, value in data.items():
            if isinstance(value, datetime):
                data[key] = value.isoformat()
            elif isinstance(value, date):
                data[key] = value.isoformat()
            elif isinstance(value, dict):
                data[key] = prepare_for_mongo(value)
    return data

def parse_from_mongo(item):
    if isinstance(item, dict):
        for key, value in item.items():
            if isinstance(value, str) and key.endswith(('_at', 'datum')):
                try:
                    if key == 'datum':
                        # Parse date only
                        from datetime import date
                        item[key] = datetime.fromisoformat(value).date()
                    else:
                        # Parse datetime
                        item[key] = datetime.fromisoformat(value.replace('Z', '+00:00'))
                except:
                    pass
            elif isinstance(value, dict):
                item[key] = parse_from_mongo(value)
    return item

# Auth Routes
@api_router.post("/auth/register", response_model=Token)
async def register(user_data: UserCreate):
    # Check if user already exists
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="E-Mail bereits registriert")
    
    # Hash password
    hashed_password = get_password_hash(user_data.password)
    
    # Create user
    user = User(**user_data.dict(exclude={'password'}))
    
    user_dict = user.dict()
    user_dict["hashed_password"] = hashed_password
    user_dict = prepare_for_mongo(user_dict)
    
    await db.users.insert_one(user_dict)
    
    # Create access token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.id}, expires_delta=access_token_expires
    )
    
    return Token(access_token=access_token, token_type="bearer", user=user)

@api_router.post("/auth/login", response_model=Token)
async def login(user_data: UserLogin):
    user = await db.users.find_one({"email": user_data.email})
    if not user or not verify_password(user_data.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Falsche E-Mail oder Passwort",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    user = parse_from_mongo(user)
    user_obj = User(**user)
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user_obj.id}, expires_delta=access_token_expires
    )
    
    return Token(access_token=access_token, token_type="bearer", user=user_obj)

@api_router.get("/auth/me", response_model=User)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user

@api_router.post("/auth/change-password")
async def change_password(password_data: PasswordChange, current_user: User = Depends(get_current_user)):
    # Get user from database
    user = await db.users.find_one({"id": current_user.id})
    if not user:
        raise HTTPException(status_code=404, detail="Benutzer nicht gefunden")
    
    # Verify current password
    if not verify_password(password_data.current_password, user["hashed_password"]):
        raise HTTPException(status_code=400, detail="Aktuelles Passwort ist falsch")
    
    # Hash new password
    new_hashed_password = get_password_hash(password_data.new_password)
    
    # Update password in database
    await db.users.update_one(
        {"id": current_user.id}, 
        {"$set": {"hashed_password": new_hashed_password}}
    )
    
    return {"message": "Passwort erfolgreich geändert"}

# Job Routes
@api_router.post("/jobs", response_model=Job)
async def create_job(job_data: JobCreate, current_user: User = Depends(get_admin_user)):
    job = Job(**job_data.dict(), created_by=current_user.id)
    job_dict = prepare_for_mongo(job.dict())
    await db.jobs.insert_one(job_dict)
    return job

@api_router.get("/jobs", response_model=List[Job])
async def get_jobs(current_user: User = Depends(get_current_user)):
    if current_user.role == "admin":
        jobs = await db.jobs.find().to_list(1000)
    else:
        # Partners see open jobs and their own jobs (interested/approved)
        jobs = await db.jobs.find({
            "$or": [
                {"status": "offen"},
                {"interested_partner_id": current_user.id},
                {"approved_partner_id": current_user.id}
            ]
        }).to_list(1000)
    
    return [Job(**parse_from_mongo(job)) for job in jobs]

@api_router.get("/jobs/{job_id}", response_model=Job)
async def get_job(job_id: str, current_user: User = Depends(get_current_user)):
    job = await db.jobs.find_one({"id": job_id})
    if not job:
        raise HTTPException(status_code=404, detail="Auftrag nicht gefunden")
    
    job = parse_from_mongo(job)
    job_obj = Job(**job)
    
    # Check permissions for partners
    if current_user.role == "partner":
        if job_obj.status == "offen" or job_obj.interested_partner_id == current_user.id or job_obj.approved_partner_id == current_user.id:
            return job_obj
        else:
            raise HTTPException(status_code=403, detail="Zugriff verweigert")
    
    return job_obj

@api_router.put("/jobs/{job_id}", response_model=Job)
async def update_job(job_id: str, job_data: JobUpdate, current_user: User = Depends(get_admin_user)):
    job = await db.jobs.find_one({"id": job_id})
    if not job:
        raise HTTPException(status_code=404, detail="Auftrag nicht gefunden")
    
    update_data = {k: v for k, v in job_data.dict().items() if v is not None}
    update_data["updated_at"] = datetime.now(timezone.utc)
    update_data = prepare_for_mongo(update_data)
    
    await db.jobs.update_one({"id": job_id}, {"$set": update_data})
    
    updated_job = await db.jobs.find_one({"id": job_id})
    return Job(**parse_from_mongo(updated_job))

@api_router.post("/jobs/{job_id}/interest")
async def express_interest(job_id: str, current_user: User = Depends(get_current_user)):
    if current_user.role != "partner":
        raise HTTPException(status_code=403, detail="Nur Partner können Interesse zeigen")
    
    job = await db.jobs.find_one({"id": job_id})
    if not job:
        raise HTTPException(status_code=404, detail="Auftrag nicht gefunden")
    
    if job["status"] != "offen":
        raise HTTPException(status_code=400, detail="Auftrag ist nicht mehr verfügbar")
    
    # Update job to show interest
    await db.jobs.update_one(
        {"id": job_id}, 
        {"$set": {
            "interested_partner_id": current_user.id, 
            "status": "unter_pruefung", 
            "updated_at": datetime.now(timezone.utc).isoformat()
        }}
    )
    
    return {"message": "Interesse erfolgreich geäußert"}

@api_router.post("/jobs/{job_id}/approve")
async def approve_job(job_id: str, current_user: User = Depends(get_admin_user)):
    job = await db.jobs.find_one({"id": job_id})
    if not job:
        raise HTTPException(status_code=404, detail="Auftrag nicht gefunden")
    
    if job["status"] != "unter_pruefung":
        raise HTTPException(status_code=400, detail="Auftrag ist nicht zur Genehmigung")
    
    # Approve job
    await db.jobs.update_one(
        {"id": job_id}, 
        {"$set": {
            "approved_partner_id": job["interested_partner_id"],
            "status": "genehmigt", 
            "updated_at": datetime.now(timezone.utc).isoformat()
        }}
    )
    
    return {"message": "Auftrag erfolgreich genehmigt"}

@api_router.post("/jobs/{job_id}/reject")
async def reject_job(job_id: str, current_user: User = Depends(get_admin_user)):
    job = await db.jobs.find_one({"id": job_id})
    if not job:
        raise HTTPException(status_code=404, detail="Auftrag nicht gefunden")
    
    if job["status"] != "unter_pruefung":
        raise HTTPException(status_code=400, detail="Auftrag ist nicht zur Ablehnung")
    
    # Reject job and make it open again
    await db.jobs.update_one(
        {"id": job_id}, 
        {"$set": {
            "interested_partner_id": None,
            "status": "offen", 
            "updated_at": datetime.now(timezone.utc).isoformat()
        }}
    )
    
    return {"message": "Auftrag abgelehnt und wieder geöffnet"}

@api_router.delete("/jobs/{job_id}")
async def delete_job(job_id: str, current_user: User = Depends(get_admin_user)):
    result = await db.jobs.delete_one({"id": job_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Auftrag nicht gefunden")
    return {"message": "Auftrag erfolgreich gelöscht"}

# Partner Routes
@api_router.get("/partners", response_model=List[User])
async def get_partners(current_user: User = Depends(get_admin_user)):
    partners = await db.users.find({"role": "partner"}).to_list(1000)
    return [User(**parse_from_mongo(partner)) for partner in partners]

@api_router.get("/admin-users", response_model=List[User])
async def get_admin_users(current_user: User = Depends(get_current_user)):
    # Partners need to see admin users to send messages
    if current_user.role == "partner":
        admin_users = await db.users.find({"role": "admin"}).to_list(1000)
        return [User(**parse_from_mongo(admin)) for admin in admin_users]
    else:
        raise HTTPException(status_code=403, detail="Nur Partner können Admin-Benutzer abrufen")

@api_router.post("/partners", response_model=User)
async def create_partner(partner_data: PartnerCreateByAdmin, current_user: User = Depends(get_admin_user)):
    # Check if partner already exists
    existing_partner = await db.users.find_one({"email": partner_data.email})
    if existing_partner:
        raise HTTPException(status_code=400, detail="E-Mail bereits registriert")
    
    # Hash password
    hashed_password = get_password_hash(partner_data.password)
    
    # Create partner
    partner = User(
        email=partner_data.email,
        role="partner",
        **partner_data.dict(exclude={'email', 'password'})
    )
    
    partner_dict = partner.dict()
    partner_dict["hashed_password"] = hashed_password
    partner_dict = prepare_for_mongo(partner_dict)
    
    await db.users.insert_one(partner_dict)
    return partner

@api_router.put("/partners/{partner_id}", response_model=User)
async def update_partner(partner_id: str, partner_data: PartnerCreateByAdmin, current_user: User = Depends(get_admin_user)):
    partner = await db.users.find_one({"id": partner_id, "role": "partner"})
    if not partner:
        raise HTTPException(status_code=404, detail="Partner nicht gefunden")
    
    update_data = partner_data.dict(exclude={'password'})
    if partner_data.password:
        update_data["hashed_password"] = get_password_hash(partner_data.password)
    
    update_data = prepare_for_mongo(update_data)
    await db.users.update_one({"id": partner_id}, {"$set": update_data})
    
    updated_partner = await db.users.find_one({"id": partner_id})
    return User(**parse_from_mongo(updated_partner))

@api_router.delete("/partners/{partner_id}")
async def delete_partner(partner_id: str, current_user: User = Depends(get_admin_user)):
    result = await db.users.delete_one({"id": partner_id, "role": "partner"})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Partner nicht gefunden")
    return {"message": "Partner erfolgreich gelöscht"}

# Message Routes
@api_router.post("/messages", response_model=Message)
async def send_message(message_data: MessageCreate, current_user: User = Depends(get_current_user)):
    # Check if recipient exists
    recipient = await db.users.find_one({"id": message_data.recipient_id})
    if not recipient:
        raise HTTPException(status_code=404, detail="Empfänger nicht gefunden")
    
    message = Message(**message_data.dict(), sender_id=current_user.id)
    message_dict = prepare_for_mongo(message.dict())
    await db.messages.insert_one(message_dict)
    return message

@api_router.get("/messages", response_model=List[Message])
async def get_messages(current_user: User = Depends(get_current_user)):
    messages = await db.messages.find({
        "$or": [
            {"sender_id": current_user.id},
            {"recipient_id": current_user.id}
        ]
    }).to_list(1000)
    
    return [Message(**parse_from_mongo(message)) for message in messages]

@api_router.put("/messages/{message_id}/read")
async def mark_message_read(message_id: str, current_user: User = Depends(get_current_user)):
    message = await db.messages.find_one({"id": message_id, "recipient_id": current_user.id})
    if not message:
        raise HTTPException(status_code=404, detail="Nachricht nicht gefunden")
    
    await db.messages.update_one({"id": message_id}, {"$set": {"gelesen": True}})
    return {"message": "Nachricht als gelesen markiert"}

# Analytics Routes
@api_router.get("/analytics/dashboard")
async def get_dashboard_analytics(current_user: User = Depends(get_admin_user)):
    total_jobs = await db.jobs.count_documents({})
    open_jobs = await db.jobs.count_documents({"status": "offen"})
    under_review_jobs = await db.jobs.count_documents({"status": "unter_pruefung"})
    approved_jobs = await db.jobs.count_documents({"status": "genehmigt"})
    total_partners = await db.users.count_documents({"role": "partner"})
    
    return {
        "total_jobs": total_jobs,
        "open_jobs": open_jobs,
        "under_review_jobs": under_review_jobs,
        "approved_jobs": approved_jobs,
        "total_partners": total_partners,
        "approval_rate": round((approved_jobs / total_jobs * 100) if total_jobs > 0 else 0, 2)
    }

# Rechnung (Invoice) Routes
@api_router.post("/rechnungen", response_model=Rechnung)
async def create_rechnung(rechnung_data: RechnungCreate, current_user: User = Depends(get_admin_user)):
    # Check if partner exists
    partner = await db.users.find_one({"id": rechnung_data.partner_id, "role": "partner"})
    if not partner:
        raise HTTPException(status_code=404, detail="Partner nicht gefunden")
    
    rechnung = Rechnung(**rechnung_data.dict(), created_by=current_user.id)
    rechnung_dict = prepare_for_mongo(rechnung.dict())
    await db.rechnungen.insert_one(rechnung_dict)
    return rechnung

@api_router.get("/rechnungen", response_model=List[Rechnung])
async def get_rechnungen(current_user: User = Depends(get_current_user)):
    if current_user.role == "admin":
        rechnungen = await db.rechnungen.find().to_list(1000)
    else:
        # Partners only see their own invoices
        rechnungen = await db.rechnungen.find({"partner_id": current_user.id}).to_list(1000)
    
    return [Rechnung(**parse_from_mongo(rechnung)) for rechnung in rechnungen]

@api_router.post("/rechnungen/{rechnung_id}/upload-pdf")
async def upload_pdf(
    rechnung_id: str, 
    file: UploadFile = File(...), 
    current_user: User = Depends(get_admin_user)
):
    # Check if rechnung exists
    rechnung = await db.rechnungen.find_one({"id": rechnung_id})
    if not rechnung:
        raise HTTPException(status_code=404, detail="Rechnung nicht gefunden")
    
    # Validate file type
    if not file.content_type == "application/pdf":
        raise HTTPException(status_code=400, detail="Nur PDF-Dateien sind erlaubt")
    
    # Generate unique filename
    file_extension = ".pdf"
    unique_filename = f"{rechnung_id}_{uuid.uuid4().hex[:8]}{file_extension}"
    file_path = UPLOADS_DIR / unique_filename
    
    # Save file
    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # Update rechnung with file info
        await db.rechnungen.update_one(
            {"id": rechnung_id}, 
            {"$set": {
                "pdf_filename": file.filename,
                "pdf_path": str(file_path)
            }}
        )
        
        return {"message": "PDF erfolgreich hochgeladen", "filename": unique_filename}
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Fehler beim Hochladen: {str(e)}")

@api_router.get("/rechnungen/{rechnung_id}/download")
async def download_pdf(rechnung_id: str, current_user: User = Depends(get_current_user)):
    rechnung = await db.rechnungen.find_one({"id": rechnung_id})
    if not rechnung:
        raise HTTPException(status_code=404, detail="Rechnung nicht gefunden")
    
    # Check permissions
    if current_user.role == "partner" and rechnung["partner_id"] != current_user.id:
        raise HTTPException(status_code=403, detail="Zugriff verweigert")
    
    if not rechnung.get("pdf_path") or not Path(rechnung["pdf_path"]).exists():
        raise HTTPException(status_code=404, detail="PDF-Datei nicht gefunden")
    
    return FileResponse(
        path=rechnung["pdf_path"],
        filename=rechnung.get("pdf_filename", f"rechnung_{rechnung_id}.pdf"),
        media_type="application/pdf"
    )

@api_router.delete("/rechnungen/{rechnung_id}")
async def delete_rechnung(rechnung_id: str, current_user: User = Depends(get_admin_user)):
    rechnung = await db.rechnungen.find_one({"id": rechnung_id})
    if not rechnung:
        raise HTTPException(status_code=404, detail="Rechnung nicht gefunden")
    
    # Delete PDF file if exists
    if rechnung.get("pdf_path") and Path(rechnung["pdf_path"]).exists():
        Path(rechnung["pdf_path"]).unlink()
    
    # Delete rechnung from database
    result = await db.rechnungen.delete_one({"id": rechnung_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Rechnung nicht gefunden")
    
    return {"message": "Rechnung erfolgreich gelöscht"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()