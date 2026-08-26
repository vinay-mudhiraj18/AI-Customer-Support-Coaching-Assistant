import asyncio
from sqlalchemy.ext.asyncio import AsyncSession
from database.session import AsyncSessionLocal
from models.user_model import UserModel
from schemas.user_schema import UserCreate
from api.routers.auth import register

async def main():
    try:
        user = UserCreate(full_name='Test', email='test5@test.com', password='pass')
        async with AsyncSessionLocal() as session:
            res = await register(user, session)
            print("Success:", res)
    except Exception as e:
        import traceback
        traceback.print_exc()

if __name__ == '__main__':
    asyncio.run(main())
