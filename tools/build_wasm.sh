#!/bin/sh
# engine -> ui/engine.wasm. needs clang and lld
cd "$(dirname "$0")" && clang --target=wasm32 -std=c++17 -O3 -ffast-math -fno-finite-math-only -msimd128 -mbulk-memory -fno-exceptions -fno-rtti -fno-threadsafe-statics -nostdlib -ffreestanding -fno-builtin-memset -fno-builtin-memcpy -Wno-incompatible-library-redeclaration -Wl,--no-entry -Wl,--initial-memory=67108864 -Wl,-z,stack-size=1048576 -o ../ui/engine.wasm wasm.cpp
