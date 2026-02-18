import os
from datetime import datetime
from typing import List, Optional, Any, Dict
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from google.cloud import firestore
from pydantic import BaseModel, ConfigDict, Field

app = FastAPI()

# Configure CORS 
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

PROJECT_ID = 'ikigai-dev-376122'
COLLECTION_NAME = 'expert_requests_dev'

# Dependency to get Firestore DB
def get_db():
    try:
        db = firestore.Client(project=PROJECT_ID, database='ikigai-dev')
        return db
    except Exception as e:
        print(f"Error initializing Firestore: {e}")
        return None

# --- Pydantic Models for Output ---

class WeeklyCapacity(BaseModel):
    # Depending on frontend needs, this might be more complex
    pass

class Assignment(BaseModel):
    userId: str
    role: str
    weeklyCapacity: List[Any] = Field(default_factory=list)

class Docs(BaseModel):
    scopingDocUrl: Optional[str] = None
    repoUrl: Optional[str] = None
    handoverDocUrl: Optional[str] = None

class Project(BaseModel):
    id: str
    vectorId: str = ""
    account: str = "Unknown Account"
    opportunity: str = "Unknown Opportunity"
    opportunityStage: str = ""
    opportunityAmount: float = 0.0
    workload: str = ""
    status: str = "Assigned"
    health: str = "On Track"
    techComplexity: str = "Medium"
    workloadStage: str = ""
    workloadValue: float = 0.0
    productType: str = ""
    description: str = ""
    startDate: str
    endDate: Optional[str] = None
    assignments: List[Assignment] = Field(default_factory=list)
    docs: Docs = Field(default_factory=Docs) 
    priority: int = 1
    riskCategory: Optional[str] = None
    healthLog: List[Any] = Field(default_factory=list)

class TeamMember(BaseModel):
    id: str
    name: str
    email: str
    alias: str
    managerChain: List[str] = Field(default_factory=list)
    isManager: bool = False
    directReports: List[str] = Field(default_factory=list)
    role: str = 'CE'
    capacity: int = 100
    currentLoad: int = 0
    avatar: str
    isActive: bool = True

class ProjectsResponse(BaseModel):
    projects: List[Project] = Field(default_factory=list)
    team: List[TeamMember] = Field(default_factory=list)
    error: Optional[str] = None
    
    # Allow arbitrary types just in case Docs is treated weirdly by some Fastapi versions
    model_config = ConfigDict(arbitrary_types_allowed=True)

# --- Mapping Functions ---

def parse_date(date_raw: Any, default: Optional[str] = None) -> Optional[str]:
    """Robust date parsing"""
    if not date_raw:
         return default
    if isinstance(date_raw, datetime):
         return date_raw.isoformat()
    if isinstance(date_raw, str):
         try:
            from dateutil import parser
            clean_str = date_raw.replace('at', '').replace('UTC', '').strip()
            return parser.parse(clean_str).isoformat()
         except ValueError: # Catch standard parsing error, not Exception
             return default
    return default

def map_document_to_project(doc: firestore.DocumentSnapshot) -> Project:
    data = doc.to_dict() or {}

    id_str = data.get('er_name', doc.id)
    vector_id = data.get('vector_id', '')
    account = data.get('account_name', 'Unknown Account')
    opportunity = data.get('opportunity_name', 'Unknown Opportunity')
    
    amount = data.get('opportunity_amount')
    try:
         opportunity_amount = float(amount) if amount is not None else 0.0
    except ValueError:
         opportunity_amount = 0.0

    wl_amount = data.get('workload_gross_revenue')
    try:
         workload_value = float(wl_amount) if wl_amount is not None else 0.0
    except ValueError:
         workload_value = 0.0

    # Status mapping
    status_str = str(data.get('status', 'Assigned')).lower()
    if 'complete' in status_str or 'closed' in status_str:
        status = 'Completed'
    elif 'accept' in status_str or 'progress' in status_str or 'wip' in status_str:
        status = 'Accepted'
    else:
        status = 'Assigned'

    # Dates
    created_date = parse_date(data.get('created_at'), default=datetime.utcnow().isoformat())
    start_date = parse_date(data.get('fsa_start_date'), default=created_date)
    end_date = parse_date(data.get('forecasted_fsa_end_date'))

    # Assignments
    assigned_email = data.get('assigned_ce_email', '')
    assignments = []
    if assigned_email:
         assignments.append(Assignment(userId=assigned_email, role='Owner'))

    # Docs
    docs = Docs()
    assets = data.get('fsa_assets', [])
    if isinstance(assets, list):
        for asset in assets:
            if isinstance(asset, dict):
                a_type = str(asset.get('type', '')).lower()
                a_url = asset.get('url')
                if 'scope' in a_type or 'scoping' in a_type:
                    docs.scopingDocUrl = a_url
                elif 'code' in a_type or 'repo' in a_type:
                    docs.repoUrl = a_url
                elif 'handover' in a_type or 'solution' in a_type:
                    docs.handoverDocUrl = a_url

    return Project(
        id=id_str,
        vectorId=vector_id,
        account=account,
        opportunity=opportunity,
        opportunityStage=data.get('opportunity_stage_name', ''),
        opportunityAmount=opportunity_amount,
        workload=data.get('workload_name', ''),
        status=status,
        techComplexity=data.get('genai_classification', 'Medium'),
        workloadStage=data.get('workload_progress', ''),
        workloadValue=workload_value,
        productType=data.get('product', ''),
        description=data.get('genai_summary', ''),
        startDate=start_date or datetime.utcnow().isoformat(), # ensure it exists
        endDate=end_date,
        assignments=assignments,
        docs=docs
    )

def extract_team_members(docs_data: List[firestore.DocumentSnapshot]) -> List[TeamMember]:
    members_map: Dict[str, TeamMember] = {}
    
    for doc in docs_data:
        data = doc.to_dict() or {}
        email = data.get('assigned_ce_email', '')
        name = data.get('assigned_ce_name', '')
        alias = data.get('assigned_ce_alias', '')
        manager_chain_str = data.get('assigned_ce_manager_chain', '')
        is_active_str = str(data.get('ce_is_active', 'TRUE')).upper()
        
        # Build manager chain list
        manager_chain = [m.strip() for m in manager_chain_str.split(',') if m.strip()]
        
        if email and name and email not in members_map:
            parts = name.split(' ')
            avatar = f"{parts[0][0]}{parts[1][0]}" if len(parts) > 1 else name[:2].upper()
            
            members_map[email] = TeamMember(
                id=email,
                name=name,
                email=email,
                alias=alias,
                managerChain=manager_chain,
                avatar=avatar,
                isActive=(is_active_str == 'TRUE')
            )

    # Secondary loop to populate directReports and isManager based on manager lists
    for member in members_map.values():
        if member.managerChain:
            # The direct manager is historically the first one in the chain list in this data
            direct_manager_alias = member.managerChain[0]
            
            # Find the manager in our map by alias
            for manager in members_map.values():
                if manager.alias == direct_manager_alias:
                    manager.directReports.append(member.alias)
                    manager.isManager = True
                    break
            
    return [m for m in members_map.values() if m.isActive]

def get_mock_team_hierarchy() -> List[TeamMember]:
    # Hardcoded mock hierarchy for Lingyi's team
    return [
        TeamMember(
            id="tanlingyi@google.com",
            name="Lingyi Tan",
            email="tanlingyi@google.com",
            alias="tanlingyi",
            managerChain=[],
            isManager=True,
            directReports=["amontene", "lkummel", "michaelchj", "ruinard"],
            avatar="LT",
            isActive=True
        ),
        TeamMember(
            id="amontene@google.com",
            name="A Montene",
            email="amontene@google.com",
            alias="amontene",
            managerChain=["tanlingyi"],
            isManager=False,
            directReports=[],
            avatar="AM",
            isActive=True
        ),
        TeamMember(
            id="lkummel@google.com",
            name="L Kummel",
            email="lkummel@google.com",
            alias="lkummel",
            managerChain=["tanlingyi"],
            isManager=False,
            directReports=[],
            avatar="LK",
            isActive=True
        ),
        TeamMember(
            id="michaelchj@google.com",
            name="Michael Chj",
            email="michaelchj@google.com",
            alias="michaelchj",
            managerChain=["tanlingyi"],
            isManager=False,
            directReports=[],
            avatar="MC",
            isActive=True
        ),
        TeamMember(
            id="ruinard@google.com",
            name="Ruinard",
            email="ruinard@google.com",
            alias="ruinard",
            managerChain=["tanlingyi"],
            isManager=False,
            directReports=[],
            avatar="RU",
            isActive=True
        ),
    ]

@app.get("/api/projects", response_model=ProjectsResponse)
def get_projects(user_alias: Optional[str] = None, db: firestore.Client = Depends(get_db)):
    if not db:
        return ProjectsResponse(error="Firestore client not initialized. Check credentials.")
    
    try:
        # Fetch real data from firestore
        docs = list(db.collection(COLLECTION_NAME).stream())
        
        projects = [map_document_to_project(doc) for doc in docs]
        
        # Use mocked team hierarchy instead of extracting from docs
        team_members = get_mock_team_hierarchy()
        
        # Apply backend data filtering
        if user_alias and user_alias != 'admin':
            # Create a set of aliases for everyone under this user's chain, plus the user themselves
            visible_aliases = {user_alias}
            for member in team_members:
                if user_alias in member.managerChain:
                    visible_aliases.add(member.alias)
                    
            # Filter projects so we only fetch data relevant to this user's entire sub-org
            filtered_projects = []
            for p in projects:
                p_assigned_aliases = set()
                for assignment in p.assignments:
                    # Find alias by email
                    member = next((m for m in team_members if m.email == assignment.userId), None)
                    p_assigned_aliases.add(member.alias if member else assignment.userId)
                
                if visible_aliases.intersection(p_assigned_aliases):
                    filtered_projects.append(p)
            
            projects = filtered_projects

        # Sort projects by start_date descending
        projects.sort(key=lambda x: x.startDate, reverse=True)

        return ProjectsResponse(
            projects=projects,
            team=team_members
        )
    except Exception as e:
         return ProjectsResponse(error=f"Error fetching data: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
