from fastapi import APIRouter, HTTPException, status
from database import get_db
from models import EmployeeCreate, EmployeeResponse
from pymongo.errors import DuplicateKeyError

router = APIRouter(prefix="/api/employees", tags=["Employees"])


@router.post("/", response_model=EmployeeResponse, status_code=status.HTTP_201_CREATED)
async def create_employee(employee: EmployeeCreate):
    db = get_db()
    doc = employee.model_dump()

    try:
        await db.employees.insert_one(doc)
    except DuplicateKeyError:
        # Check which field caused the duplicate
        existing_by_id = await db.employees.find_one({"employee_id": employee.employee_id})
        if existing_by_id:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"Employee with ID '{employee.employee_id}' already exists."
            )
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Employee with email '{employee.email}' already exists."
        )

    return EmployeeResponse(**doc)


@router.get("/", response_model=list[EmployeeResponse])
async def get_all_employees():
    db = get_db()
    employees = []
    cursor = db.employees.find({}, {"_id": 0})
    async for emp in cursor:
        employees.append(EmployeeResponse(**emp))
    return employees


@router.get("/{employee_id}", response_model=EmployeeResponse)
async def get_employee(employee_id: str):
    db = get_db()
    emp = await db.employees.find_one({"employee_id": employee_id}, {"_id": 0})
    if not emp:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Employee with ID '{employee_id}' not found."
        )
    return EmployeeResponse(**emp)


@router.delete("/{employee_id}", status_code=status.HTTP_200_OK)
async def delete_employee(employee_id: str):
    db = get_db()
    result = await db.employees.delete_one({"employee_id": employee_id})
    if result.deleted_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Employee with ID '{employee_id}' not found."
        )
    # Also delete related attendance records
    await db.attendance.delete_many({"employee_id": employee_id})
    return {"message": f"Employee '{employee_id}' and related attendance records deleted successfully."}
