"""Reports API routes — PDF report and CSV export."""

from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import Response

from app.services import report_service

router = APIRouter(prefix="/api", tags=["reports"])


@router.get("/report/pdf")
def pdf_report(
    normal_id: int = Query(...),
    intercepted_id: int = Query(...),
):
    try:
        data = report_service.pdf_report_bytes(normal_id, intercepted_id)
    except LookupError as e:
        raise HTTPException(status_code=404, detail=str(e))
    return Response(
        content=data,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=experiment_report.pdf"},
    )


@router.get("/experiments/{exp_id}/export.csv")
def export_csv(exp_id: int):
    try:
        data = report_service.csv_bytes(exp_id)
    except LookupError:
        raise HTTPException(status_code=404, detail="Experiment not found")
    return Response(
        content=data,
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=experiment_{exp_id}.csv"},
    )
