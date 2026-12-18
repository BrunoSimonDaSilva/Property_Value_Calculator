from datetime import date

from pydantic import BaseModel, Field

MAX_BUILD_YEAR = date.today().year + 1


class CalculatorRequest(BaseModel):
    LotArea: int = Field(ge=1, le=1_000_000)
    OverallQual: int = Field(ge=1, le=10)
    OverallCond: int = Field(ge=1, le=9)
    YearBuilt: int = Field(ge=1800, le=MAX_BUILD_YEAR)
    GrLivArea: int = Field(ge=1, le=100_000)
