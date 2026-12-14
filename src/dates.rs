// LNbits forwards "created_at[ge]" as "createdAt[ge]". Parse each bound once,
// before pagination, and compare it to the ledger's whole Unix seconds.
use crate::domain::Result;
use rust_decimal::{Decimal, prelude::ToPrimitive};
use serde_json::Value;

const INVALID: &str = "Invalid timestamp filter.";
const SECOND: i64 = 1_000_000;

pub fn filter(rows: &mut Vec<Value>, query: &Value, has_updated: bool) -> Result<()> {
    for (key, value) in query.as_object().ok_or(INVALID)? {
        let (param, op) = key.split_once('[').unwrap_or((key, "eq]"));
        let field = match param {
            "createdAt" => "created_at",
            "updatedAt" if has_updated => "updated_at",
            _ => continue,
        };
        let op = op.strip_suffix(']').ok_or(INVALID)?;
        let text = value.as_str().ok_or(INVALID)?;
        let bounds = match op {
            "in" | "ex" | "any" | "every" if text.len() <= 4096 => {
                text.split(',').map(timestamp).collect::<Result<Vec<_>>>()?
            }
            "eq" | "ne" | "gt" | "ge" | "lt" | "le" | "like" => vec![timestamp(text)?],
            _ => return Err(INVALID),
        };
        rows.retain(|row| {
            let Some(time) = row[field].as_i64().and_then(|n| n.checked_mul(SECOND)) else {
                return false;
            };
            match op {
                "ne" | "ex" => !bounds.contains(&time),
                "gt" => time > bounds[0],
                "ge" => time >= bounds[0],
                "lt" => time < bounds[0],
                "le" => time <= bounds[0],
                "every" => bounds.iter().all(|&b| time == b),
                _ => bounds.contains(&time),
            }
        });
    }
    Ok(())
}

fn timestamp(text: &str) -> Result<i64> {
    if text.is_empty() || text.len() > 48 || !text.is_ascii() {
        return Err(INVALID);
    }
    // Pydantic's numeric datetimes use milliseconds above 20 billion seconds.
    if let Ok(value) = text.parse::<Decimal>() {
        let scale = if value.abs() > Decimal::from(20_000_000_000_i64) {
            1_000
        } else {
            SECOND
        };
        return value
            .checked_mul(scale.into())
            .and_then(|n| n.to_i64())
            .ok_or(INVALID);
    }
    let (date, clock) = text.split_once(['T', 't', ' ']).unwrap_or((text, "00:00"));
    let mut parts = date.split('-');
    let year = digits(parts.next(), 4)?;
    let month = digits(parts.next(), 2)?;
    let day = digits(parts.next(), 2)?;
    let leap = year % 4 == 0 && (year % 100 != 0 || year % 400 == 0);
    let lengths = [
        31,
        if leap { 29 } else { 28 },
        31,
        30,
        31,
        30,
        31,
        31,
        30,
        31,
        30,
        31,
    ];
    if year < 1
        || !(1..=12).contains(&month)
        || !(1..=lengths[month as usize - 1]).contains(&day)
        || parts.next().is_some()
    {
        return Err(INVALID);
    }
    let y = year - 1;
    let months: i64 = lengths[..month as usize - 1].iter().sum();
    // There are 719162 complete days from 0001-01-01 to the Unix epoch.
    let days = 365 * y + y / 4 - y / 100 + y / 400 + months + day - 1 - 719162;
    let (clock, offset) = if let Some(pos) = clock.find(['+', '-']) {
        let zone = &clock[pos + 1..];
        let zone = match zone.len() {
            4 => format!("{}:{}", &zone[..2], &zone[2..]),
            5 => zone.to_owned(),
            _ => return Err(INVALID),
        };
        let seconds = hours_minutes(&zone)?;
        (
            &clock[..pos],
            if clock.as_bytes()[pos] == b'+' {
                seconds
            } else {
                -seconds
            },
        )
    } else {
        (clock.strip_suffix(['Z', 'z']).unwrap_or(clock), 0)
    };
    let minutes = hours_minutes(clock.get(..5).ok_or(INVALID)?)?;
    let rest = &clock[5..];
    let (seconds, micros) = if rest.is_empty() {
        (0, 0)
    } else {
        let rest = rest.strip_prefix(':').ok_or(INVALID)?;
        let (ss, fraction) = rest.split_once(['.', ',']).unwrap_or((rest, "0"));
        let ss = digits(Some(ss), 2)?;
        if ss >= 60 || fraction.is_empty() || !fraction.bytes().all(|n| n.is_ascii_digit()) {
            return Err(INVALID);
        }
        let fraction = &fraction[..fraction.len().min(6)];
        let micros =
            fraction.parse::<i64>().map_err(|_| INVALID)? * 10_i64.pow(6 - fraction.len() as u32);
        (ss, micros)
    };
    Ok((days * 86400 + minutes + seconds - offset) * SECOND + micros)
}

fn hours_minutes(value: &str) -> Result<i64> {
    let (hh, mm) = value.split_once(':').ok_or(INVALID)?;
    let hours = digits(Some(hh), 2)?;
    let minutes = digits(Some(mm), 2)?;
    if hours >= 24 || minutes >= 60 {
        return Err(INVALID);
    }
    Ok(hours * 3600 + minutes * 60)
}

fn digits(value: Option<&str>, size: usize) -> Result<i64> {
    value
        .filter(|s| s.len() == size && s.bytes().all(|n| n.is_ascii_digit()))
        .and_then(|s| s.parse().ok())
        .ok_or(INVALID)
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn epoch_leap_dates_zones_and_precision() {
        assert_eq!(timestamp("1970-01-01"), Ok(0));
        assert_eq!(timestamp("1969-12-31T23:59:59.5Z"), Ok(-500000));
        assert_eq!(timestamp("2000-02-29T01:15+01:15"), Ok(951782400 * SECOND));
        assert_eq!(
            timestamp("2000-02-28T19:00:00-0500"),
            timestamp("951782400000")
        );
        assert_eq!(
            timestamp("2024-02-29 12:34:56.1234567"),
            timestamp("1709210096.123456")
        );
        for bad in [
            "1900-02-29",
            "2024-02-30",
            "2025-01-01T10:60",
            "2025-01-01T00:00:00+24:00",
            "2024-03-01T",
            "not a date",
            "2024-02-29T00:☃",
        ] {
            assert!(timestamp(bad).is_err(), "{bad}");
        }
    }

    #[test]
    fn filters_combine_comparisons_and_lists() {
        let rows = vec![
            json!({"created_at":1,"updated_at":2}),
            json!({"created_at":2,"updated_at":3}),
        ];
        for query in [
            json!({"createdAt":"2"}),
            json!({"updatedAt[gt]":"2","createdAt[le]":"2"}),
            json!({"createdAt[ge]":"1.5"}),
            json!({"createdAt[ex]":"1,3"}),
            json!({"createdAt[in]":"0,2","updatedAt[ne]":"2"}),
        ] {
            let mut selected = rows.clone();
            filter(&mut selected, &query, true).unwrap();
            assert_eq!(selected, &rows[1..]);
        }
        let mut entries = rows.clone();
        filter(
            &mut entries,
            &json!({"updatedAt":"0","createdAt[lt]":"2"}),
            false,
        )
        .unwrap();
        assert_eq!(entries, &rows[..1]);
        for invalid in [
            json!({"createdAt":"bad"}),
            json!({"updatedAt[ge]":"2025-02-29"}),
            json!({"createdAt[in]":"1,"}),
        ] {
            assert!(filter(&mut vec![], &invalid, true).is_err());
        }
    }
}
