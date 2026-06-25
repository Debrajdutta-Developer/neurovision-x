#![cfg_attr(
  all(not(debug_assertions), target_os = "windows"),
  windows_subsystem = "windows"
)]

mod db;

use db::{DbState, SecurityEvent};
use rand::Rng;
use std::sync::Mutex;
use tauri::State;

#[tauri::command]
fn log_security_event(
    state: State<'_, DbState>,
    event: SecurityEvent,
) -> Result<SecurityEvent, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    
    let now = chrono::Utc::now().to_rfc3339();
    let new_event = SecurityEvent {
        id: format!("evt-{}", rand::thread_rng().gen::<u32>()),
        timestamp: now.clone(),
        severity: event.severity.clone(),
        event: event.event.clone(),
        details: event.details.clone(),
        session_id: event.session_id.clone(),
    };

    conn.execute(
        "INSERT INTO security_events (id, timestamp, severity, event, details, session_id)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
        [
            &new_event.id,
            &new_event.timestamp,
            &new_event.severity,
            &new_event.event,
            &new_event.details,
            &new_event.session_id,
        ],
    )
    .map_err(|e| format!("SQLite Insert Error: {}", e))?;

    Ok(new_event)
}

#[tauri::command]
fn get_security_events(state: State<'_, DbState>) -> Result<Vec<SecurityEvent>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;

    let mut stmt = conn
        .prepare("SELECT id, timestamp, severity, event, details, session_id FROM security_events ORDER BY timestamp DESC LIMIT 50")
        .map_err(|e| e.to_string())?;

    let event_iter = stmt
        .query_map([], |row| {
            Ok(SecurityEvent {
                id: row.get(0)?,
                timestamp: row.get(1)?,
                severity: row.get(2)?,
                event: row.get(3)?,
                details: row.get(4)?,
                session_id: row.get(5)?,
            })
        })
        .map_err(|e| e.to_string())?;

    let mut events = Vec::new();
    for event in event_iter {
        events.push(event.map_err(|e| e.to_string())?);
    }

    Ok(events)
}

#[tauri::command]
fn clear_security_events(state: State<'_, DbState>) -> Result<bool, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;

    conn.execute("DELETE FROM security_events", [])
        .map_err(|e| format!("SQLite Purge Error: {}", e))?;

    // Create system audit entry logging the purge action itself
    let now = chrono::Utc::now().to_rfc3339();
    conn.execute(
        "INSERT INTO security_events (id, timestamp, severity, event, details, session_id)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
        [
            &format!("evt-{}", rand::thread_rng().gen::<u32>()),
            &now,
            "warn",
            "SQLite Shredder Fired",
            "All transaction database history was securely purged by developer command.",
            "system",
        ],
    )
    .map_err(|e| e.to_string())?;

    Ok(true)
}

#[tauri::command]
fn generate_fingerprint_profile(platform: String) -> Result<serde_json::Value, String> {
    let mut rng = rand::thread_rng();
    
    let uas = vec![
        ("windows", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"),
        ("macos", "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15"),
        ("linux", "Mozilla/5.0 (X11; Linux x86_64; rv:127.0) Gecko/20100101 Firefox/127.0")
    ];

    let target_platform = platform.to_lowercase();
    
    let user_agent = uas
        .iter()
        .find(|(k, _)| k == &target_platform)
        .map(|(_, v)| *v)
        .unwrap_or("Mozilla/5.0 (X11; Linux x86_64; rv:127.0) Gecko/20100101 Firefox/127.0");

    let resolutions = vec!["1920x1080", "2560x1440", "1440x900", "1366x768"];
    let screen_resolution = resolutions[rng.gen_range(0..resolutions.length())];

    let raw_hash: String = (0..16)
        .map(|_| format!("{:x}", rng.gen_range(0..16)))
        .collect();
    let canvas_hash = format!("0x{}", raw_hash);

    Ok(serde_json::json!({
        "userAgent": user_agent,
        "canvasHash": canvas_hash,
        "screenResolution": screen_resolution,
        "platform": platform.to_uppercase(),
    }))
}

fn main() {
    let conn = db::init_db().expect("Failed to initialize local SQLite database local.db");
    
    tauri::Builder::default()
        .manage(DbState {
            conn: Mutex::new(conn),
        })
        .invoke_handler(tauri::generate_handler![
            log_security_event,
            get_security_events,
            clear_security_events,
            generate_fingerprint_profile
        ])
        .run(tauri::generate_context!())
        .expect("Error occurred while running tauri application context");
}

// Help trait extension to make slice lengths accessible
trait LengthExt {
    fn length(&self) -> usize;
}
impl<T> LengthExt for Vec<T> {
    fn length(&self) -> usize {
        self.len()
    }
}
