cmake_minimum_required (VERSION 3.22)
project (perkiestra VERSION 3.0.0 LANGUAGES C CXX)

set (CMAKE_CXX_STANDARD 20)
set (CMAKE_CXX_STANDARD_REQUIRED ON)
# no Visual C++ redistributable needed on the machine that runs the plugin
set (CMAKE_MSVC_RUNTIME_LIBRARY "MultiThreaded$<$<CONFIG:Debug>:Debug>")
if (NOT CMAKE_BUILD_TYPE AND NOT CMAKE_CONFIGURATION_TYPES)
    set (CMAKE_BUILD_TYPE Release)
endif ()

# point PERKIESTRA_JUCE at a local copy of JUCE to skip the download
set (PERKIESTRA_JUCE "" CACHE PATH "a local JUCE")
if (PERKIESTRA_JUCE)
    add_subdirectory ("${PERKIESTRA_JUCE}" juce)
else ()
    include (FetchContent)
    FetchContent_Declare (juce GIT_REPOSITORY https://github.com/juce-framework/JUCE.git GIT_TAG 8.0.18-security GIT_SHALLOW TRUE)
    FetchContent_MakeAvailable (juce)
endif ()

# ---- the engine. it is written for clang (vector types), so on Windows clang-cl builds this one file and Visual C++ the rest ----
set (engine_files engine/Synth.cpp engine/Synth.h engine/Machine.h engine/Engine.h engine/Space.h engine/Moves.h engine/Drum.h engine/Skin.h engine/Head.h)
if (MSVC AND NOT CMAKE_CXX_COMPILER_ID MATCHES "Clang")
    find_program (CLANG_CL clang-cl HINTS "C:/Program Files/LLVM/bin" "$ENV{ProgramFiles}/LLVM/bin" "$ENV{VCINSTALLDIR}/Tools/Llvm/x64/bin" REQUIRED)
    set (engine_object "${CMAKE_CURRENT_BINARY_DIR}/Synth.obj")
    add_custom_command (OUTPUT "${engine_object}"
        COMMAND "${CLANG_CL}" --target=x86_64-pc-windows-msvc /nologo /c /std:c++17 /EHsc /O2 /MT /DNDEBUG /D_ALLOW_COMPILER_AND_STL_VERSION_MISMATCH /clang:-O3 /clang:-ffast-math /clang:-fno-finite-math-only -msse4.1 -Wno-everything
                "/Fo${engine_object}" "${CMAKE_CURRENT_SOURCE_DIR}/engine/Synth.cpp"
        DEPENDS ${engine_files} VERBATIM COMMENT "the engine, with clang-cl")
    set_source_files_properties ("${engine_object}" PROPERTIES EXTERNAL_OBJECT TRUE GENERATED TRUE)
    add_custom_target (perkiestra_engine_object DEPENDS "${engine_object}")
    add_library (perkiestra_engine INTERFACE)
    target_sources (perkiestra_engine INTERFACE "${engine_object}")
else ()
    add_library (perkiestra_engine STATIC engine/Synth.cpp)
    set_target_properties (perkiestra_engine PROPERTIES POSITION_INDEPENDENT_CODE ON)
    target_compile_options (perkiestra_engine PRIVATE -O3 -ffast-math -fno-finite-math-only -msse4.1)
endif ()

option (PERKIESTRA_STANDALONE "also a program of its own" ON)
set (formats VST3)
if (PERKIESTRA_STANDALONE)
    list (APPEND formats Standalone)
endif ()

juce_add_plugin (perkiestra
    PRODUCT_NAME "perkiestra"
    COMPANY_NAME "kiwkiwers"
    BUNDLE_ID "com.kiwkiwers.perkiestra"
    PLUGIN_MANUFACTURER_CODE Kiwk
    PLUGIN_CODE Pkst
    DESCRIPTION "drums from everywhere, played by people"
    FORMATS ${formats}
    IS_SYNTH TRUE
    NEEDS_MIDI_INPUT TRUE
    VST3_CATEGORIES Instrument Drum Synth
    EDITOR_WANTS_KEYBOARD_FOCUS TRUE
    NEEDS_WEB_BROWSER TRUE
    NEEDS_WEBVIEW2 TRUE
    COPY_PLUGIN_AFTER_BUILD FALSE)

juce_add_binary_data (perkiestra_data HEADER_NAME BinaryData.h NAMESPACE data SOURCES ui/index.html ui/default.json)

if (TARGET perkiestra_engine_object)
    add_dependencies (perkiestra perkiestra_engine_object)
endif ()
target_sources (perkiestra PRIVATE plugin/Processor.cpp plugin/Editor.cpp plugin/Knobs.cpp plugin/HostKeys.cpp)
target_compile_definitions (perkiestra PUBLIC
    JUCE_WEB_BROWSER=1 JUCE_USE_CURL=0 JUCE_VST3_CAN_REPLACE_VST2=0 JUCE_DISPLAY_SPLASH_SCREEN=0 JUCE_MODAL_LOOPS_PERMITTED=0
    JUCE_USE_WIN_WEBVIEW2_WITH_STATIC_LINKING=1 JUCE_VST3_EMULATE_MIDI_CC_WITH_PARAMETERS=1)
target_link_libraries (perkiestra
    PRIVATE perkiestra_engine perkiestra_data juce::juce_audio_utils juce::juce_gui_extra
    PUBLIC juce::juce_recommended_config_flags juce::juce_recommended_warning_flags)
if (MSVC)
    target_compile_options (perkiestra PRIVATE /bigobj)
endif ()

# ---- tests ----
option (PERKIESTRA_TESTS "a small host that loads the plugin the way Live does" OFF)
if (PERKIESTRA_TESTS)
    foreach (t host window)
        juce_add_console_app (perkiestra_${t}_test PRODUCT_NAME "perkiestra_${t}_test")
        target_sources (perkiestra_${t}_test PRIVATE tests/${t}.cpp)
        target_compile_definitions (perkiestra_${t}_test PRIVATE JUCE_PLUGINHOST_VST3=1 JUCE_MODAL_LOOPS_PERMITTED=1 JUCE_USE_CURL=0 JUCE_WEB_BROWSER=0)
        target_link_libraries (perkiestra_${t}_test PRIVATE juce::juce_audio_processors juce::juce_audio_utils juce::juce_recommended_config_flags)
    endforeach ()
endif ()
