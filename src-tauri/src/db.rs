use rusqlite::{Connection, Result};
use serde::{Deserialize, Serialize};
use std::sync::Mutex;

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct SecurityEvent {
    pub id: String,
    pub timestamp: String,
    pub severity: String,
    pub event: String,
    pub details: String,
    #[serde(rename = "sessionId")]
    pub session_id: String,
}

pub struct DbState {
    pub conn: Mutex<Connection>,
}

/// Initialize connection and create schema
pub fn init_db() -> Result<Connection, rusqlite::Error> {
    // Open a database file local.db in the working directory
    let conn = Connection::open("local.db")?;

    conn.execute(
        "CREATE TABLE IF NOT EXISTS security_events (
            id TEXT PRIMARY KEY,
            timestamp TEXT NOT NULL,
            severity TEXT NOT NULL,
            event TEXT NOT NULL,
            details TEXT NOT NULL,
            session_id TEXT NOT NULL
        )",
        [],
    )?;

    // Add some initial bootstrap logs if table is clean
    let count: i64 = conn.query_row(
        "SELECT COUNT(*) FROM security_events",
        [],
        |row| row.get(0),
    )?;

    if count == 0 {
        let default_events = vec![
            (
                "evt-init-001",
                "info",
                "SQLite Core Initialized",
                "Local database established successfully in project workspace.",
                "system"
            ),
            (
                "evt-init-002",
                "info",
                "Zero Trust Routing Active",
                "Routing network tunnels prepared. Dynamic IP obfuscator online.",
                "system"
            )
        ];

        for (id, severity, event, details, session_id) in default_events {
            let timestamp = chrono_now_iso();
            conn.execute(
                "INSERT INTO security_events (id, timestamp, severity, event, details, session_id)
                 VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
                [id, &timestamp, severity, event, details, session_id],
            )?;
        }
    }

    Ok(conn)
}

fn chrono_now_iso() -> String {
    // ISO timestamp helper
    let now = std::time::SystemTime::now();
    let datetime: chrono::DateTime<chrono::Utc> = now.into();
    datetime.to_rfc3339()
}

// Simple datetime mock wrapper in case chrono is not active
#[allow(dead_code)]
fn get_simple_timestamp() -> String {
    "2026-06-21T16:54:00Z".to_string()
}
