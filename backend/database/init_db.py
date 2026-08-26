"""
Database initialization script.
Creates all tables and seeds sample knowledge base documents.
Run once at startup via: python -m database.init_db
"""

import asyncio
from pathlib import Path

from loguru import logger
from sqlalchemy.ext.asyncio import AsyncSession

from database.base import Base
from database.session import engine, AsyncSessionLocal

# Import all models so Base.metadata is populated
from models.session_model import SessionModel  # noqa: F401
from models.message_model import MessageModel  # noqa: F401
from models.report_model import ReportModel  # noqa: F401
from models.knowledge_file_model import KnowledgeFileModel  # noqa: F401
from models.user_model import UserModel  # noqa: F401


async def create_tables() -> None:
    """Create all tables in the database."""
    logger.info("Creating database tables if they do not exist...")
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    logger.success("Database tables created successfully.")


async def seed_sample_knowledge(db: AsyncSession) -> None:
    """
    Seed sample knowledge base text files if the DB is empty.
    These act as the initial RAG corpus until real documents are uploaded.
    """
    from models.knowledge_file_model import KnowledgeFileModel
    from sqlalchemy import select

    result = await db.execute(select(KnowledgeFileModel).limit(1))
    if result.scalar_one_or_none() is not None:
        logger.info("Knowledge base already seeded. Skipping.")
        return

    upload_dir = Path("./knowledge_base/documents")
    upload_dir.mkdir(parents=True, exist_ok=True)

    sample_docs = {
        "faq.txt": FAQ_CONTENT,
        "refund_policy.txt": REFUND_POLICY_CONTENT,
        "troubleshooting_guide.txt": TROUBLESHOOTING_CONTENT,
        "shipping_policy.txt": SHIPPING_POLICY_CONTENT,
    }

    for filename, content in sample_docs.items():
        file_path = upload_dir / filename
        file_path.write_text(content, encoding="utf-8")

        record = KnowledgeFileModel(
            filename=filename,
            original_filename=filename,
            file_type="txt",
            file_size=len(content.encode()),
            status="indexed",
            chunk_count=0,
        )
        db.add(record)

    await db.commit()
    logger.success(f"Seeded {len(sample_docs)} sample knowledge base documents.")


async def init_db() -> None:
    """Full database initialization: create tables + seed data."""
    await create_tables()
    async with AsyncSessionLocal() as db:
        await seed_sample_knowledge(db)


# ─── Sample Knowledge Base Content ────────────────────────────────────────────

FAQ_CONTENT = """
FREQUENTLY ASKED QUESTIONS — TechCorp Support

Q: How do I reset my password?
A: Go to the login page and click "Forgot Password". Enter your registered email address. You will receive a password reset link within 5 minutes. Check your spam folder if you do not see it.

Q: How do I upgrade my subscription plan?
A: Log into your account, go to Settings > Billing > Change Plan. Select your new plan and confirm payment. The upgrade takes effect immediately and you are billed pro-rata.

Q: Can I use the product on multiple devices?
A: Yes. Your subscription allows up to 5 simultaneous devices. You can manage your active devices under Settings > Devices.

Q: How do I cancel my subscription?
A: Go to Settings > Billing > Cancel Subscription. Cancellations take effect at the end of the current billing period. Your data is retained for 30 days post-cancellation.

Q: What payment methods do you accept?
A: We accept Visa, MasterCard, American Express, PayPal, and bank transfers for annual plans.

Q: How do I export my data?
A: Go to Settings > Data > Export. You can export in CSV, JSON, or PDF format. Large exports may take up to 10 minutes.

Q: Is there a free trial?
A: Yes, we offer a 14-day free trial with full access to all features. No credit card is required.

Q: How do I contact support?
A: You can reach us via live chat (available 24/7), email at support@techcorp.com, or phone at 1-800-TECHCORP (Mon-Fri, 9am-6pm EST).
""".strip()

REFUND_POLICY_CONTENT = """
REFUND POLICY — TechCorp

OVERVIEW
TechCorp offers a 30-day money-back guarantee on all subscription plans.

ELIGIBILITY
- Refund requests must be submitted within 30 days of the initial purchase date.
- Refunds are not available after 30 days except in exceptional circumstances at management discretion.
- Add-on purchases and one-time services are non-refundable.

PROCESS
1. Contact support at support@techcorp.com with your order number.
2. State the reason for your refund request.
3. Our team will review and respond within 2 business days.
4. Approved refunds are processed within 5-7 business days to the original payment method.

PARTIAL REFUNDS
- If you have used the service for more than 14 days, a partial refund may be offered at 50% of the remaining subscription value.
- Annual plan holders who cancel after 30 days may receive a pro-rated refund for unused months.

EXCEPTIONS
- Refunds are not issued for accounts suspended due to Terms of Service violations.
- Promotional and discounted plans may have different refund terms specified at purchase.

ESCALATION
If you are unsatisfied with the refund decision, you may escalate to billing@techcorp.com with your case number.
""".strip()

TROUBLESHOOTING_CONTENT = """
TROUBLESHOOTING GUIDE — TechCorp

ISSUE: Cannot log in to my account
SOLUTION:
1. Ensure you are using the correct email address associated with your account.
2. Try resetting your password via the "Forgot Password" link.
3. Clear your browser cache and cookies, then try again.
4. Disable browser extensions that may block login.
5. Try a different browser or incognito mode.
6. If the issue persists, contact support with your email and a screenshot of the error.

ISSUE: App is loading slowly or freezing
SOLUTION:
1. Check your internet connection speed at speedtest.net.
2. Clear browser cache: Settings > Privacy > Clear Browsing Data.
3. Close other tabs and applications to free memory.
4. Disable browser extensions one by one to identify conflicts.
5. Try the mobile app if using web, or vice versa.

ISSUE: I am not receiving email notifications
SOLUTION:
1. Check your spam/junk folder and mark our emails as "Not Spam".
2. Verify your email address is correct under Settings > Profile.
3. Check notification settings under Settings > Notifications.
4. Add noreply@techcorp.com to your email whitelist.

ISSUE: Payment was charged but account not upgraded
SOLUTION:
1. Wait 10 minutes and refresh your account page.
2. Check Settings > Billing for your current plan status.
3. Log out and log back in to force a session refresh.
4. Contact support with your payment receipt and we will resolve within 1 hour.

ISSUE: Data is missing from my account
SOLUTION:
1. Check if you are logged into the correct account.
2. Verify the date range filter in your dashboard.
3. If data disappeared after a plan change, contact support immediately.
4. We maintain 30-day backups and can restore lost data in most cases.

ISSUE: API integration not working
SOLUTION:
1. Verify your API key is valid and has not expired under Settings > API.
2. Check that you are using the correct base URL: api.techcorp.com/v2
3. Ensure your request includes the Authorization header: Bearer YOUR_API_KEY
4. Check our API status page at status.techcorp.com for outages.
5. Review our API documentation at docs.techcorp.com for correct request format.
""".strip()

SHIPPING_POLICY_CONTENT = """
SHIPPING & DELIVERY POLICY — TechCorp

DIGITAL PRODUCTS
All TechCorp products are digital and delivered instantly upon purchase confirmation. No physical shipping applies.

INVOICE & RECEIPT DELIVERY
- Digital invoices are sent to your registered email within 5 minutes of purchase.
- Duplicate invoices can be downloaded from Settings > Billing > Invoice History.

ACCOUNT ACTIVATION
- New accounts are activated instantly after email verification.
- Enterprise accounts may require up to 24 hours for full provisioning.

INTERNATIONAL CUSTOMERS
- Our platform is available in 150+ countries.
- Pricing is displayed in USD. Currency conversion is handled by your payment provider.
- VAT/GST may apply depending on your country. The applicable tax will be shown at checkout.

SERVICE LEVEL AGREEMENT (SLA)
- Starter Plan: 99.5% uptime guarantee
- Professional Plan: 99.9% uptime guarantee
- Enterprise Plan: 99.99% uptime guarantee with dedicated support

DOWNTIME COMPENSATION
If we fail to meet SLA targets, eligible customers receive service credits:
- Each hour of downtime beyond SLA = 1 day of service credit
- Credits are applied automatically to the next billing cycle
- Maximum credit per month is limited to 30 days of service

CONTACT
For billing and delivery questions: billing@techcorp.com
For technical issues: support@techcorp.com
""".strip()


if __name__ == "__main__":
    asyncio.run(init_db())
