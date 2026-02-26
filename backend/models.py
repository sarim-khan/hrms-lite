from pydantic import BaseModel, EmailStr, Field
from typing import Optional
import datetime
from enum import Enum


class AttendanceStatus(str, Enum):
    present = "Present"
    absent = "Absent"


class EmployeeCreate(BaseModel):
    employee_id: str = Field(..., min_length=1, max_length=50, description="Unique Employee ID")
    full_name: str = Field(..., min_length=1, max_length=100, description="Full Name")
    email: EmailStr = Field(..., description="Email Address")
    department: str = Field(..., min_length=1, max_length=100, description="Department")


class EmployeeResponse(BaseModel):
    employee_id: str
    full_name: str
    email: str
    department: str


class AttendanceCreate(BaseModel):
    employee_id: str = Field(..., min_length=1, description="Employee ID")
    date: datetime.date = Field(..., description="Attendance Date")
    status: AttendanceStatus = Field(..., description="Attendance Status")


class AttendanceResponse(BaseModel):
    employee_id: str
    date: str
    status: str


class DashboardResponse(BaseModel):
    total_employees: int
    total_departments: int
    present_today: int
    absent_today: int
