-- Disposable CI-only PostgreSQL credentials. NEVER run in TAKATAK V1.
create role cowork_app_test login password 'local-ci-only' in role cowork_api;
