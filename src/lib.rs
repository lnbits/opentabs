#[cfg(target_arch = "wasm32")]
mod component;
#[cfg(any(test, target_arch = "wasm32"))]
mod dates;
pub mod domain;

// The default core limit covers the entire serialized result, including the
// HTTP envelope. Never return a truncated object or quietly omit ledger rows.
#[cfg(any(test, target_arch = "wasm32"))]
fn response(status: u16, body: serde_json::Value) -> String {
    let output = serde_json::json!({"status":status,"body":body}).to_string();
    if output.len() <= 1024 * 1024 {
        return output;
    }
    serde_json::json!({"status":413, "body":{"detail":"Result too large. Request fewer rows or set include_metadata=false."}}).to_string()
}

#[test]
fn response_limit_includes_escaping_and_envelope() {
    use serde_json::{Value, json};
    let small: Value = serde_json::from_str(&response(201, json!({"name":"Coffee"}))).unwrap();
    assert_eq!(small["status"], 201);
    assert_eq!(small["body"]["name"], "Coffee");
    let large: Value =
        serde_json::from_str(&response(200, json!("\n".repeat(512 * 1024)))).unwrap();
    assert_eq!(large["status"], 413);
    assert!(large["body"]["detail"].is_string());
}
