use rust_decimal::{Decimal, prelude::ToPrimitive};
use serde_json::{Value as V, json};

pub type Result<T> = std::result::Result<T, &'static str>;

pub fn text(v: &V) -> Result<&str> {
    v.as_str()
        .map(str::trim)
        .filter(|s| !s.is_empty() && s.len() <= 256)
        .ok_or("Expected a non-empty text value.")
}

pub fn project(row: &V, fields: &str) -> V {
    V::Object(
        fields
            .split_whitespace()
            .filter_map(|k| row.get(k).map(|v| (k.to_owned(), v.clone())))
            .collect(),
    )
}

pub fn summary(tab: &V, public: bool) -> V {
    let mut result = project(
        tab,
        "id name customer_name currency balance status created_at updated_at",
    );
    if !public {
        for key in [
            "wallet",
            "reference",
            "limit_type",
            "limit_amount",
            "is_archived",
            "closed_at",
            "archived_at",
        ] {
            result[key] = tab[key].clone();
        }
    }
    result
}

pub fn create(id: &str, wallet: &str, input: &V, now: u64) -> Result<V> {
    let mut t = json!({"id":id,"wallet":wallet,"entries":[],"settlements":[],"balance":0,"is_archived":false,"status":"open","created_at":now,"updated_at":now});
    edit(&mut t, input)?;
    Ok(t)
}

pub fn edit(t: &mut V, v: &V) -> Result<()> {
    if t["is_archived"] == true {
        return Err("Archived tabs are read-only.");
    }
    let currency = v["currency"]
        .as_str()
        .unwrap_or("sats")
        .to_ascii_lowercase();
    if currency != "sats"
        && (currency.len() != 3 || !currency.bytes().all(|c| c.is_ascii_alphabetic()))
    {
        return Err("Invalid currency.");
    }
    if t["currency"] != currency && has_history(t) {
        return Err("Currency cannot change after recording activity.");
    }
    let name = text(&v["name"])?;
    let limit_type = v["limit_type"].as_str().unwrap_or("none");
    let limit = match limit_type {
        "none" => V::Null,
        "hard" => {
            let n = minor(&currency, &v["limit_amount"])?;
            if n < 0 {
                return Err("Negative hard limit.");
            }
            major(&currency, n)
        }
        _ => return Err("Invalid limit type."),
    };
    t["name"] = json!(name);
    t["currency"] = json!(currency);
    t["limit_type"] = json!(limit_type);
    t["limit_amount"] = limit;
    for key in ["customer_name", "reference"] {
        t[key] = optional(&v[key])?;
    }
    Ok(())
}

pub fn has_history(t: &V) -> bool {
    ["entries", "settlements"]
        .iter()
        .any(|k| t[*k].as_array().is_some_and(|a| !a.is_empty()))
}

pub fn status(t: &mut V, status: &str, now: u64) -> Result<()> {
    if t["is_archived"] == true || t["status"] == "closed" {
        return Err("Closed or archived tabs cannot change status.");
    }
    if !matches!(status, "open" | "suspended" | "closed") {
        return Err("Invalid status.");
    }
    if status == "closed" {
        if amount(t, &t["balance"])? != 0 {
            return Err("The balance must be zero.");
        }
        t["closed_at"] = json!(now);
    }
    t["status"] = json!(status);
    Ok(())
}

pub fn entry(t: &mut V, v: &V, id: &str, now: u64) -> Result<V> {
    let key = optional(&v["idempotency_key"])?;
    let kind = text(&v["entry_type"])?;
    let n = if kind == "note" && v["amount"].is_null() {
        0
    } else {
        amount(t, &v["amount"])?
    };
    let delta = match kind {
        "charge" if n > 0 => n,
        "credit" if n > 0 => -n,
        "adjustment" => n,
        "note" if n == 0 => 0,
        _ => return Err("Invalid entry or amount."),
    };
    if let Some(old) = prior(t, "entries", &key)? {
        if old["entry_type"] != kind || amount(t, &old["amount"])? != n {
            return Err("Idempotency key already used.");
        }
        return Ok(old.clone());
    }
    if t["is_archived"] == true
        || t["status"] == "closed" && kind != "note"
        || t["status"] == "suspended" && kind == "charge"
    {
        return Err("Entry not allowed in current state.");
    }
    let next = amount(t, &t["balance"])?
        .checked_add(delta)
        .ok_or("Balance overflow.")?;
    if next < reserved(t)? {
        return Err("Entry would spend a pending settlement or make the balance negative.");
    }
    if next > MAX
        || kind == "charge" && t["limit_type"] == "hard" && next > amount(t, &t["limit_amount"])?
    {
        return Err("Charge exceeds tab limit.");
    }
    let mut item = json!({"id":id,"tab_id":t["id"],"entry_type":kind,"amount":major(text(&t["currency"])?,n),"created_at":now,"idempotency_key":key});
    for field in [
        "description",
        "unit_label",
        "source",
        "source_id",
        "source_action",
        "operator_user_id",
    ] {
        item[field] = optional(&v[field])?;
    }
    item["metadata"] = metadata(&v["metadata"])?;
    if !v["quantity"].is_null() && !v["quantity"].is_number() {
        return Err("Invalid quantity.");
    }
    item["quantity"] = v["quantity"].clone();
    t["balance"] = major(text(&t["currency"])?, next);
    append(t, "entries", item.clone())?;
    Ok(item)
}

pub fn settlement(t: &V, v: &V, id: &str, public: bool, now: u64) -> Result<V> {
    let method = if public {
        "lightning"
    } else {
        v["method"].as_str().unwrap_or("lightning")
    };
    if !matches!(
        method,
        "cash" | "bank_transfer" | "card" | "writeoff" | "other" | "lightning"
    ) {
        return Err("Invalid payment method.");
    }
    let key = optional(&v["idempotency_key"])?;
    let balance = amount(t, &t["balance"])?;
    let n = if v["amount"].is_null() {
        balance
    } else {
        amount(t, &v["amount"])?
    };
    if let Some(old) = prior(t, "settlements", &key)? {
        if old["public"] != public
            || old["method"] != method
            || (!v["amount"].is_null() && amount(t, &old["amount"])? != n)
        {
            return Err("Idempotency key already used.");
        }
        return Ok(old.clone());
    }
    if method == "lightning" {
        let pending = t["settlements"]
            .as_array()
            .ok_or("Invalid ledger.")?
            .iter()
            .filter(|s| s["status"] == "pending")
            .collect::<Vec<_>>();
        if public
            && let Some(s) = pending
                .iter()
                .find(|s| s["amount"] == major(t["currency"].as_str().unwrap_or_default(), n))
        {
            return Ok((*s).clone());
        }
        // Keep enough host-call budget to reconcile each outstanding invoice.
        if pending.len() >= 8 {
            return Err("Wait for outstanding invoices to settle or expire.");
        }
    }
    if t["is_archived"] == true || t["status"] == "closed" || n <= 0 || n > balance - reserved(t)? {
        return Err("Amount exceeds the available outstanding balance.");
    }
    let mut s = json!({"id":id,"tab_id":t["id"],"amount":major(text(&t["currency"])?,n),"method":method,"status":"pending","idempotency_key":key,"public":public,"reference":optional(&v["reference"])?,"created_at":now,"updated_at":now});
    if public {
        s["description"] = json!("Public settlement");
    } else {
        s["metadata"] = metadata(&v["metadata"])?;
        for key in ["description", "operator_user_id"] {
            s[key] = optional(&v[key])?;
        }
    }
    Ok(s)
}

pub fn record(t: &mut V, s: V) -> Result<()> {
    let rows = t["settlements"].as_array().ok_or("Invalid ledger.")?;
    if rows.iter().any(|existing| {
        existing["id"] == s["id"]
            || (s["method"] == "lightning" && existing["payment_hash"] == s["payment_hash"])
    }) {
        return Err("Duplicate settlement or payment hash.");
    }
    append(t, "settlements", s)
}

// Several balance changes can share a timestamp. Check the full saved ledger.
pub fn verify_snapshot(tab: &V, expected: Option<&str>, row: Option<&V>) -> Result<()> {
    match (expected, row) {
        (None, None) => Ok(()),
        (Some(ledger), Some(stored))
            if stored["id"] == tab["id"]
                && stored["wallet"] == tab["wallet"]
                && stored["ledger"] == ledger =>
        {
            Ok(())
        }
        _ => Err("Tab changed. Reload before trying again."),
    }
}

pub fn finish(t: &mut V, id: &str, now: u64) -> Result<()> {
    let mut s = find(t, id)?.clone();
    if s["status"] == "completed" {
        return Ok(());
    }
    if s["status"] != "pending" {
        return Err("Settlement is no longer pending.");
    }
    let balance = amount(t, &t["balance"])? - amount(t, &s["amount"])?;
    if balance < 0 {
        return Err("Settlement exceeds balance.");
    }
    let mut item = project(&s, "tab_id amount description metadata operator_user_id");
    item["entry_type"] = json!("settlement");
    item["source"] = json!("opentabs");
    item["id"] = json!(format!("entry_{id}"));
    item["source_id"] = json!(id);
    item["source_action"] = json!("settlement_completed");
    item["created_at"] = json!(now);
    t["balance"] = major(text(&t["currency"])?, balance);
    append(t, "entries", item)?;
    s["completed_at"] = json!(now);
    s["updated_at"] = json!(now);
    s["status"] = json!("completed");
    *find(t, id)? = s;
    if balance == 0 {
        status(t, "closed", now)?;
    }
    Ok(())
}

pub fn find<'a>(t: &'a mut V, id: &str) -> Result<&'a mut V> {
    t["settlements"]
        .as_array_mut()
        .and_then(|a| a.iter_mut().find(|r| r["id"] == id))
        .ok_or("Settlement not found.")
}

pub fn verify_event(t: &V, v: &V) -> Result<()> {
    let hash = text(&v["paymentHash"])?;
    if v["extra"]["source_id"] != t["id"]
        || v["extension"] != "opentabs"
        || v["walletId"] != t["wallet"]
        || v["status"] != "success"
        || v["pending"] != false
        || !t["settlements"]
            .as_array()
            .ok_or("Invalid ledger.")?
            .iter()
            .any(|s| {
                s["id"] == v["extra"]["extra_opentabs"]["settlement_id"]
                    && matches_invoice(s, hash, v["amount"].as_u64().unwrap_or_default())
            })
    {
        return Err("Invalid payment event.");
    }
    Ok(())
}

pub fn matches_invoice(s: &V, hash: &str, msat: u64) -> bool {
    s["method"] == "lightning" && s["payment_hash"] == hash && msat != 0 && s["amount_msat"] == msat
}

const MAX: i64 = 2_100_000_000_000_000;

fn prior<'a>(t: &'a V, name: &str, key: &V) -> Result<Option<&'a V>> {
    if key.is_null() || key == "" {
        return Ok(None);
    }
    Ok(t[name]
        .as_array()
        .ok_or("Invalid ledger.")?
        .iter()
        .find(|s| s["idempotency_key"] == *key))
}

fn append(t: &mut V, name: &str, item: V) -> Result<()> {
    t[name].as_array_mut().ok_or("Invalid ledger.")?.push(item);
    Ok(())
}

// A TPoS cart is a single JSON-encoded string. Keep the larger allowance
// separate from labels and references, including those accepted in public.
fn metadata(v: &V) -> Result<V> {
    if v.is_null()
        || v.as_str()
            .is_some_and(|s| s.len() <= 128 * 1024 && v.to_string().len() <= 256 * 1024)
    {
        Ok(v.clone())
    } else {
        Err("Expected optional metadata text up to 128 KiB (256 KiB after JSON encoding).")
    }
}

fn optional(v: &V) -> Result<V> {
    if v.is_null() || v.as_str().is_some_and(|s| s.len() <= 4096) {
        Ok(v.clone())
    } else {
        Err("Expected optional text up to 4096 bytes.")
    }
}

fn reserved(t: &V) -> Result<i64> {
    t["settlements"]
        .as_array()
        .ok_or("Invalid ledger.")?
        .iter()
        .filter(|s| s["status"] == "pending")
        .try_fold(0i64, |acc, s| {
            acc.checked_add(amount(t, &s["amount"])?)
                .ok_or("Settlement overflow.")
        })
}

fn amount(t: &V, v: &V) -> Result<i64> {
    minor(text(&t["currency"])?, v)
}

fn minor(currency: &str, v: &V) -> Result<i64> {
    let raw = v.to_string();
    let value = v
        .as_str()
        .unwrap_or(&raw)
        .parse::<Decimal>()
        .map_err(|_| "Invalid amount.")?;
    if currency == "sats" && !value.fract().is_zero() {
        return Err("Sats must be whole numbers.");
    }
    let scale = if currency == "sats" {
        Decimal::ONE
    } else {
        Decimal::ONE_HUNDRED
    };
    value
        .round_dp(2)
        .checked_mul(scale)
        .and_then(|n| n.to_i64())
        .filter(|n| (-MAX..=MAX).contains(n))
        .ok_or("Amount out of range.")
}

fn major(currency: &str, n: i64) -> V {
    if currency == "sats" {
        json!(n)
    } else {
        json!(n as f64 / 100.0)
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    fn tab() -> V {
        let mut t = create(
            "t",
            "w",
            &json!({"name":"Coffee","limit_type":"hard","limit_amount":150}),
            1,
        )
        .unwrap();
        entry(
            &mut t,
            &json!({"entry_type":"charge","amount":100}),
            "sale",
            1,
        )
        .unwrap();
        t
    }
    #[test]
    fn large_private_metadata_is_bounded_and_retry_safe() {
        let mut t = tab();
        let data = json!({"entry_type":"charge","amount":1,"idempotency_key":"order", "metadata":"x".repeat(128*1024)});
        let sale = entry(&mut t, &data, "sale-2", 2).unwrap();
        assert_eq!(sale["metadata"], data["metadata"]);
        assert_eq!(entry(&mut t, &data, "retry", 3).unwrap(), sale);
        assert_eq!(t["balance"], 101);
        assert!(optional(&data["metadata"]).is_err());
        let manual = json!({"method":"cash","amount":1,"metadata":data["metadata"]});
        assert_eq!(
            settlement(&t, &manual, "cash", false, 4).unwrap()["metadata"],
            data["metadata"]
        );
        assert!(
            settlement(&t, &manual, "public", true, 4)
                .unwrap()
                .get("metadata")
                .is_none()
        );
        for invalid in [
            json!("x".repeat(128 * 1024 + 1)),
            json!("\0".repeat(48 * 1024)),
            json!(123),
        ] {
            let item = json!({"entry_type":"charge","amount":1,"metadata":invalid});
            assert!(entry(&mut t, &item, "invalid", 5).is_err());
            assert!(settlement(&t, &item, "invalid", false, 5).is_err());
        }
        assert_eq!(t["balance"], 101);
    }
    #[test]
    fn invalid_amounts() {
        for n in [json!(-1), json!(0), json!(0.01), json!(51), json!("wat")] {
            assert!(
                entry(
                    &mut tab(),
                    &json!({"entry_type":"charge","amount":n}),
                    "x",
                    1
                )
                .is_err()
            );
        }
        assert!(
            entry(
                &mut tab(),
                &json!({"entry_type":"credit","amount":101}),
                "x",
                1
            )
            .is_err()
        );
        assert!(entry(&mut tab(), &json!({"entry_type":"note","amount":2}), "x", 1).is_err());
        assert!(
            entry(
                &mut tab(),
                &json!({"entry_type":"settlement","amount":50}),
                "x",
                1
            )
            .is_err()
        );
    }
    #[test]
    fn decimal_fiat() {
        let mut t = create("t", "w", &json!({"name":"Bar","currency":"usd"}), 1).unwrap();
        for n in 1..=10 {
            entry(
                &mut t,
                &json!({"entry_type":"charge","amount":0.1}),
                &n.to_string(),
                1,
            )
            .unwrap();
        }
        assert_eq!(t["balance"], 1.0);
        assert!(edit(&mut t, &json!({"name":"Bar","currency":"sats"})).is_err());
    }
    #[test]
    fn state_transitions() {
        let mut t = tab();
        assert!(status(&mut t, "closed", 2).is_err());
        status(&mut t, "suspended", 2).unwrap();
        assert!(entry(&mut t, &json!({"entry_type":"charge","amount":1}), "x", 1).is_err());
        entry(
            &mut t,
            &json!({"entry_type":"adjustment","amount":-100}),
            "x",
            1,
        )
        .unwrap();
        status(&mut t, "closed", 2).unwrap();
        assert!(status(&mut t, "open", 3).is_err());
    }
    #[test]
    fn duplicate_key() {
        let mut t = tab();
        let data = json!({"entry_type":"credit","amount":60,"idempotency_key":"key"});
        let first = entry(&mut t, &data, "id1", 2).unwrap();
        assert_eq!(entry(&mut t, &data, "id2", 3).unwrap(), first);
        assert_eq!(t["balance"], 40);
        let mut different = data;
        different["amount"] = json!(30);
        assert!(entry(&mut t, &different, "id3", 3).is_err());
    }
    #[test]
    fn public_projection() {
        let t = tab();
        let s = settlement(
            &t,
            &json!({"method":"cash","metadata":"private"}),
            "s",
            true,
            1,
        )
        .unwrap();
        assert_eq!(s["method"], "lightning");
        assert!(s["metadata"].is_null());
        for k in ["wallet", "reference", "entries", "settlements"] {
            assert!(summary(&t, true).get(k).is_none());
        }
    }
    #[test]
    fn ledger_snapshot_rejects_lost_updates_and_deleted_tabs() {
        let mut t = tab();
        let old = t.to_string();
        let mut row = json!({"id":t["id"], "wallet":t["wallet"], "ledger":old});
        verify_snapshot(&t, None, None).unwrap();
        verify_snapshot(&t, Some(&old), Some(&row)).unwrap();
        assert!(verify_snapshot(&t, None, Some(&row)).is_err());
        assert!(verify_snapshot(&t, Some(&old), None).is_err());
        entry(
            &mut t,
            &json!({"entry_type":"credit","amount":30}),
            "change",
            1,
        )
        .unwrap();
        row["ledger"] = json!(t.to_string());
        assert!(verify_snapshot(&t, Some(&old), Some(&row)).is_err());
        row["ledger"] = json!(old);
        row["wallet"] = json!("other");
        assert!(verify_snapshot(&t, Some(&old), Some(&row)).is_err());
    }
    #[test]
    fn one_invoice_cannot_pay_two_settlements() {
        let mut t = tab();
        let mut first = settlement(&t, &json!({"amount":10}), "first", false, 1).unwrap();
        first["payment_hash"] = json!("same");
        record(&mut t, first.clone()).unwrap();
        assert!(record(&mut t, first.clone()).is_err());
        finish(&mut t, "first", 2).unwrap();
        first["id"] = json!("second");
        assert!(record(&mut t, first).is_err());
        assert_eq!(t["balance"], 90);
        assert_eq!(t["settlements"].as_array().unwrap().len(), 1);
    }
    #[test]
    fn only_a_bound_settlement_event_may_trigger_reconciliation() {
        let mut t = tab();
        let mut due = settlement(&t, &json!({"amount":10}), "s", true, 1).unwrap();
        due["payment_hash"] = json!("h");
        due["amount_msat"] = json!(10000);
        record(&mut t, due).unwrap();
        let event = json!({"extension":"opentabs","paymentHash":"h","status":"success","walletId":t["wallet"],"amount":10000,"pending":false,"extra":{"source_id":t["id"],"extra_opentabs":{"settlement_id":"s"}}});
        verify_event(&t, &event).unwrap();
        for field in [
            "/paymentHash",
            "/walletId",
            "/amount",
            "/extension",
            "/pending",
            "/status",
            "/extra/source_id",
            "/extra/extra_opentabs/settlement_id",
        ] {
            let mut unrelated = event.clone();
            *unrelated.pointer_mut(field).unwrap() = json!("unrelated");
            assert!(verify_event(&t, &unrelated).is_err());
        }
    }
    #[test]
    fn recovery_and_replays() {
        let mut t = tab();
        let mut s = settlement(&t, &json!({}), "s", true, 1).unwrap();
        s["amount_msat"] = json!(100000);
        s["payment_hash"] = json!("hash");
        assert!(!matches_invoice(&s, "other", 100000));
        assert!(!matches_invoice(&s, "hash", 1));
        assert!(matches_invoice(&s, "hash", 100000));
        record(&mut t, s).unwrap();
        assert!(
            entry(
                &mut t,
                &json!({"entry_type":"credit","amount":1}),
                "credit",
                1
            )
            .is_err()
        );
        assert!(settlement(&t, &json!({"method":"cash"}), "s2", false, 1).is_err());
        let mut recovered: V = serde_json::from_str(&t.to_string()).unwrap();
        finish(&mut recovered, "s", 3).unwrap();
        finish(&mut recovered, "s", 4).unwrap();
        assert_eq!(recovered["status"], "closed");
        assert_eq!(recovered["balance"], 0);
        assert_eq!(recovered["entries"].as_array().unwrap().len(), 2);
    }
}
