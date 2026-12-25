//! In-memory store. Every write takes one lock, so "check the stock, then
//! reserve it" is a single step and two students can never both get the last unit.

use std::sync::{Mutex, MutexGuard};

use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};

use crate::{error::ApiError, seed};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Role {
    Student,
    Staff,
}

#[derive(Debug, Clone, Serialize)]
pub struct User {
    pub id: u32,
    pub username: String,
    pub name: String,
    pub role: Role,
    #[serde(skip)]
    pub password_hash: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Resource {
    pub id: u32,
    pub name: String,
    /// Which drawing the frontend hangs on the board.
    pub kind: String,
    pub category: String,
    pub location: String,
    pub description: String,
    pub specs: Vec<String>,
    pub total_quantity: u32,
    pub available_quantity: u32,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Status {
    Pending,
    Confirmed,
    Completed,
    Cancelled,
}

impl Status {
    /// A loan only moves forward. Anything not listed here is a 409.
    fn can_become(self, next: Status) -> bool {
        use Status::*;
        matches!(
            (self, next),
            (Pending, Confirmed | Cancelled) | (Confirmed, Completed | Cancelled)
        )
    }
    fn as_str(self) -> &'static str {
        match self {
            Status::Pending => "pending",
            Status::Confirmed => "confirmed",
            Status::Completed => "completed",
            Status::Cancelled => "cancelled",
        }
    }
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Booking {
    pub id: u32,
    pub resource_id: u32,
    pub resource_name: String,
    pub resource_kind: String,
    pub user_id: u32,
    pub user_name: String,
    pub quantity: u32,
    pub status: Status,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

struct Inner {
    users: Vec<User>,
    resources: Vec<Resource>,
    bookings: Vec<Booking>,
}

pub struct Store(Mutex<Inner>);

impl Store {
    pub fn seeded() -> Self {
        Self(Mutex::new(Inner { users: seed::users(), resources: seed::resources(), bookings: Vec::new() }))
    }

    fn lock(&self) -> MutexGuard<'_, Inner> {
        self.0.lock().unwrap_or_else(|poisoned| poisoned.into_inner())
    }

    pub fn user_by_username(&self, username: &str) -> Option<User> {
        self.lock().users.iter().find(|u| u.username == username).cloned()
    }

    /// Returns one page of matches and the total number of matches.
    pub fn search(&self, q: &str, page: usize, limit: usize) -> (Vec<Resource>, usize) {
        let q = q.trim().to_lowercase();
        let inner = self.lock();
        let hits: Vec<&Resource> = inner
            .resources
            .iter()
            .filter(|r| {
                q.is_empty()
                    || [&r.name, &r.category, &r.description].iter().any(|f| f.to_lowercase().contains(&q))
            })
            .collect();
        let start = (page - 1).saturating_mul(limit);
        (hits.iter().skip(start).take(limit).map(|r| (*r).clone()).collect(), hits.len())
    }

    pub fn resource(&self, id: u32) -> Option<Resource> {
        self.lock().resources.iter().find(|r| r.id == id).cloned()
    }

    pub fn book(&self, user_id: u32, resource_id: u32, quantity: u32) -> Result<Booking, ApiError> {
        let mut inner = self.lock();
        let user_name = inner
            .users
            .iter()
            .find(|u| u.id == user_id)
            .map(|u| u.name.clone())
            .ok_or_else(|| ApiError::unauthorized("User no longer exists"))?;
        let id = inner.bookings.len() as u32 + 1;
        let res = inner
            .resources
            .iter_mut()
            .find(|r| r.id == resource_id)
            .ok_or_else(|| ApiError::invalid("resourceId", "That equipment does not exist"))?;
        if res.available_quantity < quantity {
            return Err(ApiError::conflict(format!(
                "Not enough units left: you asked for {quantity}, but {} of {} {} available.",
                res.available_quantity,
                res.total_quantity,
                if res.available_quantity == 1 { "is" } else { "are" },
            )));
        }
        res.available_quantity -= quantity;
        let now = Utc::now();
        let booking = Booking {
            id,
            resource_id,
            resource_name: res.name.clone(),
            resource_kind: res.kind.clone(),
            user_id,
            user_name,
            quantity,
            status: Status::Pending,
            created_at: now,
            updated_at: now,
        };
        inner.bookings.push(booking.clone());
        Ok(booking)
    }

    /// Newest first. `None` means every user's loans (staff).
    pub fn bookings(&self, user_id: Option<u32>) -> Vec<Booking> {
        let inner = self.lock();
        inner.bookings.iter().rev().filter(|b| user_id.is_none_or(|u| b.user_id == u)).cloned().collect()
    }

    pub fn change_status(&self, id: u32, next: Status) -> Result<Booking, ApiError> {
        let mut inner = self.lock();
        let Inner { bookings, resources, .. } = &mut *inner;
        let b = bookings.iter_mut().find(|b| b.id == id).ok_or_else(|| ApiError::not_found("Loan not found"))?;
        if !b.status.can_become(next) {
            return Err(ApiError::conflict(format!(
                "Cannot move a loan from '{}' to '{}'",
                b.status.as_str(),
                next.as_str()
            )));
        }
        b.status = next;
        b.updated_at = Utc::now();
        // Returned or cancelled units go back on the shelf.
        if matches!(next, Status::Completed | Status::Cancelled)
            && let Some(r) = resources.iter_mut().find(|r| r.id == b.resource_id)
        {
            r.available_quantity = (r.available_quantity + b.quantity).min(r.total_quantity);
        }
        Ok(b.clone())
    }
}
