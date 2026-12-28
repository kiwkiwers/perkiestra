#if defined (_WIN32)
 #define WIN32_LEAN_AND_MEAN
 #define NOMINMAX
 #include <windows.h>
 #include <ole2.h>
 #include <shlobj.h>
 #include <shobjidl.h>
 #pragma comment (lib, "shell32.lib")
 #pragma comment (lib, "ole32.lib")
 #pragma comment (lib, "uuid.lib")
#endif

#include "Editor.h"

// JUCE runs file drags on a thread of its own. That thread never saw the mouse button go down, because the press happened
// in the web view, so Windows ends the drag at once. The window's own thread shares its input with the web view inside it,
// so the drag is run from here instead.
bool dragFileOut (const juce::File& file)
{
   #if defined (_WIN32)
    const bool ole = SUCCEEDED (OleInitialize (nullptr)); bool dropped = false; IShellItem* item = nullptr; IDataObject* data = nullptr;

    if (SUCCEEDED (SHCreateItemFromParsingName (file.getFullPathName().toWideCharPointer(), nullptr, IID_PPV_ARGS (&item))) && SUCCEEDED (item->BindToHandler (nullptr, BHID_DataObject, IID_PPV_ARGS (&data))))
    {
        ReleaseCapture(); DWORD effect = DROPEFFECT_NONE; dropped = SHDoDragDrop (nullptr, data, nullptr, DROPEFFECT_COPY, &effect) == DRAGDROP_S_DROP && effect != DROPEFFECT_NONE;
    }

    if (data != nullptr) data->Release(); if (item != nullptr) item->Release(); if (ole) OleUninitialize(); return dropped;
   #else
    return juce::DragAndDropContainer::performExternalDragDropOfFiles ({ file.getFullPathName() }, false);
   #endif
}

void passSpaceToHost (void* windowHandle)
{
   #if defined (_WIN32)
    const auto child = static_cast<HWND> (windowHandle); if (child == nullptr) return;
    HWND host = GetAncestor (child, GA_ROOTOWNER); if (host == nullptr || host == child) return;
    SetFocus (host); const auto scan = static_cast<LPARAM> (MapVirtualKeyW (VK_SPACE, MAPVK_VK_TO_VSC)) << 16;
    PostMessageW (host, WM_KEYDOWN, VK_SPACE, scan | 1); PostMessageW (host, WM_KEYUP, VK_SPACE, scan | 1 | (LPARAM) 0xC0000000);
   #else
    (void) windowHandle;
   #endif
}
