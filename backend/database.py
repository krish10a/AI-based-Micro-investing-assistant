"""Database configuration and session management."""

from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from config.settings import settings

# Create database engine
engine = create_engine(
    settings.database_url,
    connect_args={"check_same_thread": False} if "sqlite" in settings.database_url else {},
    echo=settings.debug
)

# Create session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class for models
Base = declarative_base()


def get_db():
    """Dependency for getting database sessions."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """Initialize database tables and seed default goal templates if empty."""
    from models.db_models import User, Goal, GoalProgress, GoalTemplate, PriorityEnum
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        if db.query(GoalTemplate).count() == 0:
            defaults = [
                GoalTemplate(
                    id="tpl-emergency-fund",
                    name="Emergency Fund",
                    category="Safety Net",
                    description="6 months of essential living expenses in liquid funds",
                    default_target_amount=150000,
                    default_timeline_months=12,
                    default_priority=PriorityEnum.CRITICAL,
                    suggested_monthly_contribution=12500,
                ),
                GoalTemplate(
                    id="tpl-wealth-sip",
                    name="Long-Term Wealth SIP",
                    category="Wealth Building",
                    description="Diversified equity index fund SIP for long-term compounding",
                    default_target_amount=500000,
                    default_timeline_months=36,
                    default_priority=PriorityEnum.HIGH,
                    suggested_monthly_contribution=11500,
                ),
                GoalTemplate(
                    id="tpl-retirement",
                    name="Retirement Corpus",
                    category="Retirement",
                    description="Steady retirement nest egg with automated monthly allocation",
                    default_target_amount=2500000,
                    default_timeline_months=120,
                    default_priority=PriorityEnum.MEDIUM,
                    suggested_monthly_contribution=11000,
                ),
            ]
            db.add_all(defaults)
            db.commit()
    finally:
        db.close()
