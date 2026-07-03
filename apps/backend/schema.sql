-- Run this as postgres superuser on safecampus_db
ALTER SCHEMA public OWNER TO safecampus_user;
GRANT ALL PRIVILEGES ON SCHEMA public TO safecampus_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO safecampus_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO safecampus_user;