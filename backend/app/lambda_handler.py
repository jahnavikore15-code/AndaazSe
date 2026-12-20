"""AWS Lambda entry point via Mangum for API Gateway deployment."""
from mangum import Mangum
from app.main import app

handler = Mangum(app)
