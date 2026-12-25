const PAYMENT: i64 = 100750407;
const PERSON: i64 = 98648173;
const START: i64 = -1510349085;
const LIMIT: i64 = -61903920;

#[executable]
fn main(payments: u32, people: u32) -> (u32, u32, i64, bool) {
    let points = PAYMENT * payments.into() + PERSON * people.into() + START;
    (payments, people, points, points >= LIMIT)
}
