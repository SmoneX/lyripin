#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::fs;
use tauri::{LogicalSize, Manager, Size};
use tauri_plugin_dialog::DialogExt;

#[tauri::command]
async fn export_txt(
    app: tauri::AppHandle,
    file_name: String,
    content: String,
    title: Option<String>,
) -> Result<Option<String>, String> {
    let dialog_title = title
        .as_deref()
        .map(str::trim)
        .filter(|value| !value.is_empty())
        .unwrap_or("导出 TXT");
    let picked = app
        .dialog()
        .file()
        .set_title(dialog_title)
        .add_filter("TXT", &["txt"])
        .set_file_name(&file_name)
        .blocking_save_file();

    let Some(file_path) = picked else {
        return Ok(None);
    };

    let mut path = file_path
        .into_path()
        .map_err(|error| format!("cannot use the selected path: {error}"))?;
    if path.extension().is_none() {
        path.set_extension("txt");
    }
    fs::write(&path, content.as_bytes()).map_err(|error| format!("failed to write file: {error}"))?;
    Ok(Some(path.to_string_lossy().into_owned()))
}

#[tauri::command]
fn set_window_title(app: tauri::AppHandle, title: String) -> Result<(), String> {
    let window = app
        .get_webview_window("main")
        .ok_or_else(|| "main window not found".to_string())?;
    window
        .set_title(&title)
        .map_err(|error| format!("failed to set window title: {error}"))
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![export_txt, set_window_title])
        .setup(|app| {
            if let Some(window) = app.get_webview_window("main") {
                if let Ok(Some(monitor)) = window.primary_monitor() {
                    let logical = monitor.size().to_logical::<f64>(monitor.scale_factor());
                    let height = (logical.height * 0.88 - 20.0).clamp(640.0, 1180.0);
                    let width = 1020.0_f64.min(logical.width * 0.92);
                    let _ = window.set_size(Size::Logical(LogicalSize::new(width, height)));
                    let _ = window.center();
                }
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running Lyripin");
}
