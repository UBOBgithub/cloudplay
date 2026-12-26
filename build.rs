use std::env;
use std::path::PathBuf;
use std::process::Command;

fn main() {
    println!("cargo:rerun-if-changed=assets/cloudplay.ico");
    println!("cargo:rerun-if-changed=assets/wv2_shim.c");
    println!("cargo:rerun-if-changed=assets/WebView2Loader.dll");
    println!("cargo:rerun-if-changed=tauri.conf.json");
    println!("cargo:rerun-if-changed=ui");

    // On Windows GNU, build a tiny static shim for WebView2Loader so cloudplay.exe is a SINGLE file
    // with zero external WebView2Loader.dll dependency in the PE import table.
    let target_os = env::var("CARGO_CFG_TARGET_OS").unwrap_or_default();
    let target_env = env::var("CARGO_CFG_TARGET_ENV").unwrap_or_default();
    if target_os == "windows" && target_env == "gnu" {
        let out_dir = PathBuf::from(env::var("OUT_DIR").unwrap());
        let obj = out_dir.join("wv2_shim.o");
        let lib = out_dir.join("libWebView2Loader.dll.a");

        let gcc_res = Command::new("gcc")
            .args(["-O2", "-c", "assets/wv2_shim.c", "-o", obj.to_str().unwrap()])
            .status();
        let ok1 = match gcc_res {
            Ok(s) if s.success() => true,
            Ok(s) => {
                println!("cargo:warning=gcc failed compiling assets/wv2_shim.c (status: {})", s);
                false
            }
            Err(e) => {
                println!("cargo:warning=Failed to invoke gcc for assets/wv2_shim.c: {}", e);
                false
            }
        };
        let ok2 = if ok1 {
            match Command::new("ar")
                .args(["rcs", lib.to_str().unwrap(), obj.to_str().unwrap()])
                .status()
            {
                Ok(s) if s.success() => true,
                Ok(s) => {
                    println!("cargo:warning=ar failed archiving libWebView2Loader.dll.a (status: {})", s);
                    false
                }
                Err(e) => {
                    println!("cargo:warning=Failed to invoke ar for libWebView2Loader.dll.a: {}", e);
                    false
                }
            }
        } else {
            false
        };

        if ok2 {
            // ld automatically picks our static libWebView2Loader.dll.a before the DLL import lib!
            println!("cargo:rustc-link-search=native={}", out_dir.display());
        }
    }

    tauri_build::build();
}
