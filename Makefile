.PHONY: build test

build:
	docker build --tag customer-api:local .

test:
	@set -eu; \
	created_env=0; \
	if [ ! -f .env.test ]; then cp .env.example .env.test; created_env=1; fi; \
	cleanup() { \
		docker compose --env-file .env.example -f docker-compose.test.yml down --volumes --remove-orphans >/dev/null 2>&1 || true; \
		if [ "$$created_env" -eq 1 ]; then rm -f .env.test; fi; \
	}; \
	trap cleanup EXIT INT TERM; \
	docker compose --env-file .env.example -f docker-compose.test.yml up --build --abort-on-container-exit --exit-code-from customer-api-test
