use ndarray::ArrayView1;
#[cfg(target_arch = "wasm32")]
use rustquant_statistic_wasm::statistic::Statistic;
use std::cell::RefCell;
#[cfg(target_arch = "wasm32")]
use stochastic_risk_wasm as stochastic_rs_quant;
use stochastic_rs_quant::risk::{
    expected_shortfall::expected_shortfall,
    var::{value_at_risk, PnlOrLoss, VarMethod},
};
#[cfg(not(target_arch = "wasm32"))]
use RustQuant_math::statistic::Statistic;

#[derive(Default)]
struct State {
    weights: Vec<f64>,
    returns: Vec<f64>,
    output: Vec<f64>,
}
thread_local! { static STATE: RefCell<State> = RefCell::new(State::default()); }

fn calculate(weights: &[f64], returns: &[f64], confidence: f64) -> Option<Vec<f64>> {
    let n = weights.len();
    if n == 0
        || n > 128
        || !returns.len().is_multiple_of(n)
        || returns.len() / n < 20
        || !(0.9..=0.99).contains(&confidence)
        || weights.iter().any(|x| !x.is_finite() || *x < 0.0)
        || (weights.iter().sum::<f64>() - 1.0).abs() > 1e-8
        || returns.iter().any(|x| !x.is_finite() || *x < -1.0)
    {
        return None;
    }
    let portfolio: Vec<f64> = returns
        .chunks_exact(n)
        .map(|row| row.iter().zip(weights).map(|(r, w)| r * w).sum())
        .collect();
    let sigma = portfolio.sample_standard_deviation();
    let sample = ArrayView1::from(&portfolio[..]);
    let var = value_at_risk(sample, confidence, PnlOrLoss::Pnl, VarMethod::Historical);
    let es = expected_shortfall(sample, confidence, PnlOrLoss::Pnl, VarMethod::Historical);
    let mut report = vec![sigma * 252_f64.sqrt(), var, es];
    for (i, w) in weights.iter().enumerate() {
        let asset: Vec<f64> = returns.chunks_exact(n).map(|row| row[i]).collect();
        report.push(if sigma > 0.0 {
            w * asset.covariance(&portfolio) / sigma.powi(2)
        } else {
            f64::NAN
        });
    }
    if report[..3].iter().any(|x| !x.is_finite()) {
        return None;
    }
    Some(report)
}

#[no_mangle]
pub extern "C" fn reset() {
    STATE.with(|s| *s.borrow_mut() = State::default());
}
#[no_mangle]
pub extern "C" fn push_weight(x: f64) -> u32 {
    STATE.with(|s| {
        let mut s = s.borrow_mut();
        s.output.clear();
        if s.weights.len() >= 128 || !x.is_finite() {
            return 0;
        }
        s.weights.push(x);
        1
    })
}
#[no_mangle]
pub extern "C" fn push_return(x: f64) -> u32 {
    STATE.with(|s| {
        let mut s = s.borrow_mut();
        s.output.clear();
        if s.returns.len() >= 128 * 1500 || !x.is_finite() {
            return 0;
        }
        s.returns.push(x);
        1
    })
}
#[no_mangle]
pub extern "C" fn run(confidence: f64) -> u32 {
    STATE.with(|s| {
        let mut s = s.borrow_mut();
        s.output = calculate(&s.weights, &s.returns, confidence).unwrap_or_default();
        u32::from(!s.output.is_empty())
    })
}
#[no_mangle]
pub extern "C" fn metric(i: u32) -> f64 {
    STATE.with(|s| {
        s.borrow()
            .output
            .get(i as usize)
            .copied()
            .unwrap_or(f64::NAN)
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn contributions_reconcile() {
        let rows: Vec<f64> = (0..40)
            .flat_map(|i| {
                let r = (i as f64 - 20.) / 1000.;
                [r, r * 2.]
            })
            .collect();
        let report = calculate(&[0.5, 0.5], &rows, 0.95).unwrap();
        assert!((report[3] + report[4] - 1.).abs() < 1e-10);
        assert!((report[3] - 1. / 3.).abs() < 1e-10);
        assert!(report[2] >= report[1]);
    }
    #[test]
    fn invalid_input() {
        assert!(calculate(&[1.], &[f64::NAN; 20], 0.95).is_none());
    }
}

// Historical estimators are deterministic. Refuse randomness instead of supplying fake entropy.
#[cfg(target_arch = "wasm32")]
fn unsupported_random(_: &mut [u8]) -> Result<(), getrandom::Error> {
    Err(getrandom::Error::UNSUPPORTED)
}
#[cfg(target_arch = "wasm32")]
getrandom::register_custom_getrandom!(unsupported_random);
