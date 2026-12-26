#include <windows.h>

#ifndef LOAD_LIBRARY_SEARCH_SYSTEM32
#define LOAD_LIBRARY_SEARCH_SYSTEM32 0x00000800
#endif

static HMODULE get_wv2_mod(void) {
    HMODULE h = GetModuleHandleW(L"WebView2Loader.dll");
    if (!h) {
        /* Restrict fallback search to System32 to avoid CWD DLL hijacking. */
        h = LoadLibraryExW(L"WebView2Loader.dll", NULL, LOAD_LIBRARY_SEARCH_SYSTEM32);
    }
    return h;
}

typedef HRESULT (WINAPI *PFN_CompareBrowserVersions)(LPCWSTR, LPCWSTR, int*);
typedef HRESULT (WINAPI *PFN_CreateEnv)(void*);
typedef HRESULT (WINAPI *PFN_CreateEnvOpts)(LPCWSTR, LPCWSTR, void*, void*);
typedef HRESULT (WINAPI *PFN_GetVer)(LPCWSTR, LPWSTR*);
typedef HRESULT (WINAPI *PFN_GetVerOpts)(LPCWSTR, void*, LPWSTR*);

HRESULT WINAPI CompareBrowserVersions(LPCWSTR v1, LPCWSTR v2, int* result) {
    HMODULE h = get_wv2_mod();
    if (!h) return E_FAIL;
    PFN_CompareBrowserVersions fn = (PFN_CompareBrowserVersions)GetProcAddress(h, "CompareBrowserVersions");
    return fn ? fn(v1, v2, result) : E_FAIL;
}

HRESULT WINAPI CreateCoreWebView2Environment(void* handler) {
    HMODULE h = get_wv2_mod();
    if (!h) return E_FAIL;
    PFN_CreateEnv fn = (PFN_CreateEnv)GetProcAddress(h, "CreateCoreWebView2Environment");
    return fn ? fn(handler) : E_FAIL;
}

HRESULT WINAPI CreateCoreWebView2EnvironmentWithOptions(LPCWSTR browser, LPCWSTR user_data, void* opts, void* handler) {
    HMODULE h = get_wv2_mod();
    if (!h) return E_FAIL;
    PFN_CreateEnvOpts fn = (PFN_CreateEnvOpts)GetProcAddress(h, "CreateCoreWebView2EnvironmentWithOptions");
    return fn ? fn(browser, user_data, opts, handler) : E_FAIL;
}

HRESULT WINAPI GetAvailableCoreWebView2BrowserVersionString(LPCWSTR browser, LPWSTR* version_info) {
    HMODULE h = get_wv2_mod();
    if (!h) return E_FAIL;
    PFN_GetVer fn = (PFN_GetVer)GetProcAddress(h, "GetAvailableCoreWebView2BrowserVersionString");
    return fn ? fn(browser, version_info) : E_FAIL;
}

HRESULT WINAPI GetAvailableCoreWebView2BrowserVersionStringWithOptions(LPCWSTR browser, void* opts, LPWSTR* version_info) {
    HMODULE h = get_wv2_mod();
    if (!h) return E_FAIL;
    PFN_GetVerOpts fn = (PFN_GetVerOpts)GetProcAddress(h, "GetAvailableCoreWebView2BrowserVersionStringWithOptions");
    return fn ? fn(browser, opts, version_info) : E_FAIL;
}
