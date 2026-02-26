from fastapi import APIRouter
from database import get_db
import datetime

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


@router.get("/")
async def get_dashboard():
    """Dashboard summary with counts (Bonus feature)."""
    db = get_db()

    total_employees = await db.employees.count_documents({})

    # Get unique departments
    departments = await db.employees.distinct("department")
    total_departments = len(departments)

    today = datetime.date.today().isoformat()
    present_today = await db.attendance.count_documents({"date": today, "status": "Present"})
    absent_today = await db.attendance.count_documents({"date": today, "status": "Absent"})

    return {
        "total_employees": total_employees,
        "total_departments": total_departments,
        "departments": departments,
        "present_today": present_today,
        "absent_today": absent_today,
    }
