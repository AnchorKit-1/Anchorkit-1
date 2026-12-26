# AnchorKit developer workflow shortcuts covering the Soroban contract crate
# (`anchorkit`) and the companion developer CLI (`anchorkit-cli`).

CARGO ?= cargo
CONTRACT_PKG := anchorkit
CLI_PKG := anchorkit-cli
WASM_TARGET := wasm32v1-none

.PHONY: help build build-contract build-cli test test-contract test-cli lint lint-contract lint-cli fmt fmt-check clean

help:
	@echo "Available targets:"
	@echo "  make build          Build the release WASM contract ($(WASM_TARGET)) and CLI binary"
	@echo "  make build-contract Build the deployable Soroban contract WASM artifact"
	@echo "  make build-cli      Build the anchorkit CLI binary"
	@echo "  make test           Run unit tests for the contract crate and CLI"
	@echo "  make test-contract  Run unit tests for the contract crate"
	@echo "  make test-cli       Run unit tests for the CLI crate"
	@echo "  make lint           Run clippy on the contract crate and CLI (fails on any warning)"
	@echo "  make lint-contract  Run clippy on the contract crate (fails on any warning)"
	@echo "  make lint-cli       Run clippy on the CLI crate (fails on any warning)"
	@echo "  make fmt            Format the contract crate and CLI with rustfmt"
	@echo "  make fmt-check      Verify rustfmt formatting without modifying files"
	@echo "  make clean          Remove Cargo build artifacts"

build: build-contract build-cli

build-contract:
	$(CARGO) build -p $(CONTRACT_PKG) --target $(WASM_TARGET) --release

build-cli:
	$(CARGO) build -p $(CLI_PKG) --release

test: test-contract test-cli

test-contract:
	$(CARGO) test -p $(CONTRACT_PKG)

test-cli:
	$(CARGO) test -p $(CLI_PKG)

lint: lint-contract lint-cli

lint-contract:
	$(CARGO) clippy -p $(CONTRACT_PKG) --all-targets -- -D warnings

lint-cli:
	$(CARGO) clippy -p $(CLI_PKG) --all-targets -- -D warnings

fmt:
	$(CARGO) fmt -p $(CONTRACT_PKG) -p $(CLI_PKG)

fmt-check:
	$(CARGO) fmt -p $(CONTRACT_PKG) -p $(CLI_PKG) -- --check

clean:
	$(CARGO) clean
