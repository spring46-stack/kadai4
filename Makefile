.PHONY: build test deploy

FIREBASE_PROJECT_OPTION = $(if $(strip $(FIREBASE_PROJECT_ID)),--project "$(FIREBASE_PROJECT_ID)",)

build:
	npm run build

test:
	npm test

deploy: build
	npx firebase deploy --only hosting $(FIREBASE_PROJECT_OPTION)
