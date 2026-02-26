from fastapi import APIRouter, HTTPException, Query, status
from database import get_db
from models import AttendanceCreate, AttendanceResponse
from pymongo.errors import DuplicateKeyError
from typing import Optional

router = APIRouter(prefix="/api/attendance", tags=["Attendance"])


@router.post("/", response_model=AttendanceResponse, status_code=status.HTTP_201_CREATED)
async def mark_attendance(attendance: AttendanceCreate):
    db = get_db()

    # Verify employee exists
    emp = await db.employees.find_one({"employee_id": attendance.employee_id})
    if not emp:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Employee with ID '{attendance.employee_id}' not found."
        )

    doc = {
        "employee_id": attendance.employee_id,
        "date": attendance.date.isoformat(),
        "status": attendance.status.value,
    }

    try:
        await db.attendance.insert_one(doc)
    except DuplicateKeyError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Attendance for employee '{attendance.employee_id}' on {attendance.date.isoformat()} already exists."
        )

    return AttendanceResponse(**doc)


@router.get("/{employee_id}", response_model=list[AttendanceResponse])
async def get_attendance(
    employee_id: str,
    date: Optional[str] = Query(None, description="Filter by date (YYYY-MM-DD)"),
):
    db = get_db()

    # Verify employee exists
    emp = await db.employees.find_one({"employee_id": employee_id})
    if not emp:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Employee with ID '{employee_id}' not found."
        )

    query = {"employee_id": employee_id}
    if date:
        query["date"] = date

    records = []
    cursor = db.attendance.find(query, {"_id": 0}).sort("date", -1)
    async for rec in cursor:
        records.append(AttendanceResponse(**rec))
    return records


@router.get("/{employee_id}/summary")
async def get_attendance_summary(employee_id: str):
    """Get total present days for an employee (Bonus feature)."""
    db = get_db()

    emp = await db.employees.find_one({"employee_id": employee_id})
    if not emp:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Employee with ID '{employee_id}' not found."
        )

    total_present = await db.attendance.count_documents(
        {"employee_id": employee_id, "status": "Present"}
    )
    total_absent = await db.attendance.count_documents(
        {"employee_id": employee_id, "status": "Absent"}
    )

    return {
        "employee_id": employee_id,
        "total_present": total_present,
        "total_absent": total_absent,
        "total_records": total_present + total_absent,
    }
